# Delta Chops Database Guide

**Database:** MySQL 8.0+, InnoDB, `utf8mb4`

## Simple database commands

Create the MySQL database first and set its connection values in `.env`. Then:

```bash
npm run db:setup
npm run db:seed
```

`db:setup` executes `database.sql`, which creates the application tables. `db:seed` separately executes the sample inserts in `database_seed.sql`. Neither command runs automatically when the app starts.

The schema uses `CREATE TABLE IF NOT EXISTS`, and seed inserts skip existing matching rows. The seed is intended for local/demo databases; it is blocked when `NODE_ENV=production`. If you need a completely clean local database, recreate it in MySQL and run both commands again.

## Tables

| Table | Purpose |
| --- | --- |
| `users` | Customer accounts; a user can also own one vendor shop |
| `user_sessions` | Hashed, expiring login session tokens |
| `vendors` | Shop details, hours, categories, and open status |
| `menu_items` | Vendor-owned menu items and base prices |
| `menu_customization_groups` | Single, multiple, or quantity-based option groups |
| `menu_customization_options` | Vendor-defined options and their prices |
| `vendor_favorites` | Customer shop favourites |
| `menu_favorites` | Customer menu-item favourites |
| `orders` | Order ownership, pickup location, status, payment status, and totals |
| `order_items` | Immutable item, price, quantity, and customization snapshots |
| `payments` | Demo payment attempts associated with orders |
| `notifications` | Persisted customer updates for order status changes |

## Relationships

```text
users 1──1 vendors
users 1──∞ user_sessions
users 1──∞ orders
vendors 1──∞ menu_items
vendors 1──∞ orders
menu_items 1──∞ menu_customization_groups
menu_customization_groups 1──∞ menu_customization_options
orders 1──∞ order_items
orders 1──∞ payments
orders 1──∞ notifications
```

## Demo data

`database_seed.sql` inserts two ready-to-use accounts, a Ghanaian campus shop, five sample menu items, and customization groups/options for the Jollof and Waakye dishes.

| Workspace | Email | Password |
| --- | --- | --- |
| Vendor | `demo-vendor@example.test` | `DemoVendor123!` |
| Customer | `demo-customer@example.test` | `DemoCustomer123!` |

These are public test credentials. Use them only in a local/demo database. No sample orders are inserted; place an order through the customer workspace to exercise checkout and pickup-code generation.

## Order and payment behavior

- The first release is pickup-only. An order snapshots the shop's pickup location and the selected menu item names, prices, quantities, and customizations.
- The API calculates prices from current menu records and option definitions; it does not trust prices sent by the browser.
- Payment attempts are simulated and stored in `payments`. No card or Mobile Money details are collected, and no real payment provider is connected.
- An order is visible in the vendor queue only after payment succeeds. Retrying a failed payment adds a payment attempt to the same order.
- Order states progress `pending → confirmed → preparing → ready → collected`. The API creates a customer notification for each vendor status transition.
- Production and newly placed test orders use system-generated pickup codes. Codes are stored encrypted for customer display when an order is ready and HMAC-hashed for vendor verification.

## Security and operations

- Passwords are hashed with bcrypt. Demo password hashes are precomputed in the seed SQL; the login passwords above are for testing only.
- Session tokens are random, sent in HttpOnly cookies, and stored in the database only as SHA-256 hashes.
- Use HTTPS in production and configure the database connection/pool according to the chosen hosting provider. The Express app is reusable in serverless deployments; no provider-specific deployment configuration is assumed.
- Set `PICKUP_CODE_ENCRYPTION_KEY` to a securely generated 32-byte key encoded as 64 hexadecimal characters. Keep it stable; changing it makes existing pickup codes unreadable and unverifiable.
- Configure database credentials, session lifetime, pickup-code encryption, and demo-payment behavior through `.env.example`. Demo payments default to disabled in production unless `DEMO_PAYMENTS_ENABLED=true`.
- Do not log passwords, session tokens, pickup codes, encryption keys, or payment secrets.

`GET /api/health` checks that the app is serving requests. `GET /api/health/ready` also checks the database connection.
