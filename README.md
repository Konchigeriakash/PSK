# Parvati Shankar Cold Pressed Edible Oil Unit — E-Commerce Platform

A full-stack e-commerce web application built for **Parvati Shankar Cold Pressed Edible Oil Unit** (Adur, Karnataka) — selling traditional wood-pressed groundnut, coconut, sesame, and mustard oils. Customers experience the cold-pressing journey through an interactive **Scroll-Story UI**, filter and add oils to a persistent cart, place orders, and confirm delivery directly over **WhatsApp**, while store admins manage inventory and orders from a dedicated dashboard.

**Live site:** [psk-three.vercel.app](https://psk-three.vercel.app/)

---

## Features

### Customer Experience
- **Scroll-Story Landing Experience (`/`):**
  - **Desktop (`500vh` sticky scroll stage):** Maps scroll progress (`0%–100%`) to a `00:00–00:48` timeline across **Hero**, **Chapter 01 — The Seed**, **Chapter 02 — The Ghani**, **Chapter 03 — The Slow Press**, and **Chapter 04 — The Bottle**, complete with a floating **Video HUD** (play/pause auto-scrub + live timer) and clickable right-edge **Chapter Rail**.
  - **Mobile (`< 768px`):** Full-bleed mobile hero, rounded-top bottom-sheet story viewer, horizontal swipe product carousel, and docked bottom WhatsApp cart bar.
- **Catalog & Product Details:** Filter by oil variety (`Groundnut`, `Coconut`, `Sesame`, `Mustard`, `Sunflower`), search by keyword, inspect extraction specifications on `/products/:id`, and gracefully fall back to a 4-oil preview catalog if the local API is offline.
- **Persistent Cart & Quick Drawer:** Slide-over cart drawer accessible from any page, plus a full `/cart` view with quantity controls and stock checks.
- **One-Tap WhatsApp Checkout:** Order creation (`/checkout`) generates a pre-filled `wa.me` confirmation message with order ID, items, total, payment mode, and delivery address.
- **Account & Order History:** JWT-authenticated customer signup, login, and `/orders` status tracking.

### Admin Portal
- Role-protected admin routes (`/admin/dashboard`, `/admin/products`, `/admin/orders`)
- Dashboard metrics (revenue, order counts, low-stock alerts)
- Full product CRUD and customer order status management (`PLACED` → `CONFIRMED` → `PACKED` → `SHIPPED` → `DELIVERED` / `CANCELLED`)

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Astryx Design System (`@astryxdesign/core`, `@astryxdesign/theme-chocolate`), Radix UI, Lucide React, React Router 7, Axios |
| **Typography & Design** | `Fraunces` (display/editorial) & `DM Sans` (UI/body), custom Figma SVG story plates & bottle illustrations |
| **Backend** | Java 17, Spring Boot 3.2.5 (Spring Web, Spring Data JPA, Spring Security, Validation) |
| **Auth** | Stateless JWT (`jjwt` 0.11.5) |
| **Database** | PostgreSQL |
| **Linting & Tooling** | Oxlint (`oxlint`), Postman collection (`backend/postman/postman_collection.json`) |

### Deployment
| Component | Platform |
|-----------|----------|
| Frontend | [Vercel](https://vercel.com) (`frontend/` root directory) |
| Backend | [Render](https://render.com) (Docker web service via `backend/Dockerfile`) |
| Database | [Neon](https://neon.tech) (Serverless PostgreSQL) |

---

## Project Structure

```text
PSK-main/
├── start-psk.bat                        # Windows launcher (starts Spring Boot :8081 + Vite :5173)
├── backend/                             # Spring Boot REST API
│   ├── Dockerfile
│   ├── pom.xml
│   ├── postman/                         # Postman collection for API testing
│   └── src/main/java/com/oilshop/ecommerce/
│       ├── config/                      # SecurityConfig + DatabaseInitializer
│       ├── controller/                  # Auth, Product, Cart, Order, Admin controllers
│       ├── dto/                         # Request/response DTOs
│       ├── model/                       # JPA entities (User, Product, CartItem, Order, OrderItem)
│       ├── repository/                  # Spring Data JPA repositories
│       ├── security/                    # JWT filter, token provider, UserPrincipal
│       └── service/                     # Business logic services
└── frontend/                            # React 19 + Vite 8 client
    ├── index.html                       # Loads Fraunces & DM Sans Google Fonts
    ├── public/
    │   └── favicon.svg                  # Parvati Shankar gold-leaf emblem
    └── src/
        ├── App.jsx                      # Router, Astryx Theme, Auth/Cart providers
        ├── index.css                    # Scroll-Story tokens, Tailwind v4 & Astryx layers
        ├── assets/figma/                # Downloaded Figma SVG plates & UI icons
        ├── components/
        │   ├── Navbar.jsx               # Transparent-to-ink adaptive navigation + Cart trigger
        │   ├── Footer.jsx               # Dark ink footer with Adur unit details
        │   ├── QuickCartDrawer.jsx      # Slide-over shopping cart sheet
        │   ├── ProtectedRoute.jsx       # Customer & admin route guard
        │   ├── story/                   # ScrollStory, StoryPlates, ProductCard, OilBottleArt
        │   ├── ui/                      # Radix/CVA primitives (button, dialog, sheet, etc.)
        │   ├── bits/                    # ReactBits & motion helpers
        │   └── pixel/                   # PixelCanvas, PixelTransition, PixelClickSpark
        ├── context/                     # AuthContext, CartContext
        ├── lib/utils.js                 # Formatters, oil categories, Adur store metadata
        ├── pages/                       # Home, ProductDetail, Cart, Checkout, OrderHistory,
        │                                # Login, Signup, AdminDashboard, AdminOrders, AdminProducts
        └── services/api.js              # Axios client with JWT interceptor
```

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Register a new customer |
| `POST` | `/api/auth/login` | Log in and receive a JWT |
| `GET` | `/api/products` | List products (supports `category`, `search`, `page`, `size`) |
| `GET` | `/api/products/{id}` | Get product details |
| `POST` | `/api/admin/products` | Create product *(admin)* |
| `PUT` | `/api/admin/products/{id}` | Update product *(admin)* |
| `DELETE` | `/api/admin/products/{id}` | Delete product *(admin)* |
| `GET` | `/api/cart` | Get current user's cart |
| `POST` | `/api/cart` | Add item to cart |
| `PUT` | `/api/cart/{itemId}` | Update cart item quantity |
| `DELETE` | `/api/cart/{itemId}` | Remove item from cart |
| `DELETE` | `/api/cart` | Clear cart |
| `POST` | `/api/orders` | Place an order |
| `GET` | `/api/orders/my` | Get logged-in user's order history |
| `GET` | `/api/orders/{id}` | Get a specific order |
| `PUT` | `/api/orders/{id}/whatsapp` | Mark order WhatsApp confirmation sent |
| `GET` | `/api/admin/orders` | List all orders *(admin)* |
| `GET` | `/api/admin/dashboard/summary` | Dashboard statistics *(admin)* |

---

## Getting Started (Local Development)

### Prerequisites
- Java 17+
- Maven
- Node.js 18+
- PostgreSQL running locally on port `5432`

### Quick Launch (Windows)
Run `start-psk.bat` from the repository root to start both the Spring Boot backend (`:8081`) and Vite frontend (`:5173`).

### Manual Setup

#### 1. Database
Create a local PostgreSQL database:
```sql
CREATE DATABASE cold_pressed_oil_db;
```
Default local credentials (configured via environment variables or `backend/src/main/resources/application.properties`):
- **URL:** `jdbc:postgresql://localhost:5432/cold_pressed_oil_db`
- **Username:** `postgres`
- **Password:** `root`

#### 2. Backend
```bash
cd backend
mvn spring-boot:run
```
Runs on `http://localhost:8081`. On first boot, `DatabaseInitializer` seeds an admin user, a sample customer, and the 4 core cold-pressed oil products (Groundnut, Coconut, Sesame, Mustard).

#### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`. Set `VITE_API_URL` or `VITE_API_BASE_URL` in `frontend/.env` if your backend is not on `http://localhost:8081`.

#### Lint & Production Build
```bash
cd frontend
npm run lint
npm run build
```

---

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@oilshop.com` | `adminpassword` |
| Customer | `john@gmail.com` | `password123` |

---

## Deployment Environment Variables

### Backend (Render / Docker)
| Variable | Description |
|----------|-------------|
| `SPRING_DATASOURCE_URL` | PostgreSQL JDBC connection string |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `APP_JWT_SECRET` | Base64-encoded secret (256-bit min) for signing JWTs |
| `APP_WHATSAPP_STORE_NUMBER` | Store WhatsApp number in international format (e.g. `919663136842`) |

### Frontend (Vercel)
| Variable | Description |
|----------|-------------|
| `VITE_API_URL` (or `VITE_API_BASE_URL`) | Deployed backend API URL |

---

## Store Info & License
- **Unit:** Parvati Shankar Cold Pressed Edible Oil Unit — Adur Market Rd, near Q7G2+C7M, Adur, Karnataka 581101
- **Phone / WhatsApp:** `+91 96631 36842`
- **License:** Built for Parvati Shankar Cold Pressed Edible Oil Unit. All rights reserved unless otherwise specified.
