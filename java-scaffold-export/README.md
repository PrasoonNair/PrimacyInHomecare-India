# Primacy In-Home Care - Java/Spring Boot Scaffold

## 🚀 Enterprise Java Migration from Node.js/Express

This scaffold provides a complete Java/Spring Boot 3 implementation that mirrors the current Node.js/Express application with enterprise-grade features.

## Architecture Overview

```
primacy-care-java/
├── modules/                    # Domain modules
│   ├── auth/                  # Authentication & authorization
│   ├── users/                 # User management
│   ├── staff/                 # Staff management
│   ├── clients/               # Client management
│   ├── referrals/             # Referral processing
│   ├── careplans/             # Care plan management
│   ├── visits/                # Visit scheduling & documentation
│   ├── allocation/            # Intelligent resource allocation
│   ├── finance/               # Billing & invoicing
│   ├── hr/                    # HR management
│   ├── widgets/               # Dashboard widgets
│   ├── files/                 # File management
│   └── analytics/             # Analytics & reporting
├── common/                     # Shared utilities
├── docker/                     # Container configurations
├── ci-cd/                      # CI/CD pipelines
└── docs/                       # Documentation & contracts
```

## Key Features

### ✅ Complete Feature Parity
- All 76 database tables mapped to JPA entities
- 200+ REST endpoints preserved with exact paths
- 15 user roles with granular permissions
- India compliance (DPDP, ABDM, NABH)

### 🔐 Enterprise Security
- Keycloak OIDC integration (RS256)
- Spring Security with method-level authorization
- Audit logging with correlation IDs
- GDPR/DPDP compliance built-in

### 📊 Production Ready
- Prometheus metrics
- Health checks (liveness/readiness)
- Structured JSON logging
- Distributed tracing with Sleuth
- Circuit breakers with Resilience4j

### 🧪 Testing
- Testcontainers for integration tests
- Contract tests with REST Assured
- 80%+ code coverage requirement
- Performance tests with Gatling

### 🚢 DevOps
- Docker multi-stage builds
- Kubernetes manifests
- GitHub Actions CI/CD
- Terraform for infrastructure

## Quick Start

```bash
# Prerequisites: Java 21, Docker, Gradle 8.5+

# Build the application
./gradlew clean build

# Run with Docker Compose
docker-compose up -d

# Run tests
./gradlew test

# Generate OpenAPI documentation
./gradlew generateOpenApiDocs
```

## Module Structure

Each module follows Domain-Driven Design:
```
module/
├── api/          # REST controllers
├── domain/       # Entities & repositories
├── service/      # Business logic
├── dto/          # Data transfer objects
├── mapper/       # MapStruct mappers
└── config/       # Module configuration
```

## Database Migration

Flyway migrations preserve your existing schema:
```sql
-- V000__baseline.sql (76 tables)
-- V001__india_compliance.sql
-- V002__performance_indexes.sql
```

## API Contract

OpenAPI 3.1 specification available at:
- Development: http://localhost:8080/v3/api-docs
- Swagger UI: http://localhost:8080/swagger-ui.html

## Security Configuration

```yaml
keycloak:
  realm: primacy-care
  auth-server-url: http://keycloak:8080
  resource: primacy-backend
  bearer-only: true
```

## Monitoring

- Metrics: http://localhost:8080/actuator/metrics
- Health: http://localhost:8080/actuator/health
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000

## Contact

Primacy In-Home Care Kerala
- Technical Lead: tech@primacykeralahealthcare.in
- DevOps: devops@primacykeralahealthcare.in