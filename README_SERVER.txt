Block Network Express Server (TypeScript)
---------------------------------------
This lightweight server persists shop and server info to data/db.json.

Quick start (development):
  1. Install dependencies:
     npm install

  2. Start in development (auto-reload):
     npm run dev
     - Requires ts-node-dev (included in devDependencies).

  3. Build for production:
     npm run build
     npm start

Environment:
  - PORT (default 3000)
  - OWNER_PASS (default: roundowner10@) - keep this secret in production.

API (no auth for read endpoints):
  GET  /api/shop           -> list of shop items
  GET  /api/info           -> { server, payment, receiver }
  POST /api/admin/save     -> save whole payload { server, payment, receiver, items } (requires ownerPass header/body/query)
  POST /api/admin/items    -> add item (requires ownerPass)
  PUT  /api/admin/items/:id-> update item (requires ownerPass)
  DELETE /api/admin/items/:id -> delete item (requires ownerPass)
