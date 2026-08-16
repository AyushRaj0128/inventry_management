import { Types } from 'mongoose';
import { describe, expect, it } from 'vitest';
import { validateOrder } from '../../apps/api/src/services/orderValidation';

const productId = new Types.ObjectId().toString();

describe('order validation', () => {
  it('accepts a valid order request', () => {
    const result = validateOrder({
      customerName: 'Tactive Buyer',
      customerEmail: 'buyer@example.com',
      items: [{ productId, quantity: 2 }]
    });

    expect(result.valid).toBe(true);
  });

  it.each([
    ['empty customer name', { customerName: '', customerEmail: 'buyer@example.com', items: [{ productId, quantity: 1 }] }],
    ['invalid email', { customerName: 'Buyer', customerEmail: 'bad-email', items: [{ productId, quantity: 1 }] }],
    ['empty order', { customerName: 'Buyer', customerEmail: 'buyer@example.com', items: [] }],
    ['quantity zero', { customerName: 'Buyer', customerEmail: 'buyer@example.com', items: [{ productId, quantity: 0 }] }],
    ['negative quantity', { customerName: 'Buyer', customerEmail: 'buyer@example.com', items: [{ productId, quantity: -1 }] }],
    ['decimal quantity', { customerName: 'Buyer', customerEmail: 'buyer@example.com', items: [{ productId, quantity: 1.5 }] }],
    ['invalid product id', { customerName: 'Buyer', customerEmail: 'buyer@example.com', items: [{ productId: 'bad', quantity: 1 }] }],
    ['missing fields', {}]
  ])('rejects %s', (_name, payload) => {
    expect(validateOrder(payload).valid).toBe(false);
  });
});
