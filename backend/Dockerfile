FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml checkstyle.xml ./
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system psk && useradd --system --gid psk psk
COPY --from=build /app/target/*.jar app.jar
USER psk
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
