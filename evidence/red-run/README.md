# Deliberate Red Run Evidence

## Bug Introduced

The `$500.00` discount threshold was deliberately changed from 10% to 5% in:

```text
apps/api/src/services/pricing.ts
```

The temporary bug changed:

```text
if subtotal >= 50000 cents, return 1000 basis points
```

to:

```text
if subtotal >= 50000 cents, return 500 basis points
```

## Why It Was Introduced

The assessment requires a genuine failing test run after a controlled bug is introduced.

## Test That Caught It

Command:

```bash
npm run test:unit
```

Failing test file:

```text
tests/unit/pricing.test.ts
```

## Actual Failure

See:

```text
evidence/red-run/red-run-output.txt
```

Observed failures:

```text
pricing service > calculates deterministic totals for subtotal 50000
pricing service > calculates deterministic totals for subtotal 99999
pricing service > calculates discount and tax independently
```

The key assertion was:

```text
expected 500 to be 1000
```

## Fix Applied

The `$500.00` tier was restored to 10%:

```text
if (subtotalCents >= 50_000) return 1000;
```

## Final Result

See:

```text
evidence/red-run/final-green-output.txt
```

Final observed regression:

```text
Unit tests: 20 passed
E2E tests: 9 passed
Total: 29 passed
```
