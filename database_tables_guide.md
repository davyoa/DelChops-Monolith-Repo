# Food Ordering Database — MVP Developer Guide

**Schema Version:** 1.0 (MVP)  
**Database:** `food_ordering` (MySQL 8.0+, InnoDB)  
**Character Set:** `utf8mb4_unicode_ci`

---

## Tables Overview (7 Tables)

| Table | Purpose | Rows (est.) |
|-------|---------|-------------|
| `users` | All people: customers, vendors, admins | 10K–1M |
| `user_sessions` | Active login sessions (token hashes) | ~active users |
| `password_reset_tokens` | Forgot-password flow (single-use) | ~daily resets |
| `vendors` | Restaurants/sellers | 100–10K |
| `food_items` | Menu items per vendor | 1K–100K |
| `orders` | Customer orders | 10K–1M |
| `order_items` | Line items per order (price snapshots) | 3× orders |
| `payments` | Payment per order | ~orders |
| `notifications` | Outbound email/SMS/push | 5× orders |

---

## Entity Relationships

```
users 1──1 vendors (owner)
users 1──∞ orders (customer)
vendors 1──∞ food_items
vendors 1──∞ orders
orders 1──∞ order_items
orders 1──1 payments
users 1──∞ notifications
users 1──∞ user_sessions
users 1──∞ password_reset_tokens
```

---

## Quick Reference — Columns You'll Use

### `users`
```sql
user_id (PK), email (UNIQUE), password_hash, first_name, last_name, phone
role ENUM('customer','vendor','admin')
is_active, email_verified_at, last_login_at, created_at
```

### `vendors`
```sql
vendor_id (PK), user_id (UNIQUE FK → users), name, address, phone
is_active, created_at
```

### `food_items`
```sql
item_id (PK), vendor_id (FK), name, price, description, image_url
is_available, created_at
```

### `orders`
```sql
order_id (PK), order_code (UNIQUE), user_id (FK), vendor_id (FK)
status ENUM('pending','confirmed','preparing','out_for_delivery','delivered','cancelled')
total_amount, delivery_address, created_at, updated_at
```

### `order_items`
```sql
order_item_id (PK), order_id (FK), item_id (FK)
name (snapshot), price (snapshot), quantity
```

### `payments`
```sql
payment_id (PK), order_id (UNIQUE FK), status ENUM('pending','successful','failed','refunded')
provider VARCHAR(50), amount, transaction_ref, created_at, completed_at
```

### `notifications`
```sql
notification_id (PK), user_id (FK), type VARCHAR(50), channel ENUM('email','sms','push')
subject, body, status ENUM('pending','sent','failed')
provider_msg_id, error_message, sent_at, created_at
```

### `user_sessions`
```sql
session_id (PK), user_id (FK), token_hash BINARY(32) (SHA-256 of token)
expires_at, revoked_at, created_at
```

### `password_reset_tokens`
```sql
token_id (PK), user_id (FK), token_hash BINARY(32)
expires_at, used_at, created_at
```

---

## Security Notes (Important)

| Table | What's Protected |
|-------|------------------|
| `users` | `password_hash` only (Argon2id/bcrypt), never plaintext |
| `user_sessions` | Stores `SHA-256(token)`, not raw token; check `expires_at` AND `revoked_at IS NULL` |
| `password_reset_tokens` | Stores `SHA-256(token)`, single-use via `used_at`, expires |
| `notifications` | No secrets in `body`/`subject`; `provider_msg_id` for debugging only |

**Backend rules:**
- Always hash tokens with SHA-256 before storing/querying
- Delete expired sessions/resets periodically (cron)
- Never log `password_hash`, `token_hash`, or payment secrets

---

## Common Queries (Copy-Paste Ready)

### Get customer's order history
```sql
SELECT o.order_id, o.order_code, o.status, o.total_amount, o.created_at,
       v.name AS vendor_name
FROM orders o
JOIN vendors v ON o.vendor_id = v.vendor_id
WHERE o.user_id = ?
ORDER BY o.created_at DESC LIMIT 20;
```

### Vendor: today's orders
```sql
SELECT o.order_code, o.status, o.total_amount, o.created_at,
       CONCAT(u.first_name, ' ', u.last_name) AS customer_name
FROM orders o
JOIN users u ON o.user_id = u.user_id
WHERE o.vendor_id = ? AND DATE(o.created_at) = CURDATE()
ORDER BY o.created_at DESC;
```

### Menu for vendor (available only)
```sql
SELECT item_id, name, price, description, image_url
FROM food_items
WHERE vendor_id = ? AND is_available = TRUE
ORDER BY name;
```

### Order with items (receipt)
```sql
SELECT o.*, oi.name, oi.price, oi.quantity, (oi.price * oi.quantity) AS line_total
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
WHERE o.order_id = ?;
```

### Pending notifications to send
```sql
SELECT * FROM notifications
WHERE status = 'pending'
ORDER BY created_at LIMIT 100;
```

---

## Status Flows

### Order Status
```
pending → confirmed → preparing → out_for_delivery → delivered
              ↘ cancelled                    ↘ cancelled
```

### Payment Status
```
pending → successful
      ↘ failed
successful → refunded
```

### Notification Status
```
pending → sent
      ↘ failed
```

---

## Indexes (Already Defined)

| Table | Index | Use Case |
|-------|-------|----------|
| `orders` | `idx_orders_user` | Customer order history |
| `orders` | `idx_orders_vendor` | Vendor dashboard |
| `orders` | `idx_orders_status` | Filter by status |
| `food_items` | `idx_items_vendor` | Vendor menu |
| `order_items` | `idx_order_items_order` | Order receipt |
| `notifications` | `idx_notifications_user_status` | User notification center |
| `notifications` | `idx_notifications_pending` | Worker queue |
| `user_sessions` | `idx_sessions_user_expires` | Session validation |
| `password_reset_tokens` | `idx_reset_tokens_user_expires` | Token validation |

---

## To Create Fresh Database

```bash
mysql -u root -p < database.sql
```

---

## Notification Types (for `notifications.type`)

| Type | Trigger | Channel |
|------|---------|---------|
| `order_confirmed` | Order confirmed by vendor | email, sms |
| `order_preparing` | Vendor starts cooking | push |
| `order_out_for_delivery` | Courier picks up | email, sms, push |
| `order_delivered` | Marked delivered | email, push |
| `order_cancelled` | Cancelled by user/vendor | email, sms |
| `payment_successful` | Payment completed | email |
| `payment_failed` | Payment failed | email, sms |
| `vendor_new_order` | New order placed | email, push |

---

## What's NOT in MVP (Add Later)

- Delivery partners / courier assignment
- Food categories
- Refunds table (track in `payments`)
- Audit logs / login attempts
- Soft deletes (`deleted_at`)
- Optimistic locking (`version`)
- Idempotency keys
- Multi-role per user (single `role` ENUM only)

---

*Keep this guide in sync with `database.sql`*