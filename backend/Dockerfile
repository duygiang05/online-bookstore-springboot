# Stage 1: Build file JAR từ mã nguồn Spring Boot
FROM maven:3.9.6-eclipse-temurin-17 AS builder

WORKDIR /app

# Copy pom.xml trước để tận dụng Docker cache cho dependencies
COPY pom.xml ./
RUN mvn dependency:go-offline -B

# Copy mã nguồn và tiến hành build
COPY src ./src
RUN mvn package -DskipTests



# Stage 2: Container nhẹ gọn để chạy ứng dụng
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Tạo thư mục uploads để lưu file
RUN mkdir -p /app/uploads

# Copy file .jar được tạo ra từ Stage 1
COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]