import { describe, expect, it } from 'vitest';
import {
  calculateDiscount,
  calculateDiscountRate,
  calculateOrderTotals,
  calculateTax
} from '../../apps/api/src/services/pricing';

describe('pricing service', () => {
  it.each([
    [9_999, 0, 0, 800, 10_799],
    [10_000, 500, 500, 760, 10_260],
    [49_999, 500, 2_500, 3_800, 51_299],
    [50_000, 1000, 5_000, 3_600, 48_600],
    [99_999, 1000, 10_000, 7_200, 97_199],
    [100_000, 1500, 15_000, 6_800, 91_800]
  ])(
    'calculates deterministic totals for subtotal %i',
    (subtotalCents, rateBps, discountCents, taxCents, totalCents) => {
      const totals = calculateOrderTotals([{ unitPriceCents: subtotalCents, quantity: 1 }]);

      expect(calculateDiscountRate(subtotalCents)).toBe(rateBps);
      expect(totals.discountRateBps).toBe(rateBps);
      expect(totals.subtotalCents).toBe(subtotalCents);
      expect(totals.discountCents).toBe(discountCents);
      expect(totals.taxCents).toBe(taxCents);
      expect(totals.totalCents).toBe(totalCents);
    }
  );

  it('calculates discount and tax independently', () => {
    expect(calculateDiscount(50_000)).toBe(5_000);
    expect(calculateTax(45_000)).toBe(3_600);
  });
});
