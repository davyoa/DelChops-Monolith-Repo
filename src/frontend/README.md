# Delta Chops — Frontend

Single-page app for the campus food-ordering system. Mobile-first with locally served UI dependencies.

## Stack
- HTML + locally built Tailwind CSS + Alpine.js + Lucide Icons
- Nunito Sans is used throughout the interface for a consistent, friendly feel.
- Alpine, Lucide, and Nunito Sans are served from npm packages; the app does not need CDNs to initialize or render.
- Tailwind CSS is generated locally before `npm start` and `npm run dev`.
- Customer/vendor data, authentication, menu management, orders, payments, and notifications use the REST API; theme, language, and active workspace preferences remain local.

## Structure
```
src/frontend/
  index.html              # single-file SPA (17 screens)
  css/
    input.css             # Tailwind CLI input
    app.css               # generated utility stylesheet
  js/
    tailwind-config.js    # Tailwind theme (colors, spacing, fonts, transitions)
    store.js              # Alpine `dcApp` store (state, computed, methods)
    app.js                # app-level wiring (future home)
  README.md
```

## Screens (17)
splash, signup, login, customer-home dashboard, shops directory, storefront, cart, order-confirmation, order-tracker, order-failed, my-orders, notifications, profile, vendor-home dashboard, vendor-profile/setup, vendor-menu, vendor-queue/orders.

## Customer home and shops
- Home is a quick dashboard with favourite shops, favourite foods, and recent orders.
- Shop search is available from the Shops section, not Home.
- Home order summaries share the Orders card layout; the dedicated Orders screen adds item, location, and payment-method details.
- Shops is a searchable directory with one horizontally scrollable row for status and category filters; new-shop highlights and shop results appear in separate sections below.
- Shop and food favourites are saved to the signed-in account.
- Available menu items can be added to favourites and ordered from a shop's storefront.
- Dish templates provide rice, swallow, and drink options with priced add-ons; quick-add dishes skip customization. The mobile-first builder uses quantity steppers and selectable add-on capsules instead of number fields and long option lists.
- Checkout is pickup-only and offers an explicit demo success/failure choice. The server prices menu customizations, stores order snapshots, and keeps pickup codes hidden until the order is ready; vendors verify the code before marking a pickup collected. Failed payments can be retried; no payment details are collected and no real payment is processed.
- The customer Notifications screen shows shop updates when vendors accept and advance orders; notifications are stored by the backend, and customers can mark updates read or open the related order.
- Vendor mode is a separate workspace with a dashboard, Orders queue, and Profile, using its own persistent bottom navigation. The dashboard summarizes today's orders, paid sales, outstanding order actions, and recent activity, and links to menu management.
- The Vendor profile manages customer-facing shop details, contact phone, categories, daily opening hours, preparation estimates, and open/closed status.
- Menu Manager supports menu search/category filters, availability controls, and item create/edit/delete. Items can use the existing dish presets and vendor-defined option groups for single choices, multiple add-ons, and quantity-priced extras; customer selections affect the order total and are included in the kitchen ticket.
- Vendors can print individual kitchen order sheets with the order reference, fulfillment details, item quantities, and selected customizations. Order sheets use a print-only layout.
- Vendor orders progress through the pickup-only acceptance, preparation, ready, and collection queue. New shops go live after setup.
- Signup creates a single customer account; sign-in and signup include password visibility controls, and password recovery is clearly unavailable until account recovery is connected. Signed-in users can switch between customer and vendor workspaces from Profile; the first switch opens shop setup. Vendor navigation has its own Home, Orders, and Profile destinations. The selected mode persists locally.
- Splash, signup, and login use consistent page-edge and vertical spacing sized for small screens.
- The customer profile summarizes seven-day successful spend, the latest order, favourite shops, and locally saved language preferences. Language selections are not translations yet.

## Client-side routes
- Every user-facing screen has a clean path, such as `/home`, `/shops`, `/shops/1`, `/cart`, `/orders`, `/notifications`, `/profile`, and `/vendor/home`.
- `store.js` resolves the current screen from the URL; direct links and reloads open the matching view.
- In-app Back uses browser history, so browser/device Back behaves the same way. Shop search, filter, and category state is kept in the query string and scroll position is restored when returning.
- Express's SPA fallback serves the app for these paths; `/api` contains the backend endpoints.

## Run
```bash
npm install
npm start   # node src/server.js -> http://localhost:5000
```
Configure the variables in the repository `.env.example` in a local `.env` file before using authenticated or database-backed features. Run `npm run db:setup` to create the tables, then `npm run db:seed` to insert non-production demo accounts, shop, and menu options. These are explicit commands and do not run on app startup; seeding is blocked when `NODE_ENV=production`. Demo account credentials are documented in the database guide. Generate `PICKUP_CODE_ENCRYPTION_KEY` as 32 random bytes encoded as 64 hexadecimal characters. Demo payments are enabled by default outside production and must be explicitly enabled in production with `DEMO_PAYMENTS_ENABLED=true`.

`src/app.js` exports the reusable Express application. `src/server.js` starts a local listener; deploy the exported app using the serverless adapter supported by your hosting provider. No provider-specific deployment configuration is required.

Run `npm run build:css` after changing Tailwind classes or design tokens.

## Conventions
- Keep the SPA in one `index.html`; scripts stay in `src/frontend/js/`.
- Use `placehold.co` placeholders only (no photos/faces); these images still require network access.
- Mobile-first: edge-to-edge, `100dvh`, fixed full-width bottom nav, `overflow-x-hidden`.
- Screens with fixed customer/vendor navigation keep 88px of bottom clearance so their content can scroll above the bar.
- The app is capped at a 480px shell on large screens; root views use Alpine enter transitions.
- Scrollbars are hidden for the mobile-first layout; horizontally swipeable rows softly fade at the edges when more content is available.
- Small section headings use a compact, bold style consistently across screens.
- Respect `prefers-reduced-motion` and provide safe-area spacing for fixed navigation.
- Use Lucide `<i data-lucide="icon-name">` elements; call `refreshIcons()` after dynamically rendered icon changes.
- Update this README when adding screens, store state, routes, or build dependencies.
