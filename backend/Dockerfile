# ==========================================
# Stage 1: Build JAR with Maven & Java 21
# ==========================================
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /build

# Copy pom.xml first for Docker layer caching
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source and build application
COPY src ./src
RUN mvn clean package -DskipTests -B

# ==========================================
# Stage 2: Minimal Java 21 Runtime Image
# ==========================================
FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

# Add non-root user for security
RUN addgroup -S veylora && adduser -S veylora -G veylora

# Install curl for container healthcheck
RUN apk add --no-cache curl

COPY --from=builder /build/target/*.jar app.jar
RUN chown veylora:veylora /app/app.jar

USER veylora

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD curl -fsS http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
