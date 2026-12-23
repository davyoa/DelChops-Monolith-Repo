# Vibe Coder Context — Delta Chops

Quick context for AI-assisted (vibe) coding. Keep this file updated after any change so other devs/AI can understand the repo state.

## What the app does
Campus food-ordering & queue management: customers browse vendors/menus, build carts (standard plate or customize), checkout (Mobile Money/card), track orders; vendors manage menus/queue; admins manage users/orders.

## Repo layout
- `src/frontend/index.html` — single-file SPA (all 16 screens), Alpine.js + Tailwind CDN
- `src/frontend/js/` — `tailwind-config.js`, `store.js` (Alpine `dcApp`), `app.js` (future wiring)
- `src/server.js` — Express: serves frontend statically + SPA fallback (port from `.env` `PORT`, default 5000)
- `src/{config,middleware,modules,routes}/` — empty scaffolding (backend TBD)
- `inspo/` — original wireframes (reference only)
- `database.sql` — MySQL schema reference

## State (Alpine store `dcApp`)
View routing via `view`; mock data: vendors, menuItems, orders, vendorOrders, adminUsers, adminOrders. Methods: setView, openStore, doLogin, handleSignup, saveProfile, logout, toggleDark, cart ops, placeOrder, status helpers, standard/custom steppers.

## Conventions
- SPA stays in one `index.html`; scripts in `src/frontend/js/`.
- Placeholders only (`placehold.co`), no photos/faces.
- Mobile-first, edge-to-edge, `100dvh`, fixed full-width bottom nav.
- No build step; Tailwind CDN (dev only).

## Update protocol
After making any change, update this file AND the relevant `README.md` (frontend/backend) so vibe coders and AI have current context. Note new screens, state, routes, or conventions.
