# Vibe Coder Context — Delta Chops

Quick context for AI-assisted (vibe) coding. Keep this file updated after any change so other devs/AI can understand the repo state.

## What the app does
Campus food-ordering & queue management: customers browse vendors/menus, customize dishes, build carts, use a simulated checkout, and track orders; vendors manage profiles/menus/queues; admins manage users/orders.

## Repo layout
- `src/frontend/index.html` — single-file SPA (19 screens), Alpine.js + locally built Tailwind CSS
- `src/frontend/js/` — `tailwind-config.js`, `store.js` (Alpine `dcApp`), `app.js` (future wiring)
- `src/frontend/css/` — Tailwind CLI input and generated app stylesheet
- `src/server.js` — Express: serves frontend statically + SPA fallback (port from `.env` `PORT`, default 5000)
- `src/{config,middleware,modules,routes}/` — empty scaffolding (backend TBD)
- `inspo/` — original wireframes (reference only)
- `database.sql` — MySQL schema reference

## State (Alpine store `dcApp`)
View routing via `view`; mock data: categorized vendors, templated menuItems, orders, vendorOrders, notifications, adminUsers, adminOrders. Store methods cover routing, profile/menu CRUD, dish customization, simulated payment/retry, customer notifications, and vendor order status transitions.

## Frontend polish
- SPA is presented as a centered 480px app shell on large screens with responsive padding.
- Screen changes use Alpine enter transitions; taps and controls have consistent 160ms interaction feedback.
- Reduced-motion users receive near-instant transitions.
- Small section headings use a compact 14px bold style consistently.
- Dark mode also restyles shared surface and text utility classes.
- Shop discovery includes dynamic category chips and new-shop highlights.
- Dish-specific templates offer priced rice, swallow, and drink modifiers in a compact mobile builder with quantity steppers and selectable add-on capsules; quick-add items bypass the builder.
- Demo checkout simulates successful/failed payments, permits retries, and does not collect payment credentials or process real payments. Payment provider/backend integration remains future work.
- Vendor menu items and profile details can be created, edited, removed, and toggled; successful payments enter a queue that requires vendor payment confirmation and order acceptance before preparation/delivery.
- Signup creates one customer account; signed-in users switch between customer and vendor modes in Profile, with a mode switch back from vendor screens. The selected app mode persists locally.
- Vendor mode has separate Home dashboard, Orders queue, and Profile destinations with its own bottom navigation; the dashboard links to menu management and summarizes today's activity.
- Splash, signup, and login share consistent mobile page margins and vertical spacing.
- Customer profile shows recent spend/latest order/favourite shops and saves language preferences locally; localization is not implemented yet.
- Catalog, customer orders, vendor queue, notifications, favourites, and profile preferences use browser local storage pending backend integration.
- Customer Home is a quick dashboard for favourite shops, favourite foods, and recent orders; the Shops tab is a searchable, filterable two-column directory.
- Shop search stays within the Shops section.
- Home order cards match the Orders section layout; Orders adds line items, pickup/delivery location, and payment method.
- Favourite shop and menu-item IDs are stored in browser local storage pending backend integration.
- Customer notifications are one-way shop updates generated when vendors confirm payment, accept orders, or advance status; customers can mark them read or open the associated order. Demo notifications persist in local storage pending backend integration.
- All user-facing views have clean client-side paths; the URL drives view selection, and in-app/browser Back share history. Reserve `/api` for backend endpoints.

## Conventions
- SPA stays in one `index.html`; scripts in `src/frontend/js/`.
- Alpine.js, Lucide, Nunito Sans, and Tailwind CSS are served locally; `npm start` and `npm run dev` build CSS before serving.
- Run `npm run build:css` after changing Tailwind classes or design tokens.
- Icons use the locally served Lucide bundle; use `<i data-lucide="icon-name">` elements.
- Nunito Sans is the single typeface for all interface text, including order codes and prices.
- Placeholders only (`placehold.co`), no photos/faces.
- Mobile-first, edge-to-edge, `100dvh`, fixed full-width bottom nav.

## Update protocol
After making any change, update this file AND the relevant `README.md` (frontend/backend) so vibe coders and AI have current context. Note new screens, state, routes, or conventions.
