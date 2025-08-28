# Primacy In-Home Care - Spring Boot Scaffold

## Overview
Enterprise Java/Spring Boot 3 scaffold mirroring the Node.js/Express application with complete feature parity.

## Architecture
- **Framework**: Spring Boot 3.2.x / Java 21
- **Build Tool**: Gradle 8.5 with Kotlin DSL
- **Database**: PostgreSQL 15+ with Flyway migrations
- **Authentication**: Keycloak OIDC (replacing Replit Auth)
- **Caching**: Redis
- **Message Queue**: RabbitMQ
- **Storage**: MinIO (S3-compatible)
- **Monitoring**: Prometheus + Grafana
- **Documentation**: OpenAPI 3.1

## Project Structure
```
primacy-care/
├── gradle/
├── modules/
│   ├── auth/                  # Authentication & authorization
│   ├── users/                 # User management
│   ├── staff/                 # Staff management
│   ├── clients/               # Client management
│   ├── referrals/             # Referral processing
│   ├── careplans/             # Care plan management
│   ├── visits/                # Visit tracking
│   ├── allocation/            # Intelligent allocation engine
│   ├── finance/               # Billing & invoicing
│   ├── hr/                    # HR management
│   ├── widgets/               # Dashboard widgets
│   ├── files/                 # File management
│   ├── analytics/             # Analytics & reporting
│   └── common/                # Shared utilities
├── docker/
│   ├── app/
│   ├── postgres/
│   ├── keycloak/
│   ├── minio/
│   ├── rabbitmq/
│   └── nginx/
├── migrations/
│   └── flyway/
├── docs/
│   ├── api/
│   ├── architecture/
│   └── deployment/
├── scripts/
│   ├── seed/
│   └── deploy/
├── .github/
│   └── workflows/
├── docker-compose.yml
├── gradle.properties
├── settings.gradle.kts
└── build.gradle.kts
```

## Module Dependencies
```mermaid
graph TD
    A[common] --> B[auth]
    A --> C[users]
    A --> D[staff]
    A --> E[clients]
    B --> C
    B --> D
    B --> E
    C --> F[referrals]
    D --> F
    E --> F
    F --> G[careplans]
    G --> H[visits]
    D --> I[allocation]
    H --> I
    H --> J[finance]
    C --> J
    D --> K[hr]
    C --> L[widgets]
    A --> M[files]
    H --> N[analytics]
```

## Quick Start

### Prerequisites
- Java 21 (OpenJDK or GraalVM)
- Docker & Docker Compose
- Gradle 8.5+
- Node.js 20+ (for frontend)

### Local Development
```bash
# Start infrastructure
docker-compose up -d postgres keycloak minio rabbitmq redis

# Run migrations
./gradlew flywayMigrate

# Seed test data
./gradlew seedData

# Start application
./gradlew bootRun

# Run tests
./gradlew test integrationTest
```

### Build & Package
```bash
# Build JAR
./gradlew build

# Build Docker image
./gradlew jibDockerBuild

# Build native image (GraalVM)
./gradlew nativeCompile
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Token refresh
- `GET /api/auth/user` - Current user info

### Users
- `GET /api/users` - List users
- `GET /api/users/{id}` - Get user
- `POST /api/users` - Create user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Staff Management
- `GET /api/staff` - List staff
- `GET /api/staff/{id}` - Get staff member
- `POST /api/staff` - Create staff
- `PUT /api/staff/{id}` - Update staff
- `GET /api/staff/capacity` - Staff capacity

### Clients
- `GET /api/clients` - List clients
- `GET /api/clients/{id}` - Get client
- `POST /api/clients` - Create client
- `PUT /api/clients/{id}` - Update client

### Referrals
- `GET /api/referrals` - List referrals
- `POST /api/referrals` - Create referral
- `PUT /api/referrals/{id}/status` - Update status

### Care Plans
- `GET /api/careplans` - List care plans
- `GET /api/careplans/{id}` - Get care plan
- `POST /api/careplans` - Create care plan
- `PUT /api/careplans/{id}` - Update care plan

### Visits
- `GET /api/visits` - List visits
- `POST /api/visits` - Schedule visit
- `PUT /api/visits/{id}/complete` - Complete visit

### Allocation
- `POST /api/allocation/auto` - Auto-allocate
- `GET /api/allocation/suggestions` - Get suggestions

### Finance
- `GET /api/invoices` - List invoices
- `POST /api/invoices` - Create invoice
- `GET /api/payments` - List payments

### HR
- `GET /api/hr/roster` - Staff roster
- `POST /api/hr/leave` - Request leave
- `GET /api/hr/performance` - Performance metrics

## Security Configuration

### Keycloak Integration
- Realm: `primacy-care`
- Client: `primacy-backend`
- Roles: Mapped from existing system
- OIDC with PKCE for frontend

### Role Mapping
| Original Role | Keycloak Role | Spring Security |
|--------------|---------------|-----------------|
| general_manager | ROLE_GENERAL_MANAGER | hasRole('GENERAL_MANAGER') |
| administrator | ROLE_ADMINISTRATOR | hasRole('ADMINISTRATOR') |
| implementor | ROLE_IMPLEMENTOR | hasRole('IMPLEMENTOR') |
| care_team_member | ROLE_CARE_TEAM | hasRole('CARE_TEAM') |
| client | ROLE_CLIENT | hasRole('CLIENT') |
| family_member | ROLE_FAMILY | hasRole('FAMILY') |
| hr | ROLE_HR | hasRole('HR') |
| finance | ROLE_FINANCE | hasRole('FINANCE') |

## Database Schema
- 76 tables migrated from PostgreSQL
- Flyway baseline: `V000__baseline.sql`
- JPA entities with Hibernate
- Audit columns on all tables

## Monitoring & Observability
- Actuator endpoints: `/actuator/*`
- Prometheus metrics: `/actuator/prometheus`
- Health checks: `/actuator/health`
- Distributed tracing with Zipkin

## CI/CD Pipeline
```yaml
stages:
  - lint
  - build
  - test
  - integration-test
  - build-image
  - push-image
  - deploy-staging
  - smoke-test
  - deploy-production
```

## Performance Targets
- Response time: < 200ms (P95)
- Throughput: > 1000 req/sec
- Availability: 99.9%
- Database connections: 50 pool size
- Memory: 2GB heap (prod)

## Deployment
- Kubernetes with Helm charts
- Auto-scaling based on CPU/memory
- Rolling updates with health checks
- Blue-green deployment option

## Migration from Node.js
1. Database schema preserved 1:1
2. API contracts identical
3. Authentication flow adapted for Keycloak
4. Frontend requires minimal changes
5. Test data migration included

## Support
- API Documentation: http://localhost:8080/swagger-ui
- Health Dashboard: http://localhost:8080/actuator
- Keycloak Admin: http://localhost:8180
- MinIO Console: http://localhost:9001