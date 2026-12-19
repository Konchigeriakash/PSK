# PSK — Cold-Pressed Oil E-commerce

[![PSK CI](https://github.com/Konchigeriakash/PSK/actions/workflows/ci.yml/badge.svg)](https://github.com/Konchigeriakash/PSK/actions/workflows/ci.yml)

A full-stack storefront built for **Parvati Shankar Cold Pressed Edible Oil Unit**, a small business in Adur, Karnataka. Customers can explore oils, manage a cart, place an order, and continue the delivery conversation on WhatsApp. Store administrators manage products, inventory, and order status through a dedicated dashboard.

**[Existing live storefront](https://psk-three.vercel.app/)** (the portfolio upgrade is pending production rollout) · [Frontend](frontend/) · [Backend](backend/) · [API collection](backend/postman/postman_collection.json)

[Design decisions](docs/DESIGN_DECISIONS.md) · [Performance report](docs/PERFORMANCE.md) · [Scaling](docs/SCALING.md) · [Interview preparation](docs/INTERVIEW_PREP.md)

## Storefront preview

![PSK storefront rendered in the Docker demo](docs/images/storefront.jpg)

Captured from the [verified containerized demo](https://github.com/Konchigeriakash/PSK/actions/runs/50440546272).

## Project at a glance

| Layer | Technology | Reason |
| --- | --- | --- |
| Frontend | React, Vite, Tailwind CSS, Axios | Interactive storefront, cart and admin interfaces with shared client state |
| Backend | Java 17, Spring Boot, Spring Data JPA, Spring Security | Layered REST services, transactions and role enforcement |
| Data | PostgreSQL, Flyway | Relational constraints, row locks, decimal currency and repeatable schema changes |
| Authentication | JWT, BCrypt, revocable HttpOnly sessions | Short-lived API access and server-controlled browser sessions |
| Delivery | Docker Compose, GitHub Actions | Repeatable demo and automated verification |

## What you can explore

- **Customer storefront:** responsive scroll-driven product story, searchable product catalog, product detail pages, cart, signup, login, and order history.
- **Checkout:** authenticated order placement generates a pre-filled WhatsApp message for the store, including an order reference and delivery information.
- **Administration:** role-protected product management, revenue and order summaries, low-stock indicators, and order status updates.
- **Engineering:** checkout row locking, idempotency, pre-shipment cancellation, inventory history, exact decimal pricing, Flyway migrations and validated REST DTOs.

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

With Docker Desktop or Docker Engine plus Compose v2, start the full local demo from the repository root.

```bash
docker compose up --build --wait
```

Open [http://localhost:5173](http://localhost:5173). The bundled local demo includes a customer and an administrator. See [local demo credentials and deployment instructions](docs/DEPLOYMENT.md).

### Manual development setup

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

3. Set your local database credentials and a unique Base64-encoded JWT signing key (at least 32 random bytes) in environment variables. For local HTTP development set `APP_AUTH_COOKIE_SECURE=false`. See the configuration table below. From one terminal, run:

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

Use a local database for demo accounts, checkout testing and administrative actions.

### Configuration

| Variable | Purpose |
| --- | --- |
| `SPRING_DATASOURCE_URL` | JDBC URL, e.g. `jdbc:postgresql://localhost:5432/cold_pressed_oil_db` |
| `SPRING_DATASOURCE_USERNAME` | Your PostgreSQL user |
| `SPRING_DATASOURCE_PASSWORD` | Your PostgreSQL password |
| `APP_JWT_SECRET` | Required unique Base64 signing key (at least 32 bytes) |
| `APP_JWT_EXPIRATION_MS` | Access-token lifetime, maximum 900000 ms (15 minutes) |
| `APP_AUTH_SESSION_DAYS` | Absolute browser session lifetime, default 7 days |
| `APP_AUTH_COOKIE_SECURE` | True for HTTPS hosting; false only for local HTTP |
| `APP_AUTH_COOKIE_SAME_SITE` | Lax for same-site development/hosting; None requires Secure and verified cross-site cookie support |
| `APP_CORS_ALLOWED_ORIGINS` | Explicit comma-separated frontend origins |
| `APP_RATE_LIMIT_AUTH_MAX` | Login/signup attempts per address in 15 minutes |
| `APP_RATE_LIMIT_WRITE_MAX` | Writes per authenticated user or address per minute |
| `APP_RATE_LIMIT_MAX_BODY_BYTES` | Maximum write request size; defaults to 65536 |
| `APP_BOOTSTRAP_ADMIN_EMAIL` / `APP_BOOTSTRAP_ADMIN_PASSWORD` | Optional initial administrator; set both or neither |
| `APP_BOOTSTRAP_CUSTOMER_EMAIL` / `APP_BOOTSTRAP_CUSTOMER_PASSWORD` | Optional local integration/demo account; set both or neither |
| `APP_WHATSAPP_STORE_NUMBER` | Store number in international format |
| `VITE_API_URL` | Backend origin, default `http://localhost:8081` |

Use [.env.example](.env.example) as an environment-variable reference (Spring Boot does not automatically load that file). Configure backend secrets on the server and never put them in frontend environment variables. New customer passwords and bootstrap passwords must contain at least 12 characters and no more than 72 UTF-8 bytes. Bootstrap creates only explicitly configured accounts and leaves existing accounts untouched.

### Browser authentication

Login returns the same bearer JWT response while establishing an HttpOnly browser-session cookie. The access token stays in JavaScript memory and expires in 15 minutes or less. The random session secret is stored only as a SHA-256 hash in PostgreSQL and has an absolute expiry. Refresh obtains a new access JWT using the cookie, and logout revokes the server-side session. Every protected request checks that the session remains active.

For a deployment using separate frontend/API sites, configure the exact allowed origin and choose a cookie configuration that works on the actual hosting domains. Prefer a same-origin reverse proxy where browsers restrict third-party cookies. Cross-site cookies require Secure and SameSite=None. Verify login, reload, refresh and logout in the hosted browser setup before releasing.

## API overview

| HTTP | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` · `/api/auth/login` | Register or authenticate |
| GET | `/api/products` · `/api/products/{id}` | Browse and inspect products |
| GET / POST / PUT / DELETE | `/api/cart` | Manage the customer's cart |
| POST | `/api/orders` | Place an order, optionally using an Idempotency-Key header |
| GET | `/api/orders/my` | View customer orders |
| GET / POST / PUT / DELETE | `/api/admin/products` | Admin product management |
| GET | `/api/admin/orders` | Admin order list |
| PATCH | `/api/admin/orders/{id}/status` | Advance fulfillment or cancel before shipment |
| GET | `/api/admin/products/{id}/inventory` | Paginated inventory movement history |
| GET | `/api/admin/dashboard/summary` | Admin dashboard metrics |

## Performance

On the same CI runner with 20,000 synthetic orders, dashboard median latency fell from 115.275 ms to 17.705 ms after moving aggregation into PostgreSQL. [Methodology and raw results](docs/PERFORMANCE.md).

## Development checks

The backend characterization tests run against a **disposable PostgreSQL 16 database** on localhost port 55432. They exercise the Spring MVC endpoints, security filters and JPA persistence. No production database is used.

Start the dedicated test database with Docker:

```bash
docker run --rm -d --name psk-characterization-db -p 127.0.0.1:55432:5432 -e POSTGRES_DB=psk_characterization -e POSTGRES_USER=psk_test -e POSTGRES_PASSWORD=psk-test-only postgres:16
docker exec psk-characterization-db pg_isready -U psk_test -d psk_characterization
```

Wait for it to report that it accepts connections, then run:

```bash
# Backend (from backend/)
mvn verify

# Frontend (from frontend/)
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Actions runs these checks and verifies the Docker Compose stack through an HTTP smoke test on every push and pull request to main.

After testing, stop the disposable database with `docker stop psk-characterization-db`. GitHub Actions provisions the same isolated database automatically.

Import [the Postman collection](backend/postman/postman_collection.json), set the four ADMIN/CUSTOMER email and password variables to your local seeded accounts, and target the local API to exercise authentication, product, cart, order, and admin routes. A previous saved Newman run recorded 50 assertions with no failures.

## Deployment

See [deployment guide](docs/DEPLOYMENT.md) for an isolated free-tier portfolio demo, configuration and verification steps.

The existing storefront is configured for Vercel, the backend for Render using [backend/Dockerfile](backend/Dockerfile), and PostgreSQL for Neon. Production credentials are supplied through hosting environment variables. Before releasing the account/session changes, provision a unique signing key, review existing admin accounts and rotate credentials where needed, set explicit CORS/cookie settings, and verify the new session table and hosted authentication. The in-memory rate limiter is scoped to one API instance; confirm the deployment's proxy address behavior. The [frontend README](frontend/README.md) covers the storefront components and design implementation.

Built for Parvati Shankar Cold Pressed Edible Oil Unit. All rights reserved unless otherwise specified.
