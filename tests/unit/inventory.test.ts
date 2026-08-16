import { describe, expect, it } from 'vitest';
import { AppError } from '../../apps/api/src/utils/AppError';
import { aggregateOrderItems, validateStock } from '../../apps/api/src/services/inventory';

const products = [
  { id: 'a', name: 'Scanner', active: true, stockQuantity: 10 },
  { id: 'b', name: 'Labels', active: true, stockQuantity: 2 },
  { id: 'c', name: 'Retired Printer', active: false, stockQuantity: 5 }
];

describe('inventory service', () => {
  it('aggregates duplicate products consistently', () => {
    const result = aggregateOrderItems([
      { productId: 'a', quantity: 2 },
      { productId: 'a', quantity: 3 },
      { productId: 'b', quantity: 1 }
    ]);

    expect(result.orderedIds).toEqual(['a', 'b']);
    expect(result.quantities.get('a')).toBe(5);
    expect(result.quantities.get('b')).toBe(1);
  });

  it('accepts sufficient and exact stock', () => {
    expect(validateStock([{ productId: 'a', quantity: 10 }], products)).toBe(true);
  });

  it('rejects insufficient stock', () => {
    expect(() => validateStock([{ productId: 'b', quantity: 5 }], products)).toThrow(AppError);

    try {
      validateStock([{ productId: 'b', quantity: 5 }], products);
    } catch (error) {
      expect(error).toMatchObject({ statusCode: 409, code: 'INSUFFICIENT_STOCK' });
    }
  });

  it('rejects inactive and missing products', () => {
    expect(() => validateStock([{ productId: 'c', quantity: 1 }], products)).toThrow(AppError);
    expect(() => validateStock([{ productId: 'missing', quantity: 1 }], products)).toThrow(AppError);
  });
});
