# Parvati Shankar Cold Pressed Edible Oil Unit - E-Commerce Platform

A production-grade, minimal-scope e-commerce web application built for **Parvati Shankar Cold Pressed Edible Oil Unit** (Adur, Karnataka).

## Project Architecture
- **Backend**: Java 17 + Spring Boot 3.2.5 (Spring Web, Spring Data JPA, Spring Security).
- **Security**: JWT-based stateless authentication (claims: `email`, `roles`, `name`).
- **Database**: MySQL 8.
- **Frontend**: React (Vite) styled with Vanilla CSS (organic earthy mustard yellow, olive green, cream, and deep brown theme).
- **Checkout & Coordinator**: Manual WhatsApp deep-link generation (`wa.me`) pre-populated with order details for immediate delivery coordination.

---

## Folder Structure
- `backend/`: Maven Spring Boot application.
- `frontend/`: React Vite application.
- `backend/postman/postman_collection.json`: Postman Collection JSON covering all APIs.

---

## Local Development Setup

### 1. Database Configuration
Make sure PostgreSQL is running locally.
1. Create a database called `cold_pressed_oil_db`.
2. Default connection credentials:
   - URL: `jdbc:postgresql://localhost:5432/cold_pressed_oil_db`
   - Username: `postgres`
   - Password: `postgres`
   - (Modify these in `backend/src/main/resources/application.properties` if your local configurations differ).

### 2. Run Java Backend
1. Navigate to the `backend/` folder.
2. Compile and run:
   ```bash
   mvn spring-boot:run
   ```
3. The server will launch on `http://localhost:8081`.
4. **Auto-seeding**: On first run, the database initializer registers default accounts and seeds the catalog with Groundnut, Coconut, Sesame, and Mustard oils.

### 3. Run React Frontend
1. Navigate to the `frontend/` folder.
2. Install npm dependencies and run the development server:
   ```bash
   npm install
   npm run dev
   ```
3. The client will launch on `http://localhost:5173`.

---

## Seed Accounts & Testing
You can use these seeded credentials to test the application flows:
- **Admin account**:
  - Email: `admin@oilshop.com`
  - Password: `adminpassword`
- **Customer account**:
  - Email: `john@gmail.com`
  - Password: `password123`

---

## API Testing (Postman)
Import `backend/postman/postman_collection.json` into Postman to test backend controllers. Update the `{{JWT_TOKEN}}` and `{{ADMIN_JWT_TOKEN}}` environment variables with values obtained from the login responses.

---

## Production Deployment Steps

### 1. Backend (Render / Railway)
- **Environment variables**: Create the following variables on your hosting dashboard:
  - `SPRING_DATASOURCE_URL`: your cloud MySQL connection string (e.g. Railway MySQL database url).
  - `SPRING_DATASOURCE_USERNAME`: database username.
  - `SPRING_DATASOURCE_PASSWORD`: database password.
  - `APP_JWT_SECRET`: your custom base-64 encoded secret key (minimum 256-bit).
  - `APP_WHATSAPP_STORE_NUMBER`: official WhatsApp number in international format (`919663136842`).
- **CORS Config**: The global CORS filter permits requests from your allowed origin patterns, enabling seamless communication with your frontend.

### 2. Frontend (Vercel)
- Set up a new project in Vercel pointing to the `frontend/` subdirectory.
- **Environment variables**:
  - `VITE_API_BASE_URL`: Set this to your deployed backend URL (e.g., `https://your-backend-service.railway.app`).
