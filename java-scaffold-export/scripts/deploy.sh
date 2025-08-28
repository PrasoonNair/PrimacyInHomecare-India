#!/bin/bash
# Deployment Script for Primacy In-Home Care Platform
# Supports Docker, Kubernetes, and Cloud deployments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="primacy-care-platform"
NAMESPACE="primacy-care"
DOCKER_REGISTRY="${DOCKER_REGISTRY:-ghcr.io}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
ENVIRONMENT="${ENVIRONMENT:-staging}"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed"
    fi
    
    # Check kubectl for Kubernetes deployment
    if [[ "$DEPLOY_TARGET" == "kubernetes" ]] && ! command -v kubectl &> /dev/null; then
        log_error "kubectl is not installed"
    fi
    
    # Check Java and Maven
    if ! command -v java &> /dev/null; then
        log_error "Java is not installed"
    fi
    
    if ! command -v mvn &> /dev/null; then
        log_error "Maven is not installed"
    fi
    
    log_info "All prerequisites met"
}

build_application() {
    log_info "Building application..."
    
    # Clean and build
    mvn clean package -DskipTests
    
    if [ $? -ne 0 ]; then
        log_error "Build failed"
    fi
    
    log_info "Application built successfully"
}

run_tests() {
    log_info "Running tests..."
    
    # Unit tests
    mvn test
    
    # Integration tests
    mvn verify -Pit
    
    # Contract tests
    mvn test -Pcontract
    
    if [ $? -ne 0 ]; then
        log_warn "Some tests failed. Continue? (y/n)"
        read -r response
        if [[ "$response" != "y" ]]; then
            log_error "Deployment cancelled"
        fi
    fi
    
    log_info "Tests completed"
}

build_docker_image() {
    log_info "Building Docker image..."
    
    local image_name="${DOCKER_REGISTRY}/${APP_NAME}:${IMAGE_TAG}"
    
    docker build \
        --target production \
        --build-arg BUILD_DATE=$(date -u +'%Y-%m-%dT%H:%M:%SZ') \
        --build-arg VERSION=${IMAGE_TAG} \
        -t ${image_name} \
        -f Dockerfile .
    
    if [ $? -ne 0 ]; then
        log_error "Docker build failed"
    fi
    
    log_info "Docker image built: ${image_name}"
}

push_docker_image() {
    log_info "Pushing Docker image to registry..."
    
    local image_name="${DOCKER_REGISTRY}/${APP_NAME}:${IMAGE_TAG}"
    
    docker push ${image_name}
    
    if [ $? -ne 0 ]; then
        log_error "Docker push failed"
    fi
    
    log_info "Docker image pushed successfully"
}

deploy_docker_compose() {
    log_info "Deploying with Docker Compose..."
    
    docker-compose down
    docker-compose up -d
    
    # Wait for health check
    sleep 30
    
    # Check health
    curl -f http://localhost:8080/actuator/health || log_error "Health check failed"
    
    log_info "Docker Compose deployment successful"
}

deploy_kubernetes() {
    log_info "Deploying to Kubernetes (${ENVIRONMENT})..."
    
    # Create namespace if not exists
    kubectl create namespace ${NAMESPACE} --dry-run=client -o yaml | kubectl apply -f -
    
    # Apply configurations
    kubectl apply -f k8s/deployment.yaml -n ${NAMESPACE}
    
    # Wait for rollout
    kubectl rollout status deployment/${APP_NAME} -n ${NAMESPACE} --timeout=300s
    
    if [ $? -ne 0 ]; then
        log_error "Kubernetes deployment failed"
    fi
    
    # Check pod status
    kubectl get pods -n ${NAMESPACE}
    
    log_info "Kubernetes deployment successful"
}

