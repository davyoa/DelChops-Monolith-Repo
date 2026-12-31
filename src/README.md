# Delta Chops — Application Source

Node.js/Express/MySQL backend and the customer/vendor frontend for the pickup-only food-ordering MVP.

## Structure

```text
src/
  app.js                         # Reusable Express application
  server.js                      # Local HTTP listener
  config/
    db.js                        # MySQL pool and transaction helpers
  middleware/
    auth.js                      # Session authentication and user mapping
    errors.js                    # HTTP errors and async route wrapper
  modules/
    auth/                        # Account and profile routes, controllers, validation, service
    customer/                    # Shop browsing, favorites, orders, notifications
    vendor/                      # Shop, menu, and vendor order operations
    shared/
      catalog.js                 # Shop/menu mapping and customization persistence
      orders.js                  # Order mapping and customer/vendor order queries
      pickup-code.js             # Pickup-code encryption and verification
      validation.js              # Shared request validation helpers
      menu-pricing.js            # Server-authoritative menu customization pricing
  routes/
    api.js                       # Mounts feature routers and health endpoints
  frontend/                      # Static Alpine.js SPA and generated CSS
scripts/
  db-setup.js                    # Executes database.sql
  db-seed.js                     # Executes database_seed.sql
  run-sql-file.js                # Runs semicolon-separated SQL statements
```

Each feature module separates Express route declarations, request/response controllers, validation schemas, and database-backed services. Shared catalog, order, pricing, and pickup-code helpers live in `modules/shared/`; `routes/api.js` only composes the feature routers and health checks.

## Setup and run

```bash
npm run dev
npm start
npm run db:setup
npm run db:seed
npm test
```

Configure database and pickup-code encryption settings using `.env.example`. Create the MySQL database first, then run `npm run db:setup` to execute `database.sql` and create the tables. Run `npm run db:seed` separately to execute the inserts in `database_seed.sql`.

The seed SQL creates a sample vendor, customizable Ghanaian campus menu, and demo customer/vendor accounts. Demo logins are `demo-vendor@example.test` / `DemoVendor123!` and `demo-customer@example.test` / `DemoCustomer123!`. These are public test credentials: use them only in a local/demo database. Seed statements skip existing matching rows and do not overwrite shop/menu edits.

Neither command runs during `npm start` or `npm run dev`. `db:seed` is blocked when `NODE_ENV=production`. The app generates pickup codes for orders normally; no sample orders or pickup codes are inserted by the seed SQL. See `database_tables_guide.md` for setup and data notes.

Server logs use readable, single-line output in development and structured JSON in production. Set `LOG_LEVEL` to adjust verbosity; each HTTP request gets an `X-Request-Id` that is also included in API error responses. Logs omit query strings, request bodies, credentials, and raw database error messages so logs can be shared for debugging more safely. Handled server errors are logged once with diagnostic details, and 304 cache responses are omitted to reduce polling noise.

`app.js` exports the Express app for provider-neutral serverless adapters. `server.js` starts the local listener. No hosting-provider-specific deployment configuration is required.
