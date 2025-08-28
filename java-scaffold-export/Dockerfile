# Multi-stage Dockerfile for Spring Boot application
# Optimized for minimal size and security

# Stage 1: Build stage with Maven
FROM eclipse-temurin:21-jdk-alpine AS builder

# Install Maven
RUN apk add --no-cache maven

# Set working directory
WORKDIR /build

# Copy Maven/Gradle files for dependency caching
COPY pom.xml ./
COPY modules/*/pom.xml ./modules/

# Download dependencies (cached layer)
RUN mvn dependency:go-offline -B

# Copy source code
COPY src ./src
COPY modules ./modules

# Build application
RUN mvn clean package -DskipTests -B && \
    mv target/*.jar app.jar

# Stage 2: Extract layers for better caching
FROM eclipse-temurin:21-jre-alpine AS layers

WORKDIR /extract
COPY --from=builder /build/app.jar ./

RUN java -Djarmode=layertools -jar app.jar extract

# Stage 3: Production image (distroless for security)
FROM gcr.io/distroless/java21-debian12:nonroot AS production

# Copy extracted layers
COPY --from=layers /extract/dependencies/ ./
COPY --from=layers /extract/spring-boot-loader/ ./
COPY --from=layers /extract/snapshot-dependencies/ ./
COPY --from=layers /extract/application/ ./

# Set environment
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75.0 -XX:InitialRAMPercentage=50.0 -XX:+UseG1GC"
ENV SPRING_PROFILES_ACTIVE=production

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

# Non-root user (distroless provides this)
USER nonroot

# Expose port
EXPOSE 8080

# Run application
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]

# Stage 4: Development image with debugging tools
FROM eclipse-temurin:21-jdk-alpine AS development

RUN apk add --no-cache curl jq

WORKDIR /app

# Copy built jar
COPY --from=builder /build/app.jar ./

# Enable remote debugging
ENV JAVA_OPTS="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"
ENV SPRING_PROFILES_ACTIVE=dev

EXPOSE 8080 5005

ENTRYPOINT ["sh", "-c", "java ${JAVA_OPTS} -jar app.jar"]