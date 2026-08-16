# StockFlow

StockFlow is a smart inventory and order management system built for the Tactive AI-Powered QA Automation, Documentation and Software Engineering Assessment.

It focuses on one business workflow: creating customer orders while validating inventory, calculating totals, reducing stock atomically, and warning when products become low stock.

## Features

- Product catalog and inventory table
- Order creation with customer details, multiple products, quantities, validation messages, loading and success states
- Backend-owned pricing with integer cents, discounts, tax, and deterministic rounding
- MongoDB transaction for order creation and inventory reduction
- Order history and order detail pages with item snapshots
- Low-stock warnings when successful orders leave stock below 5 units
- Unit tests for pricing, order validation, and stock validation
- Playwright E2E tests for UI flow, API validation, low-stock warnings, and transaction rollback
- Deliberate red-run evidence under `evidence/red-run`

## Architecture

```mermaid
flowchart TD
  React[React Vite TypeScript]
  API[Express API]
  Logic[Business Logic]
  Mongoose[Mongoose Models]
  Mongo[(MongoDB Replica Set)]

  React --> API
  API --> Logic
  Logic --> Mongoose
  Mongoose --> Mongo
```

## Tech Stack

- Frontend: React, Vite, TypeScript, React Router, Tailwind CSS, Axios, React Hook Form, Zod
- Backend: Node.js, Express, TypeScript, Mongoose, Zod
- Database: MongoDB with a single-node replica set for local transactions
- Tests: Vitest and Playwright
- Security: Helmet, CORS, express-rate-limit, Zod validation, environment variables
- DevOps: Docker Compose and GitHub Actions

## Prerequisites

- Node.js 20 or newer
- npm
- Docker Desktop for the recommended MongoDB setup
- Playwright browsers installed with `npx playwright install chromium`

## MongoDB Setup

Recommended:

```bash
docker compose up -d
```

The compose file starts MongoDB with `--replSet rs0` and its healthcheck initializes the single-node replica set.

Default application URI:

```text
mongodb://localhost:27017/stockflow?replicaSet=rs0
```

If Docker is unavailable, start a local MongoDB replica set manually and set `MONGODB_URI` to that port. During verification in this workspace, Docker CLI was unavailable, so a local `mongod` replica set was started on port `27018` and commands were run with:

```powershell
$env:MONGODB_URI='mongodb://localhost:27018/stockflow_e2e?replicaSet=rs0'
```

## Environment Variables

Copy `.env.example` to `.env` for local development:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stockflow?replicaSet=rs0
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env`.

## Installation

```bash
npm install
npx playwright install chromium
```

## Running The Application

Start MongoDB first:

```bash
docker compose up -d
```

Seed data:

```bash
npm run db:seed
```

Start API and web:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Database Seeding

```bash
npm run db:seed
npm run db:reset
```

The seed is repeatable and creates 10 products and 5 confirmed orders, including normal stock, low stock, and an inactive product.

## Testing

```bash
npm run lint
npm run build
npm run test
npm run test:unit
npm run test:e2e
npm run test:e2e:headed
```

`npm run test:e2e` starts the API and web app, waits for readiness, runs Playwright, and cleans up the dev server processes.

## Deliberate Red Run

Evidence is stored in:

```text
evidence/red-run/
```

The controlled bug changed the `$500` discount tier from 10% to 5%. The pricing unit tests failed, the implementation was restored, and the full regression suite passed again.

## AI Change Loop

The low-stock warning feature is implemented across API, UI, and tests. The engineering log is in:

```text
docs/ai-change-loop.md
```

## Security

See:

```text
docs/security-review.md
```

Observed audit result after dependency updates:

```text
npm audit: found 0 vulnerabilities
```

## Project Structure

```text
apps/
  api/
    src/config
    src/controllers
    src/middleware
    src/models
    src/routes
    src/seeds
    src/services
    src/validators
  web/
    src/components
    src/lib
    src/pages
packages/shared/
tests/
  unit/
  e2e/
docs/
evidence/red-run/
scripts/
```

## API

```text
GET /api/health
GET /api/products
GET /api/products/:id
POST /api/products
PATCH /api/products/:id
DELETE /api/products/:id
GET /api/orders
GET /api/orders/:id
POST /api/orders
```

Response shape:

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

## Known Limitations

- Authentication is intentionally out of scope for the assessment workflow.
- Product management UI is read-only; product creation/update/delete are available through the API.
- The repository contains a Docker Compose setup, but Docker was not installed in the verification environment.

## Future Improvements

- Add role-based authentication.
- Add product create/edit screens.
- Add CSV import/export for inventory.
- Add optimistic concurrency tests for simultaneous orders.

## AI Tools Used

OpenAI Codex:

- application development
- test generation
- debugging
- dependency audit remediation
- deliberate red-run workflow
- documentation
