# Vibe Coder Context — Delta Chops

Quick context for AI-assisted (vibe) coding. Keep this file updated after any change so other devs/AI can understand the repo state.

## What the app does
Campus food-ordering: customers browse shops/menus, customize dishes, use simulated checkout, and track pickup orders; vendors manage shop profiles, menus, and order queues. The MVP has Customer and Vendor workspaces only.

## Repo layout
- `src/frontend/index.html` — single-file SPA (19 screens), Alpine.js + locally built Tailwind CSS
- `src/frontend/js/` — `tailwind-config.js`, `store.js` (Alpine `dcApp`), `app.js` (future wiring)
- `src/frontend/css/` — Tailwind CLI input and generated app stylesheet
- `src/app.js` — reusable Express app; provider-neutral serverless entry
- `src/server.js` — local HTTP listener (port from `.env` `PORT`, default 5000)
- `src/config/db.js` — MySQL pool and transaction helpers
- `src/config/logger.js` and `src/config/logging.js` — Pino configuration, safe request IDs/paths, and error serialization
- `src/middleware/` — session auth and HTTP error handling
- `src/modules/auth/` — account/profile routes, controllers, validation, and service
- `src/modules/customer/` — shop discovery, favourites, customer orders, notifications
- `src/modules/vendor/` — shop/menu management and vendor order workflow
- `src/modules/shared/` — catalog/order mapping, pricing, pickup-code, validation helpers
- `src/routes/api.js` — mounts feature routers and health endpoints
- Feature modules keep route declarations, controllers, validation schemas, and database services in separate files.
- `scripts/db-setup.js` and `database.sql` — create the application tables
- `scripts/db-seed.js` and `database_seed.sql` — insert demo accounts, vendor, menu, and customization options
- `scripts/run-sql-file.js` — simple SQL statement runner used by setup and seed scripts
- `inspo/` — original wireframes (reference only)
- `database.sql` — MySQL schema reference

## State (Alpine store `dcApp`)
View routing via `view`; backend data is loaded through `/api` for users, shops, menus, favourites, orders, notifications, and vendor workspace operations. Theme, active workspace, and language preferences remain in browser local storage.

## Frontend polish
- SPA is presented as a centered 480px app shell on large screens with responsive padding.
- Screen changes use Alpine enter transitions; taps and controls have consistent 160ms interaction feedback.
- Reduced-motion users receive near-instant transitions.
- Small section headings use a compact 14px bold style consistently.
- Dark mode also restyles shared surface and text utility classes.
- Shop discovery includes dynamic category chips and new-shop highlights.
- Dish-specific templates offer priced rice, swallow, and drink modifiers in a compact mobile builder with quantity steppers and selectable add-on capsules; quick-add items bypass the builder.
- Demo checkout simulates successful/failed payments, permits retries, and does not collect payment credentials or process real payments. Real payment-provider integration remains future work.
- Vendor menu items and profile details can be created, edited, removed, and toggled; successful payments enter a pickup queue that progresses through confirmation, preparation, ready, and collection.
- Signup creates one customer account; signed-in users switch between customer and vendor modes in Profile, with a mode switch back from vendor screens. The selected app mode persists locally.
- Vendor mode has separate Home dashboard, Orders queue, and Profile destinations with its own bottom navigation; the dashboard links to menu management and summarizes today's activity.
- Splash, signup, and login share consistent mobile page margins and vertical spacing.
- Customer profile shows recent spend/latest order/favourite shops and saves language preferences locally; localization is not implemented yet.
- Checkout is pickup-only; the backend calculates menu customization prices, snapshots order details, and protects pickup-code display and verification.
- Customer Home is a quick dashboard for favourite shops, favourite foods, and recent orders; the Shops tab is a searchable, filterable two-column directory.
- Shop search stays within the Shops section.
- Home order cards match the Orders section layout; Orders adds line items, pickup location, and payment method.
- Favourite shop and menu-item IDs are stored in the signed-in account.
- Customer notifications are persisted by the backend when vendors advance an order; customers can mark them read or open the associated order.
- All user-facing views have clean client-side paths; the URL drives view selection, and in-app/browser Back share history. `/api` is reserved for backend endpoints.

## Conventions
- SPA stays in one `index.html`; scripts in `src/frontend/js/`.
- Alpine.js, Lucide, Nunito Sans, and Tailwind CSS are served locally; `npm start` and `npm run dev` build CSS before serving.
- Run `npm run build:css` after changing Tailwind classes or design tokens.
- Icons use the locally served Lucide bundle; use `<i data-lucide="icon-name">` elements.
- Nunito Sans is the single typeface for all interface text, including order codes and prices.
- Placeholders only (`placehold.co`), no photos/faces.
- Mobile-first, edge-to-edge, `100dvh`, fixed full-width bottom nav.
- Database setup (`npm run db:setup`) and demo seeding (`npm run db:seed`) are explicit commands, never run during app/serverless startup.
- The seed SQL contains fixed demo account hashes and a sample vendor/menu; orders and pickup codes are generated through normal app flows.
- Demo seeding is blocked when `NODE_ENV=production`; production pickup codes are generated by the application.
- Server logs are pretty single-line output in development and structured JSON in production; `LOG_LEVEL` controls verbosity and request IDs are returned as `X-Request-Id`. Handled server errors are logged once; 304 cache responses are omitted.
- HTTP logs omit query strings and bodies; database errors omit raw driver messages/SQL to avoid exposing credentials or user data.

## Update protocol
After making any change, update this file AND the relevant `README.md` (frontend/backend) so vibe coders and AI have current context. Note new screens, state, routes, or conventions.
