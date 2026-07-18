# ---------- Stage 1: Build the application ----------
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /app

# Copy only the pom first so Docker can cache the downloaded dependencies
# as long as pom.xml doesn't change (speeds up future builds a lot)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Now copy the actual source code and build the jar
COPY src ./src
RUN mvn clean package -DskipTests -B

# ---------- Stage 2: Run the application ----------
FROM eclipse-temurin:17-jre-jammy

WORKDIR /app

# Copy only the built jar from the build stage (keeps final image small)
COPY --from=build /app/target/*.jar app.jar

# Render (and most hosts) inject PORT automatically; app.properties already
# reads server.port=${PORT:8080}
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
