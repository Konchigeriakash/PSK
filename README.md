# 🌾 Parvati Shankar Cold Pressed Edible Oil Unit — E-Commerce Platform

A full-stack e-commerce web application built for **Parvati Shankar Cold Pressed Edible Oil Unit** (Adur, Karnataka) — a real-world small business selling traditional cold-pressed groundnut, coconut, sesame, and mustard oils. The platform lets customers browse products, manage a cart, place orders, and coordinate delivery directly over **WhatsApp**, while giving the store owner a simple admin dashboard to manage products and orders.

🔗 **Live site:** [psk-three.vercel.app](https://psk-three.vercel.app/)

<!-- Optional: add a screenshot/banner here once available -->
<!-- ![Homepage screenshot](docs/screenshot-home.png) -->

---

## ✨ Features

**Customer**
- Browse the product catalog (groundnut, coconut, sesame, mustard cold-pressed oils)
- View detailed product pages
- Sign up / log in with JWT-based authentication
- Add, update, and remove items from a persistent cart
- Checkout and place orders
- One-click **WhatsApp order confirmation** — auto-generates a pre-filled `wa.me` message with order details for the store owner
- View personal order history

**Admin**
- Secure admin login (role-based access)
- Add, edit, and delete products
- View and manage all customer orders
- Dashboard with sales/order summary stats

---

## 🏗️ Tech Stack

| Layer            | Technology |
|-------------------|------------|
| Frontend          | React 19 (Vite), React Router, Axios, vanilla CSS |
| Backend           | Java 17, Spring Boot 3.2.5 (Spring Web, Spring Data JPA, Spring Security) |
| Auth              | JWT (stateless, via `jjwt`) |
| Database          | PostgreSQL |
| API Testing       | Postman collection included |

### Deployment
| Component  | Platform |
|------------|----------|
| Frontend   | [Vercel](https://vercel.com) |
| Backend    | [Render](https://render.com) |
| Database   | [Neon](https://neon.tech) (Serverless PostgreSQL) |

---

## 📁 Project Structure

```
parvati-shankar-oils/
├── backend/                 # Spring Boot REST API
│   ├── src/main/java/com/oilshop/ecommerce/
│   │   ├── controller/       # REST controllers (Auth, Product, Cart, Order, Admin)
│   │   ├── service/          # Business logic
│   │   ├── model/             # JPA entities
│   │   ├── repository/       # Spring Data repositories
│   │   ├── security/          # JWT filter, token provider, user details
│   │   ├── dto/                # Request/response DTOs
│   │   └── config/            # Security config + DB seed/initializer
│   ├── postman/               # Postman collection for API testing
│   └── Dockerfile
└── frontend/                 # React (Vite) client
    └── src/
        ├── pages/             # Home, ProductDetail, Cart, Checkout, Login, Signup,
        │                       # OrderHistory, AdminDashboard, AdminOrders, AdminProducts
        ├── components/        # Navbar, Footer, ProtectedRoute
        ├── context/            # Auth & Cart context providers
        └── services/           # Axios API client
```

---

## 🔌 API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register a new customer |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/products` | List all products |
| GET | `/api/products/{id}` | Get product details |
| POST | `/api/admin/products` | Create product *(admin)* |
| PUT | `/api/admin/products/{id}` | Update product *(admin)* |
| DELETE | `/api/admin/products/{id}` | Delete product *(admin)* |
| GET | `/api/cart` | Get current user's cart |
| POST | `/api/cart` | Add item to cart |
| PUT | `/api/cart/{itemId}` | Update cart item quantity |
| DELETE | `/api/cart/{itemId}` | Remove item from cart |
| DELETE | `/api/cart` | Clear cart |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders/my` | Get logged-in user's order history |
| GET | `/api/orders/{id}` | Get a specific order |
| PUT | `/api/orders/{id}/whatsapp` | Generate WhatsApp confirmation link |
| GET | `/api/admin/orders` | List all orders *(admin)* |
| GET | `/api/admin/dashboard/summary` | Dashboard statistics *(admin)* |

A full Postman collection is available at `backend/postman/postman_collection.json`.

---

## 🚀 Getting Started (Local Development)

### Prerequisites
- Java 17+
- Maven
- Node.js 18+
- PostgreSQL running locally

### 1. Database
Create a local database:
```sql
CREATE DATABASE cold_pressed_oil_db;
```
Default local credentials (edit in `backend/src/main/resources/application.properties` if needed):
```
URL:      jdbc:postgresql://localhost:5432/cold_pressed_oil_db
Username: postgres
Password: root
```

### 2. Backend
```bash
cd backend
mvn spring-boot:run
```
Runs on `http://localhost:8081`. On first run, `DatabaseInitializer` auto-seeds:
- An **admin** account
- A **sample customer** account
- The initial product catalog (Groundnut, Coconut, Sesame, Mustard oils)

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`. Set `VITE_API_BASE_URL` in a `.env` file to point to your backend (check `src/services/api.js` for the default fallback).

---

## 🔑 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@oilshop.com` | `adminpassword` |
| Customer | `john@gmail.com` | `password123` |

---

## ☁️ Deployment

This project is deployed using a **3-service architecture**:

### Database — Neon
1. Create a Postgres project on [Neon](https://neon.tech).
2. Copy the connection string for use as `SPRING_DATASOURCE_URL`.

### Backend — Render
Deployed as a Docker web service (see `backend/Dockerfile`). Configure these environment variables on Render:

| Variable | Description |
|----------|--------------|
| `SPRING_DATASOURCE_URL` | Neon PostgreSQL connection string |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `APP_JWT_SECRET` | Base64-encoded secret (256-bit min) for signing JWTs |
| `APP_WHATSAPP_STORE_NUMBER` | Store's WhatsApp number in international format, e.g. `91XXXXXXXXXX` |

### Frontend — Vercel
1. Import the repo into Vercel, setting the **root directory** to `frontend/`.
2. Add environment variable:

| Variable | Description |
|----------|--------------|
| `VITE_API_BASE_URL` | Your deployed Render backend URL |

Live deployment: **https://psk-three.vercel.app/**

---

## 🛠️ Roadmap / Possible Improvements
- Payment gateway integration (Razorpay/UPI) instead of manual WhatsApp coordination
- Product image upload support
- Order status tracking notifications
- Customer reviews and ratings

---

## 📄 License
This project was built for Parvati Shankar Cold Pressed Edible Oil Unit. All rights reserved unless otherwise specified.
