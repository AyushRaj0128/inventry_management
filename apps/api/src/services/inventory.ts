import { AppError } from '../utils/AppError';

export interface RequestedStockItem {
  productId: string;
  quantity: number;
}

export interface StockProduct {
  id: string;
  name: string;
  active: boolean;
  stockQuantity: number;
}

export function aggregateOrderItems(items: RequestedStockItem[]) {
  const orderedIds: string[] = [];
  const quantities = new Map<string, number>();

  for (const item of items) {
    if (!quantities.has(item.productId)) {
      orderedIds.push(item.productId);
      quantities.set(item.productId, 0);
    }

    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  return { orderedIds, quantities };
}

export function validateStock(items: RequestedStockItem[], products: StockProduct[]) {
  const { orderedIds, quantities } = aggregateOrderItems(items);
  const productMap = new Map(products.map((product) => [product.id, product]));

  for (const productId of orderedIds) {
    const requestedQuantity = quantities.get(productId) ?? 0;
    const product = productMap.get(productId);

    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
    }

    if (!product.active) {
      throw new AppError(409, 'INACTIVE_PRODUCT', `${product.name} is inactive`);
    }

    if (requestedQuantity > product.stockQuantity) {
      throw new AppError(
        409,
        'INSUFFICIENT_STOCK',
        `Insufficient stock for product ${product.name}`
      );
    }
  }

  return true;
}
