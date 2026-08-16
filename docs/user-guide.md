# User Guide

StockFlow helps a business team see inventory, create customer orders, and avoid accidental overselling.

## Dashboard

Open `/dashboard` to see:

- total products
- total orders
- low-stock products
- total sales

The low-stock table shows active products with fewer than 5 units remaining.

## Products

Open `/products` to view:

- SKU
- product name
- category
- price
- current stock
- active or inactive status

Inactive products cannot be ordered.

## Orders

Open `/orders` to see order history. Select an order number to view details, including the product snapshots saved at the time of purchase.

## Create An Order

Open `/orders/new`.

1. Enter the customer name.
2. Enter the customer email.
3. Select one or more products.
4. Enter quantities.
5. Review the order summary.
6. Select `Create Order`.

If the order succeeds, StockFlow confirms the order and reduces inventory.

If any product does not have enough stock, the order fails and inventory is not changed.

If a successful order leaves a product below 5 units, StockFlow shows a low-stock warning.
