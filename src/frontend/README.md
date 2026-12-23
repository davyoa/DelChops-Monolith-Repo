# Delta Chops — Frontend

Single-page app for the campus food-ordering system. Mobile-first, zero build step.

## Stack
- HTML + Tailwind CSS (CDN) + Alpine.js + htmx
- No build step; served statically by `src/server.js`
- All data currently mock/placeholder; backend integration pending

## Structure
```
src/frontend/
  index.html              # single-file SPA (all 16 screens)
  js/
    tailwind-config.js    # Tailwind theme (colors, spacing, fonts, transitions)
    store.js              # Alpine `dcApp` store (state, computed, methods)
    app.js                # app-level wiring (future home)
  README.md
```

## Screens (16)
splash, signup, login, customer-home, storefront, cart, order-confirmation, order-tracker, order-failed, my-orders, profile, vendor-profile, vendor-menu, vendor-queue, admin-users, admin-orders.

## Run
```bash
npm start   # node src/server.js -> http://localhost:5000
```

## Conventions
- Keep the SPA in one `index.html`; scripts stay in `src/frontend/js/`.
- Use `placehold.co` placeholders only (no photos/faces).
- Mobile-first: edge-to-edge, `100dvh`, fixed full-width bottom nav, `overflow-x-hidden`.
- Update this README when adding screens, store state, or routes.
