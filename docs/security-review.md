# Security Review

Review date: 2026-08-14.

## Environment Variables

- `.env.example` is committed.
- `.env` and `.env.*` are ignored except `.env.example`.
- No real secrets are stored in the repository.

## Input Validation

- Zod validates API request bodies.
- Object IDs are validated before controller logic.
- Pagination is coerced and bounded.
- Order quantities must be positive integers.
- Product price and stock use integer validation.

## Trust Boundaries

- Frontend pricing previews are not trusted.
- Backend calculates subtotal, discount, tax, and total.
- Backend validates inventory and product active status.

## MongoDB Injection

- API inputs are parsed into typed Zod objects before use.
- Product IDs are validated as MongoDB ObjectIds.
- Business queries do not pass arbitrary user-provided filter objects to MongoDB.

## HTTP Security

- Helmet is enabled.
- CORS is restricted to `CLIENT_URL`.
- `express-rate-limit` is enabled.
- JSON body size is limited to `1mb`.

## Error Responses

- Central error handling returns stable error codes.
- Stack traces, connection strings, and internal details are not exposed.

## Authorization Assumption

Authentication and authorization are out of scope for this assessment. In production, product and order mutation endpoints should require authenticated users and role-based authorization.

## Dependency Audit

Command executed:

```bash
npm audit
```

Observed result:

```text
found 0 vulnerabilities
```
