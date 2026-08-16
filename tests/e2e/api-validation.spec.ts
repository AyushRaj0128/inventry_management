import { expect, test } from '@playwright/test';
import { Types } from 'mongoose';
import { API_URL, createProduct, resetData } from './helpers';

test.beforeEach(async ({ request }) => {
  await resetData(request, false);
});

test('rejects malformed and missing order requests', async ({ request }) => {
  const response = await request.post(`${API_URL}/orders`, { data: {} });
  expect(response.status()).toBe(400);
  expect((await response.json()).error.code).toBe('VALIDATION_ERROR');
});

for (const [label, quantity] of [
  ['quantity zero', 0],
  ['negative quantity', -1],
  ['decimal quantity', 1.5]
] as const) {
  test(`rejects ${label} at the API boundary`, async ({ request }) => {
    const response = await request.post(`${API_URL}/orders`, {
      data: {
        customerName: 'Boundary Buyer',
        customerEmail: 'boundary@example.com',
        items: [{ productId: new Types.ObjectId().toString(), quantity }]
      }
    });

    expect(response.status()).toBe(400);
  });
}

test('rejects invalid, non-existent, inactive, and oversized product requests', async ({ request }) => {
  const active = await createProduct(request, { sku: 'BIG-001', stockQuantity: 1 });
  const inactive = await createProduct(request, {
    sku: 'OFF-001',
    name: 'Inactive Product',
    active: false,
    stockQuantity: 5
  });

  const malformed = await request.post(`${API_URL}/orders`, {
    data: {
      customerName: 'Bad Product Buyer',
      customerEmail: 'badproduct@example.com',
      items: [{ productId: 'not-a-mongo-id', quantity: 1 }]
    }
  });
  expect(malformed.status()).toBe(400);

  const missing = await request.post(`${API_URL}/orders`, {
    data: {
      customerName: 'Missing Buyer',
      customerEmail: 'missing@example.com',
      items: [{ productId: new Types.ObjectId().toString(), quantity: 1 }]
    }
  });
  expect(missing.status()).toBe(404);
  expect((await missing.json()).error.code).toBe('PRODUCT_NOT_FOUND');

  const inactiveResponse = await request.post(`${API_URL}/orders`, {
    data: {
      customerName: 'Inactive Buyer',
      customerEmail: 'inactive@example.com',
      items: [{ productId: inactive._id, quantity: 1 }]
    }
  });
  expect(inactiveResponse.status()).toBe(409);
  expect((await inactiveResponse.json()).error.code).toBe('INACTIVE_PRODUCT');

  const oversized = await request.post(`${API_URL}/orders`, {
    data: {
      customerName: 'Large Buyer',
      customerEmail: 'large@example.com',
      items: [{ productId: active._id, quantity: 999999 }]
    }
  });
  expect(oversized.status()).toBe(409);
  expect((await oversized.json()).error.code).toBe('INSUFFICIENT_STOCK');
});
