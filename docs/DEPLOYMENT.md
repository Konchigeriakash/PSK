# Local demo and staging deployment

## Run the complete project locally

Install Docker with Compose v2, then run from the repository root:

```bash
docker compose up --build --wait
```

Open http://localhost:5173. PostgreSQL and Spring Boot run on a private Compose network. Nginx serves the Vite production build and proxies /api to the backend, giving the browser one origin for API calls and session cookies.

| Local role | Email | Password |
| --- | --- | --- |
| Customer | demo-customer@example.test | psk-demo-customer-2026 |
| Administrator | demo-admin@example.test | psk-demo-admin-2026 |

These are local, disposable demo credentials. The frontend is bound to loopback. Compose creates a random JWT signing key when no key is supplied. To use a persistent local key or different demo passwords, configure the optional variables in .env.example. Bootstrap accounts are created only when absent, so changing bootstrap variables does not reset passwords for existing accounts.

Verify the stack with:

```bash
python3 scripts/compose_smoke.py
docker compose ps
docker compose down
```

The smoke script checks the local demo through the reverse proxy, including login, cookie refresh, idempotent checkout, cancellation and inventory history. Run it against the disposable demo database. The named database volume persists after shutdown. Use `docker compose down --volumes` only to delete that local demo's data and start fresh.

## Free-tier portfolio staging

Use a separate database and personal noncommercial portfolio deployment. Keep the existing business shop on its current environment. These steps are prepared for the portfolio branch (`phase-h/psk-portfolio`); no staging URL has been provisioned yet. Render free services may sleep during inactivity; Vercel Hobby is for personal noncommercial use. Check available quotas before creating services.

1. **Neon:** create a fresh free PostgreSQL project dedicated to the demo. In its Connect dialog select a direct connection and copy the endpoint, database name, username and password. Keep credentials in Render's environment settings.
2. **Render:** create a new web service connected to the PSK GitHub repository. Set branch to `phase-h/psk-portfolio`, root directory to `backend`, runtime Docker, Dockerfile path `./Dockerfile`, and select Free. Set the health check path to `/api/products?page=0&size=1`. Configure the variables below, generate a 32-byte Base64 JWT signing key, and deploy.
3. **Vercel:** import PSK as a separate personal project. Use `frontend` as the root directory, Vite preset, `npm ci` for installation, `npm run build` for the build, and `dist` as output. Select the Phase F branch as this new project's production branch, and set `VITE_API_URL=/`. Use the Render service's assigned HTTPS URL in the following `frontend/vercel.json` file on the staging branch. Replace the placeholder hostname before deploying.

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://YOUR-RENDER-SERVICE.onrender.com/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Vercel builds a new deployment after the configuration is committed. Set Render's CORS allowlist to the exact HTTPS staging domain assigned by Vercel, then restart the backend. The browser calls its own origin; the proxy forwards API requests and avoids relying on third-party cookies. Validate this behavior with the actual deployed browser.

### Render environment (staging)

| Variable | Value |
| --- | --- |
| SPRING_DATASOURCE_URL | jdbc:postgresql://<direct-neon-host>/<demo-db>?sslmode=require |
| SPRING_DATASOURCE_USERNAME | Neon demo database role |
| SPRING_DATASOURCE_PASSWORD | Neon demo database password |
| APP_JWT_SECRET | Unique generated Base64 key (at least 32 random bytes) |
| APP_AUTH_COOKIE_SECURE | true |
| APP_AUTH_COOKIE_SAME_SITE | Lax |
| APP_CORS_ALLOWED_ORIGINS | Exact Vercel staging origin, e.g. https://your-demo.vercel.app |
| APP_BOOTSTRAP_CUSTOMER_EMAIL | A dedicated demo account email |
| APP_BOOTSTRAP_CUSTOMER_PASSWORD | Unique demo customer password, privately supplied |
| APP_BOOTSTRAP_ADMIN_EMAIL | Optional private staging admin email |
| APP_BOOTSTRAP_ADMIN_PASSWORD | Unique private staging admin password |

Generate a signing key locally with `openssl rand -base64 32` or PowerShell 7 `[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))`. Never commit the generated value. The local Compose passwords are for loopback demo use only.

### Verify before sharing the staging URL

- Confirm the assigned Vercel HTTPS URL loads, including a direct page route such as /checkout.
- Confirm /api/products responds on that same origin, then log in as the demo customer, reload to verify the browser session refresh, place a test order and log out.
- Privately verify admin inventory history and cancellation. Avoid using the live store's WhatsApp link during test checkout.
- Record the staging URL in the portfolio README after these checks pass.

For the existing production database, separately follow [SCHEMA_MIGRATION.md](SCHEMA_MIGRATION.md), back up and test migrations against a staging restore, rotate old credentials, and verify hosted session behavior before any release.

Official references: [Render free deployment](https://render.com/docs/free), [Render web services](https://render.com/docs/web-services), [Neon connection guide](https://neon.com/docs/connect/connect-from-any-app), [Vercel Hobby plan](https://vercel.com/docs/plans/hobby), [Vercel rewrites](https://vercel.com/docs/project-configuration/vercel-json).
