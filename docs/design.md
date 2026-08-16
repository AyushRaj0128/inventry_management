# Design

## Collections

StockFlow uses these MongoDB collections:

- `users`
- `products`
- `orders`

The `users` collection is minimal seed data for the required collection list. Authentication is out of scope.

## Product Document

```text
sku
name
description
priceCents
stockQuantity
category
active
createdAt
updatedAt
```

Indexes:

- unique `sku`
- `category`
- `active`

Money is stored in integer cents with `priceCents`.

## Order Document

```text
orderNumber
customerName
customerEmail
status
items
subtotalCents
discountCents
taxCents
totalCents
createdAt
updatedAt
```

Each order item stores a snapshot:

```text
productId
sku
productName
quantity
unitPriceCents
lineTotalCents
```

This preserves historical accuracy if a product is renamed or repriced later.

## Pricing

Pricing lives in `apps/api/src/services/pricing.ts`.

Discount tiers:

- below `$100.00`: 0%
- `$100.00` to `$499.99`: 5%
- `$500.00` to `$999.99`: 10%
- `$1000.00` and above: 15%

Tax is 8% after discount.

Formula:

```text
discount = subtotal * discountRate
taxableAmount = subtotal - discount
tax = taxableAmount * 8%
total = taxableAmount + tax
```

Rounding uses `Math.round` on integer-cent calculations.

## Order Creation

`POST /api/orders` validates:

- customer name
- customer email
- at least one item
- valid product IDs
- positive integer quantities
- product existence
- active products
- sufficient stock

Duplicate products in one request are aggregated consistently before validation and inventory updates.

## Transaction Boundary

The transaction is in `apps/api/src/services/orderService.ts`.

Inside one MongoDB transaction:

1. Read products.
2. Validate product existence, active status, and stock.
3. Create the confirmed order.
4. Decrease inventory with guarded `$inc` updates.
5. Build low-stock warnings from remaining stock.
6. Commit.

If any step fails, the transaction aborts and no partial writes remain.

## Low-Stock Warning

If a committed order leaves a product below 5 units, the API returns:

```json
{
  "order": {},
  "warnings": [
    {
      "type": "LOW_STOCK",
      "productId": "...",
      "sku": "...",
      "productName": "...",
      "remainingStock": 3,
      "message": "Product X is low on stock."
    }
  ]
}
```

Warnings do not fail the order.

## Error Handling

Central error handling returns stable business codes such as:

- `VALIDATION_ERROR`
- `PRODUCT_NOT_FOUND`
- `INACTIVE_PRODUCT`
- `INSUFFICIENT_STOCK`
- `DUPLICATE_SKU`
- `ORDER_NOT_FOUND`
- `DATABASE_ERROR`

Stack traces and database internals are not exposed.
