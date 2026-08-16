# Architecture

StockFlow is a small monorepo with a React frontend, an Express API, and MongoDB as the only database.

```mermaid
flowchart TD
  User[Business User]
  Web[React Vite App]
  API[Express API]
  Validation[Zod Validation]
  Services[Pricing and Inventory Services]
  Models[Mongoose Models]
  Mongo[(MongoDB Replica Set)]

  User --> Web
  Web --> API
  API --> Validation
  Validation --> Services
  Services --> Models
  Models --> Mongo
```

## Frontend

The frontend lives in `apps/web` and uses React, Vite, TypeScript, React Router, Tailwind CSS, Axios, React Hook Form, and Zod.

Pages:

- `/dashboard`
- `/products`
- `/orders`
- `/orders/new`
- `/orders/:id`

The frontend shows calculated previews for user convenience, but the backend is authoritative for all pricing and inventory changes.

## Backend

The backend lives in `apps/api` and uses Express, TypeScript, Mongoose, and Zod.

Main layers:

- routes map URLs to controllers
- validators enforce request boundaries
- controllers handle HTTP response shape
- services contain pricing, stock validation, and transaction logic
- models define Mongoose schemas and indexes
- middleware handles security, validation, and errors

## MongoDB

MongoDB runs as a replica set because transactions require it. Local Docker Compose starts MongoDB with `--replSet rs0` and initializes the replica set in the healthcheck.

## Order Data Flow

```mermaid
sequenceDiagram
  participant User
  participant Frontend
  participant API
  participant Validation
  participant Tx as MongoDB Transaction
  participant Products
  participant Orders

  User->>Frontend: Submit order
  Frontend->>API: POST /api/orders
  API->>Validation: Validate body and IDs
  Validation->>Tx: Start session and transaction
  Tx->>Products: Read products
  Tx->>Products: Validate active status and stock
  Tx->>Orders: Create order with item snapshots
  Tx->>Products: Decrease inventory
  Tx->>Tx: Commit
  API->>Frontend: Order plus low-stock warnings
  Frontend->>User: Show confirmation
```

## Transaction Failure Flow

```mermaid
sequenceDiagram
  participant API
  participant Tx as MongoDB Transaction
  participant Products
  participant Orders

  API->>Tx: Start transaction
  Tx->>Products: Validate product A stock
  Tx->>Products: Validate product B stock
  Products-->>Tx: Product B insufficient
  Tx->>Tx: Abort transaction
  Tx-->>Orders: No order remains
  Tx-->>Products: No inventory changes remain
  API-->>API: Return 409 INSUFFICIENT_STOCK
```

## Testing

- Vitest covers pure pricing, stock validation, and order validation.
- Playwright covers UI order creation, validation, low-stock warnings, API invalid inputs, and transaction rollback with direct database verification.

## Security

The API uses Helmet, CORS, express-rate-limit, Zod validation, centralized error handling, and environment variables. No secrets are committed.
