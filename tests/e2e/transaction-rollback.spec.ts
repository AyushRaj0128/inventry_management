import { expect, test } from '@playwright/test';
import mongoose from 'mongoose';
import { Order } from '../../apps/api/src/models/Order';
import { Product } from '../../apps/api/src/models/Product';
import { API_URL, createProduct, resetData } from './helpers';

const mongoUri =
  process.env.MONGODB_URI ?? 'mongodb://localhost:27017/stockflow_e2e?replicaSet=rs0';

test.beforeAll(async () => {
  await mongoose.connect(mongoUri);
});

test.afterAll(async () => {
  await mongoose.disconnect();
});

test.beforeEach(async ({ request }) => {
  await resetData(request, false);
});

test('rolls back all inventory and order writes when one item lacks stock', async ({ request }) => {
  const productA = await createProduct(request, {
    sku: 'ROLL-A',
    name: 'Rollback Product A',
    stockQuantity: 10
  });
  const productB = await createProduct(request, {
    sku: 'ROLL-B',
    name: 'Rollback Product B',
    stockQuantity: 2
  });

  const response = await request.post(`${API_URL}/orders`, {
    data: {
      customerName: 'Rollback Buyer',
      customerEmail: 'rollback@example.com',
      items: [
        { productId: productA._id, quantity: 2 },
        { productId: productB._id, quantity: 5 }
      ]
    }
  });

  expect(response.status()).toBe(409);
  expect((await response.json()).error.code).toBe('INSUFFICIENT_STOCK');

  const storedA = await Product.findById(productA._id).lean();
  const storedB = await Product.findById(productB._id).lean();
  const orders = await Order.find({ customerEmail: 'rollback@example.com' }).lean();

  expect(storedA?.stockQuantity).toBe(10);
  expect(storedB?.stockQuantity).toBe(2);
  expect(orders).toHaveLength(0);
});
