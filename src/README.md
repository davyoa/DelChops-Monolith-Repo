# Delta Chops — Backend

Node.js/Express/MySQL API for the campus food-ordering & queue management system.

## Stack
- Node.js >= 18, Express 4, MySQL (mysql2), Zod, Pino, Helmet, CORS
- Rate limiting, bcryptjs, dotenv

## Structure (planned)
```
src/
  server.js        # entry (currently serves frontend statically)
  config/          # (empty) DB + env config
  middleware/      # (empty) auth, error, logging
  modules/         # (empty) customer, vendor, shared
  routes/          # (empty) route definitions
  frontend/        # static SPA
```

## Scripts
```bash
npm run dev   # nodemon src/server.js
npm start     # node src/server.js
```

## Environment
See `.env.example`: `PORT`, DB config, Paystack keys, `SESSION_TTL_HOURS`.

## Status
Backend modules are scaffolding (empty dirs). API endpoints not yet implemented. Frontend uses mock data.

## Conventions
- Update this README when adding modules, routes, or env vars.
- Keep secrets in `.env` (gitignored); never commit them.