deploy_aws() {
    log_info "Deploying to AWS ECS..."
    
    # Build and push to ECR
    aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin ${AWS_ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com
    
    docker tag ${APP_NAME}:${IMAGE_TAG} ${AWS_ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com/${APP_NAME}:${IMAGE_TAG}
    docker push ${AWS_ACCOUNT_ID}.dkr.ecr.ap-south-1.amazonaws.com/${APP_NAME}:${IMAGE_TAG}
    
    # Update ECS service
    aws ecs update-service \
        --cluster primacy-cluster \
        --service primacy-service \
        --force-new-deployment \
        --region ap-south-1
    
    log_info "AWS ECS deployment triggered"
}

deploy_gcp() {
    log_info "Deploying to Google Cloud Run..."
    
    # Build and push to GCR
    gcloud builds submit --tag gcr.io/${GCP_PROJECT_ID}/${APP_NAME}:${IMAGE_TAG}
    
    # Deploy to Cloud Run
    gcloud run deploy ${APP_NAME} \
        --image gcr.io/${GCP_PROJECT_ID}/${APP_NAME}:${IMAGE_TAG} \
        --platform managed \
        --region asia-south1 \
        --allow-unauthenticated \
        --memory 2Gi \
        --cpu 2 \
        --max-instances 10
    
    log_info "Google Cloud Run deployment completed"
}

run_smoke_tests() {
    log_info "Running smoke tests..."
    
    local base_url
    
    case "$DEPLOY_TARGET" in
        docker)
            base_url="http://localhost:8080"
            ;;
        kubernetes)
            base_url=$(kubectl get ingress -n ${NAMESPACE} -o jsonpath='{.items[0].spec.rules[0].host}')
            base_url="https://${base_url}"
            ;;
        *)
            base_url="https://api.primacykeralahealthcare.in"
            ;;
    esac
    
    # Health check
    curl -f ${base_url}/actuator/health || log_error "Health check failed"
    
    # API check
    curl -f ${base_url}/v3/api-docs || log_error "API docs not available"
    
    # Login test
    response=$(curl -s -X POST ${base_url}/api/auth/login \
        -H "Content-Type: application/json" \
        -d '{"username":"test","password":"test123","role":"general_manager"}')
    
    if [[ ! "$response" =~ "token" ]]; then
        log_error "Login test failed"
    fi
    
    log_info "Smoke tests passed"
}

rollback() {
    log_warn "Rolling back deployment..."
    
    case "$DEPLOY_TARGET" in
        docker)
            docker-compose down
            docker-compose up -d
            ;;
        kubernetes)
            kubectl rollout undo deployment/${APP_NAME} -n ${NAMESPACE}
            kubectl rollout status deployment/${APP_NAME} -n ${NAMESPACE}
            ;;
        *)
            log_error "Rollback not implemented for ${DEPLOY_TARGET}"
            ;;
    esac
    
    log_info "Rollback completed"
}

cleanup() {
    log_info "Cleaning up..."
    
    # Remove old Docker images
    docker image prune -f
    
    # Clean Maven artifacts
    mvn clean
    
    log_info "Cleanup completed"
}

# Main deployment flow
main() {
    echo "======================================"
    echo "Primacy In-Home Care Platform Deployment"
    echo "Environment: ${ENVIRONMENT}"
    echo "Target: ${DEPLOY_TARGET}"
    echo "======================================"
    
    check_prerequisites
    
    # Build and test
    if [[ "$SKIP_BUILD" != "true" ]]; then
        build_application
    fi
    
    if [[ "$SKIP_TESTS" != "true" ]]; then
        run_tests
    fi
    
    # Docker operations
    if [[ "$SKIP_DOCKER" != "true" ]]; then
        build_docker_image
        push_docker_image
    fi
    
    # Deploy based on target
    case "$DEPLOY_TARGET" in
        docker)
            deploy_docker_compose
            ;;
        kubernetes)
            deploy_kubernetes
            ;;
        aws)
            deploy_aws
            ;;
        gcp)
            deploy_gcp
            ;;
        *)
            log_error "Unknown deploy target: ${DEPLOY_TARGET}"
            ;;
    esac
    
    # Post-deployment
    if [[ "$SKIP_SMOKE_TESTS" != "true" ]]; then
        run_smoke_tests
    fi
    
    cleanup
    
    log_info "Deployment completed successfully!"
    echo "======================================"
    echo "Access the application:"
    echo "Development: http://localhost:8080"
    echo "Production: https://api.primacykeralahealthcare.in"
    echo "======================================"
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --target)
            DEPLOY_TARGET="$2"
            shift 2
            ;;
        --environment)
            ENVIRONMENT="$2"
            shift 2
            ;;
        --tag)
            IMAGE_TAG="$2"
            shift 2
            ;;
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        --skip-tests)
            SKIP_TESTS=true
            shift
            ;;
        --skip-docker)
            SKIP_DOCKER=true
            shift
            ;;
        --skip-smoke-tests)
            SKIP_SMOKE_TESTS=true
            shift
            ;;
        --rollback)
            rollback
            exit 0
            ;;
        --help)
            echo "Usage: $0 [options]"
            echo "Options:"
            echo "  --target [docker|kubernetes|aws|gcp]  Deployment target (default: docker)"
            echo "  --environment [dev|staging|prod]      Environment (default: staging)"
            echo "  --tag TAG                             Docker image tag (default: latest)"
            echo "  --skip-build                          Skip application build"
            echo "  --skip-tests                          Skip running tests"
            echo "  --skip-docker                         Skip Docker build/push"
            echo "  --skip-smoke-tests                    Skip smoke tests"
            echo "  --rollback                            Rollback last deployment"
            echo "  --help                                Show this help message"
            exit 0
            ;;
        *)
            log_error "Unknown option: $1"
            ;;
    esac
done

# Set default target if not specified
DEPLOY_TARGET="${DEPLOY_TARGET:-docker}"

# Run main deployment
main