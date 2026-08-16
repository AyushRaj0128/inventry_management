import type { Product } from './types';

export function previewTotals(items: Array<{ productId: string; quantity: number }>, products: Product[]) {
  const productMap = new Map(products.map((product) => [product._id, product]));
  const subtotalCents = items.reduce((sum, item) => {
    const product = productMap.get(item.productId);
    const quantity = Number.isFinite(item.quantity) ? item.quantity : 0;
    return product ? sum + product.priceCents * quantity : sum;
  }, 0);
  const discountRate = subtotalCents >= 100000 ? 0.15 : subtotalCents >= 50000 ? 0.1 : subtotalCents >= 10000 ? 0.05 : 0;
  const discountCents = Math.round(subtotalCents * discountRate);
  const taxableCents = subtotalCents - discountCents;
  const taxCents = Math.round(taxableCents * 0.08);

  return {
    subtotalCents,
    discountCents,
    taxCents,
    totalCents: taxableCents + taxCents
  };
}
