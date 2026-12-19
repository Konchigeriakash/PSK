# Parvati Shankar Oils — Frontend

React 19 + Vite 8 storefront for **Parvati Shankar Cold Pressed Edible Oil Unit** (Adur, Karnataka), implementing the **Scroll-Story-UI** design system.

## Scripts

```bash
npm ci            # Install locked dependencies
npm run dev       # Start Vite dev server on http://localhost:5173
npm run lint      # Run oxlint across src/
npm run build     # Build production bundle into dist/
npm run preview   # Preview production dist/ locally
```

## Architecture & Key Modules

- **Scroll-Story (`src/components/story/`):**
  - `ScrollStory.jsx`: Five pinned scenes from seed selection to bottling on desktop and mobile, with spring-smoothed scroll progress, layered camera transforms, chapter navigation, and a still-scene mode for reduced motion.
  - `src/assets/figma/`: Optimized local WebP photographic illustrations for all five scenes.
  - `ProductCard.jsx`, `ProductVisual.jsx` & `OilBottleArt.jsx`: Cream-studio product cards with local illustrated bottle fallbacks and explicit login/preview states.
- **Navigation & Footer (`src/components/`):**
  - `Navbar.jsx`: Transparent over the hero on `/`, transitioning to `ink/950` (`#0E0A06`) on scroll; includes `QuickCartDrawer` and role-based customer/admin links.
  - `Footer.jsx`: Dark `ink/950` 4-column footer with Adur unit address and contact links.
- **Styling & Fonts:**
  - `index.html` loads `Fraunces` (display) and `DM Sans` (body/UI).
  - `src/index.css` configures Tailwind CSS v4, the Astryx Chocolate theme layers, and Scroll-Story CSS variables (`--ink-*`, `--gold-*`, `--cream-*`, `--whatsapp-*`).

## Environment Variables

Create `frontend/.env` to override the default local API endpoint (`http://localhost:8081`):

```env
VITE_API_URL=http://localhost:8081
```

(`VITE_API_BASE_URL` is also supported in `src/services/api.js`.)

When the Spring Boot API is unreachable, the home catalog shows four illustrative mill varieties with purchasing disabled and a retry option. Local checkout uses cash on delivery and opens an on-device message preview instead of an external WhatsApp page. The Vercel rewrite supports direct React routes.
