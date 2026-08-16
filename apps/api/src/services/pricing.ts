export interface OrderLineInput {
  unitPriceCents: number;
  quantity: number;
}

export interface OrderTotals {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  discountRateBps: number;
}

export function calculateDiscountRate(subtotalCents: number) {
  if (subtotalCents >= 100_000) return 1500;
  if (subtotalCents >= 50_000) return 1000;
  if (subtotalCents >= 10_000) return 500;
  return 0;
}

export function calculateDiscount(subtotalCents: number) {
  const rateBps = calculateDiscountRate(subtotalCents);
  return Math.round((subtotalCents * rateBps) / 10_000);
}

export function calculateTax(taxableAmountCents: number) {
  return Math.round(taxableAmountCents * 0.08);
}

export function calculateOrderTotals(lines: OrderLineInput[]): OrderTotals {
  const subtotalCents = lines.reduce(
    (sum, line) => sum + line.unitPriceCents * line.quantity,
    0
  );
  const discountRateBps = calculateDiscountRate(subtotalCents);
  const discountCents = calculateDiscount(subtotalCents);
  const taxableAmountCents = subtotalCents - discountCents;
  const taxCents = calculateTax(taxableAmountCents);
  const totalCents = taxableAmountCents + taxCents;

  return { subtotalCents, discountCents, taxCents, totalCents, discountRateBps };
}
