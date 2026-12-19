# PSK — Cold-Pressed Oil E-commerce

[![PSK CI](https://github.com/Konchigeriakash/PSK/actions/workflows/ci.yml/badge.svg)](https://github.com/Konchigeriakash/PSK/actions/workflows/ci.yml)

A full-stack storefront built for **Parvati Shankar Cold Pressed Edible Oil Unit**, a small business in Adur, Karnataka. Customers can explore oils, manage a cart, place an order, and continue the delivery conversation on WhatsApp. Store administrators manage products, inventory, and order status through a dedicated dashboard.

**[View the live storefront](https://psk-three.vercel.app/)** · [Frontend](frontend/) · [Backend](backend/) · [API collection](backend/postman/postman_collection.json)

## Storefront preview

![Parvati Shankar Oils cinematic storefront](docs/images/cinematic.png)

Scroll-driven storefront with five locally bundled illustrative oil-making scenes.

The storefront supports responsive chapter scrolling, product filtering, customer-only signup, cash-on-delivery checkout, and simulated WhatsApp message previews on loopback. Checkout uses conditional stock updates and per-customer cart locking.

## Portfolio engineering upgrade

The [completed engineering branch](https://github.com/Konchigeriakash/PSK/tree/phase-h/psk-portfolio) contains a separate Docker demo and reliability/security improvements. That branch remains a separate demonstration of the research and benchmark work.

[Upgrade README](https://github.com/Konchigeriakash/PSK/blob/phase-h/psk-portfolio/README.md) · [Design decisions](https://github.com/Konchigeriakash/PSK/blob/phase-h/psk-portfolio/docs/DESIGN_DECISIONS.md) · [Performance report](https://github.com/Konchigeriakash/PSK/blob/phase-h/psk-portfolio/docs/PERFORMANCE.md) · [Review PR](https://github.com/Konchigeriakash/PSK/pull/9)

![PSK portfolio storefront](https://raw.githubusercontent.com/Konchigeriakash/PSK/phase-h/psk-portfolio/docs/images/storefront.jpg)

- Transactional checkout with row locking and idempotent retries.
- Flyway migrations, exact decimal pricing and database constraints.
- Revocable browser sessions, rate limiting, input validation and role enforcement.
- Pre-shipment cancellation with stock restoration and paginated inventory movement history.
- PostgreSQL integration tests and a one-command Docker Compose demo.

On 20,000 synthetic orders, the admin dashboard median fell from **115.275 ms to 17.705 ms** (6.5×) after moving aggregation into PostgreSQL. [Benchmark and methodology](https://github.com/Konchigeriakash/PSK/blob/phase-h/psk-portfolio/docs/PERFORMANCE.md).

To explore the upgraded local demo independently of production:

```bash
git clone --branch phase-h/psk-portfolio https://github.com/Konchigeriakash/PSK.git
cd PSK
docker compose up --build --wait
```

Open [http://localhost:5173](http://localhost:5173) and use the [local demo credentials](https://github.com/Konchigeriakash/PSK/blob/phase-h/psk-portfolio/docs/DEPLOYMENT.md). The upgrade is pending production rollout.

## Project at a glance (existing production version)

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS, React Router, Axios, Motion, Astryx |
| Backend | Java 17, Spring Boot 3.2, Spring Web, Spring Data JPA, Spring Security |
| Data | PostgreSQL (Neon in the hosted setup) |
| Authentication | JWT, BCrypt password hashing, customer and admin roles |
| Deployment | Vercel frontend, Render Docker service, Neon PostgreSQL |

## What you can explore

- **Customer storefront:** responsive scroll-driven product story, searchable product catalog, product detail pages, cart, signup, login, and order history.
- **Checkout:** authenticated order placement generates a pre-filled WhatsApp message for the store, including an order reference and delivery information.
- **Administration:** role-protected product management, revenue and order summaries, low-stock indicators, and order status updates.
- **Engineering:** REST request/response DTOs, service-layer business logic, JPA repositories, JWT request authentication, and a Postman collection for API verification.

The application uses WhatsApp for order confirmation. It does not process online payments.

## Architecture

```mermaid
flowchart LR
    C[Customer / Store administrator] --> W[React storefront]
    W -->|JSON REST + JWT| API[Spring Boot API]
    API --> S[Security and business services]
    S --> DB[(PostgreSQL)]
    W -->|Order confirmation link| WA[WhatsApp]
```

The API applies Spring Security to authenticated requests and admin endpoints. The frontend manages authentication and cart state through React context and an Axios interceptor. Product browsing can display a preview catalog when the API is unavailable.

| Source | Responsibility |
| --- | --- |
| [frontend/src/pages](frontend/src/pages) | Storefront, checkout, customer account, admin screens |
| [frontend/src/context](frontend/src/context) | Authentication and cart state |
| [backend/.../controller](backend/src/main/java/com/oilshop/ecommerce/controller) | REST endpoints |
| [backend/.../service](backend/src/main/java/com/oilshop/ecommerce/service) | Cart, order, product and dashboard logic |
| [backend/.../security](backend/src/main/java/com/oilshop/ecommerce/security) | JWT authentication |
| [backend/postman](backend/postman) | API request collection |

## Run locally

Prerequisites: JDK 17, Maven 3.9, Node.js 22.12 or newer, and PostgreSQL.

1. Clone the repository.

   ```bash
   git clone https://github.com/Konchigeriakash/PSK.git
   cd PSK
   ```

2. Create a disposable local PostgreSQL database.

   ```sql
   CREATE DATABASE cold_pressed_oil_db;
   ```

3. Set your local database credentials and a unique Base64-encoded JWT signing key (at least 32 random bytes) in environment variables. Set `APP_DEMO_ENABLED=true` only for a disposable local database to enable the example catalog and demo accounts. See the configuration table below. From one terminal, run:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

4. From a second terminal at the repository root, run:

   ```bash
   cd frontend
   npm ci
   npm run dev
   ```

Open [http://localhost:5173](http://localhost:5173). The API runs on port `8081`. Register a customer account and explore the local catalog. Windows users can also run `start-psk.bat` to open both servers.

Use a local database for demo accounts, checkout testing and administrative actions. With demo mode enabled, use `john@gmail.com` / `password123` for the customer and `admin@oilshop.com` / `adminpassword` for the administrator. On loopback, the WhatsApp action displays a local message preview without opening WhatsApp.

### Configuration

| Variable | Purpose |
| --- | --- |
| `SPRING_DATASOURCE_URL` | JDBC URL, e.g. `jdbc:postgresql://localhost:5432/cold_pressed_oil_db` |
| `SPRING_DATASOURCE_USERNAME` | Your PostgreSQL user |
| `SPRING_DATASOURCE_PASSWORD` | Your PostgreSQL password |
| `APP_JWT_SECRET` | Unique Base64 signing key (required for stable sessions across restarts) |
| `APP_DEMO_ENABLED` | Defaults to false. Set true only on disposable local databases. |
| `APP_WHATSAPP_STORE_NUMBER` | Store number in international format |
| `VITE_API_URL` | Backend origin, default `http://localhost:8081` |

Configure backend secrets on the server and never place them in frontend environment variables or commit them. Configure production credentials independently of local test accounts. Outside demo mode, the default seeded passwords cannot authenticate and public signup cannot grant administrator privileges. An absent or invalid signing key falls back to a per-process random key, which requires users to sign in again after restart.

## API overview

| HTTP | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Read-only service and release revision status |
| POST | `/api/auth/signup` · `/api/auth/login` | Register or authenticate |
| GET | `/api/products` · `/api/products/{id}` | Browse and inspect products |
| GET / POST / PUT / DELETE | `/api/cart` | Manage the customer's cart |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders/my` | View customer orders |
| GET / POST / PUT / DELETE | `/api/admin/products` | Admin product management |
| GET | `/api/admin/orders` | Admin order list |
| GET | `/api/admin/dashboard/summary` | Admin dashboard metrics |

## Development checks

```bash
# Backend (from backend/)
mvn test

# Frontend (from frontend/)
npm run lint
npm run build
```

GitHub Actions verifies the Maven security regression tests, exercises the local API with PostgreSQL, and runs frontend lint and production build checks.

Run `node backend/scripts/smoke-local.mjs` from the repository root against a disposable demo-enabled API for the same automated CI smoke checks.

Import [the Postman collection](backend/postman/postman_collection.json) and target the local API to exercise authentication, product, cart, order, and admin routes. A previous saved Newman run recorded 50 assertions with no failures.

## Deployment

The frontend is configured for Vercel, the backend for Render using [backend/Dockerfile](backend/Dockerfile), and PostgreSQL for Neon. Production credentials are supplied through hosting environment variables. The public [API health endpoint](https://psk-c4u8.onrender.com/api/health) reports the deployed Git revision and demo-mode status. The [frontend README](frontend/README.md) covers the storefront components and design implementation.

Built for Parvati Shankar Cold Pressed Edible Oil Unit. All rights reserved unless otherwise specified.
