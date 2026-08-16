# AGENTS.md

## Project Overview

StockFlow is a React, Express, TypeScript, MongoDB inventory and order management app. Its core workflow is order creation with inventory validation, backend pricing, MongoDB transactions, and low-stock warnings.

## Architecture

- `apps/web`: React/Vite frontend.
- `apps/api`: Express/Mongoose API.
- `packages/shared`: shared constants and types where useful.
- `tests/unit`: Vitest unit tests.
- `tests/e2e`: Playwright end-to-end and API tests.
- `docs`: assessment documentation.
- `evidence/red-run`: real deliberate failure and final green outputs.

## Technology Stack

- React, Vite, TypeScript, React Router, Tailwind CSS, Axios, React Hook Form, Zod
- Node.js, Express, TypeScript, Mongoose, Zod
- MongoDB replica set
- Vitest, Playwright
- Helmet, CORS, express-rate-limit

## MongoDB Rules

- MongoDB is the only application database.
- Use Mongoose models and validation where appropriate.
- Order creation and inventory updates must happen in a MongoDB transaction.
- Local MongoDB must run as a replica set.
- Use integer cents for money fields.
- Order items must store product snapshots: SKU, product name, unit price.

## Coding Standards

- Inspect before modifying.
- Prefer existing local patterns.
- Keep changes scoped.
- Use Zod at API boundaries.
- Use centralized error handling.
- Do not trust frontend totals.
- Do not introduce Prisma.

## Security Rules

- Do not commit `.env` or secrets.
- Keep Helmet, CORS, and rate limiting enabled.
- Validate IDs, bodies, quantities, and pagination.
- Do not expose stack traces or database internals in API errors.
- Run `npm audit` before declaring completion.

## Testing Rules

- Run relevant tests after significant changes.
- Run full regression before declaring completion.
- Do not fabricate test results, logs, screenshots, or evidence.
- Transaction rollback tests must verify database state, not only HTTP status.

## Commands

```bash
npm install
npm run dev
npm run build
npm run lint
npm run test
npm run test:unit
npm run test:e2e
npm run test:e2e:headed
npm run db:seed
npm run db:reset
```

## Definition Of Done

- API starts and connects to MongoDB.
- Frontend starts and can create orders.
- Inventory decreases only after successful confirmed orders.
- Failed multi-item orders leave no partial inventory change.
- Low-stock warning appears after successful qualifying orders.
- Unit and E2E tests pass.
- Build, lint, and audit pass.
- Docs and evidence are updated.

## AI Rules

- Inspect before modifying.
- Do not overwrite working functionality unnecessarily.
- Run relevant tests after every significant change.
- Run the complete regression suite before declaring completion.
- Never fabricate test results.
- Never claim a command succeeded without running it.
- Do not commit secrets.
- Use transactions for multi-document order/inventory operations.
- Preserve existing API contracts unless the feature requires a change.
