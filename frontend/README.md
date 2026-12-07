# Parvati Shankar Oils — Frontend

React 19 + Vite 8 storefront for **Parvati Shankar Cold Pressed Edible Oil Unit** (Adur, Karnataka), implementing the **Scroll-Story-UI** design system.

## Scripts

```bash
npm install       # Install dependencies
npm run dev       # Start Vite dev server on http://localhost:5173
npm run lint      # Run oxlint across src/
npm run build     # Build production bundle into dist/
npm run preview   # Preview production dist/ locally
```

## Architecture & Key Modules

- **Scroll-Story (`src/components/story/`):**
  - `ScrollStory.jsx`: `500vh` sticky scroll-driven showcase on desktop (`01 Seed` → `04 Bottle` → `05 Shop`) with `Video HUD`, `Chapter Rail`, and reduced-motion support, plus a dedicated mobile hero + bottom-sheet chapter viewer.
  - `StoryPlates.jsx`: SVG visual plates for Hero, Seeds, Wooden Ghani, Slow Press (scroll-linked fill), and Bottle.
  - `ProductCard.jsx` & `OilBottleArt.jsx`: Cream-studio product cards with category-specific illustrated 1L bottles and quick add-to-cart actions.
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

When the Spring Boot API is unreachable locally, the home catalog gracefully renders the 4 mill varieties in preview mode with a retry option.
