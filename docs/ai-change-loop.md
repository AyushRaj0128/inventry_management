# AI Change Loop

## Feature Request

Add a low-stock warning system. When an order causes any product's remaining inventory to fall below 5 units, the order should still succeed, but the API should return a warning and the frontend should display the affected products as low stock. Existing tests must continue to pass and new tests must cover this behavior.

## Initial Prompt

The assessment brief requested a complete StockFlow application and identified low-stock reservation warning as the AI change-loop feature.

## Repository Inspection

The workspace was initially empty. The implementation created the monorepo structure, API, frontend, tests, Docker Compose configuration, and docs.

## Files Changed For The Feature

- `apps/api/src/services/orderService.ts`
- `apps/web/src/pages/NewOrder.tsx`
- `apps/web/src/pages/Dashboard.tsx`
- `tests/e2e/order-flow.spec.ts`

## Implementation

- API calculates remaining stock inside the transaction.
- If remaining stock is below 5 after a successful inventory update, the response includes `LOW_STOCK` warnings.
- The order still commits.
- The order form displays the warning after success.
- Dashboard lists active low-stock products.

## Tests Executed

Commands actually run included:

```bash
npm run lint
npm run build
npm run test:unit
npm run test:e2e
npm run test
npm audit
```

Final observed regression:

```text
Unit tests: 20 passed
E2E tests: 9 passed
Total: 29 passed
```

## Initial Result

The first broad E2E runs exposed real environment and test issues:

- Playwright Chromium was missing.
- Playwright initially ran multiple workers against one shared database, causing state races.
- A label collision made `getByLabel('Product')` also match the remove-row button.
- The empty-order UI needed a visible state after removing the only product row.

## Failures

Observed failures were from command output, not fabricated:

- Missing Playwright browser executable.
- Transaction rollback test initially received `404` during parallel database reset race.
- UI tests failed strict-mode locator resolution for `Product`.
- Empty-order validation assertion could not find the expected text.

## Root Cause

- Browser dependencies had not been installed yet.
- Shared test database required serial E2E execution.
- The remove button accessible label included the word `product`, colliding with the product select label.
- Removing the only row did not show an explicit empty state.

## Fixes

- Installed Chromium with `npx playwright install chromium`.
- Set Playwright workers to `1`.
- Renamed the remove-row button accessible label.
- Added an empty product-row state.
- Replaced Playwright `webServer` supervision with `scripts/test-e2e.mjs` because Playwright's Windows server startup timed out in this environment while the same launcher worked directly.

## New Tests

- E2E happy path verifies order creation, order history, inventory decrease, and total.
- E2E low-stock test verifies warning response is displayed and dashboard updates.
- E2E transaction rollback test verifies no order exists and inventory stays unchanged after a failed multi-item order.
- API invalid input tests cover malformed, invalid, inactive, non-existent, and oversized order requests.

## Final Result

The feature works and final regression passed:

```text
npm run test
Unit tests: 20 passed
E2E tests: 9 passed
Total: 29 passed
```

## Number Of Attempts

Three meaningful implementation/test attempts:

1. Initial build and unit pass.
2. E2E debugging for browser, database race, and UI assertions.
3. Final dependency/security cleanup and full regression.

## Manual Intervention

No manual user code changes were required. Docker was unavailable in the verification environment, so a local MongoDB replica set on port `27018` was used for actual test execution.

## Diagram

```mermaid
flowchart TD
  Request[Feature Request]
  Agent[AI Agent]
  Inspect[Inspect Repository]
  Implement[Implement]
  RunTests[Run Tests]
  Decision{Failures?}
  Diagnose[Diagnose]
  Fix[Fix]
  Verify[Verify]
  Complete[Complete]
  Regression[Regression Tests]

  Request --> Agent
  Agent --> Inspect
  Inspect --> Implement
  Implement --> RunTests
  RunTests --> Decision
  Decision -->|Yes| Diagnose
  Diagnose --> Fix
  Fix --> Regression
  Regression --> RunTests
  Decision -->|No| Verify
  Verify --> Complete
```
