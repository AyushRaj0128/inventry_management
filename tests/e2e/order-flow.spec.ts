import { expect, test } from '@playwright/test';
import { API_URL, resetData } from './helpers';

test.beforeEach(async ({ request }) => {
  await resetData(request, true);
});

test('creates an order, stores history, and decreases inventory', async ({ page, request }) => {
  const seeded = await resetData(request, true);
  const scanner = seeded.data.products.find((product: { sku: string }) => product.sku === 'SCAN-100');
  const initialStock = scanner.stockQuantity;

  await page.goto('/orders/new');
  await page.getByLabel('Customer name').fill('Tactive Buyer');
  await page.getByLabel('Customer email').fill('buyer@tactive.example');
  await page.getByLabel('Product').selectOption(scanner._id);
  await page.getByLabel('Quantity').fill('2');
  await page.getByRole('button', { name: 'Create Order' }).click();

  await expect(page.getByRole('status')).toContainText('Order confirmed');
  await page.getByRole('link', { name: 'View order' }).click();
  await expect(page.getByText('Tactive Buyer')).toBeVisible();
  await expect(page.getByText('$328.30')).toBeVisible();

  const productResponse = await request.get(`${API_URL}/products/${scanner._id}`);
  const productBody = await productResponse.json();
  expect(productBody.data.stockQuantity).toBe(initialStock - 2);

  await page.goto('/orders');
  await expect(page.getByText('Tactive Buyer')).toBeVisible();
});

test('shows low-stock warning after a successful order and updates dashboard', async ({ page, request }) => {
  const seeded = await resetData(request, true);
  const labels = seeded.data.products.find((product: { sku: string }) => product.sku === 'LABEL-200');

  await page.goto('/orders/new');
  await page.getByLabel('Customer name').fill('Low Stock Buyer');
  await page.getByLabel('Customer email').fill('lowstock@example.com');
  await page.getByLabel('Product').selectOption(labels._id);
  await page.getByLabel('Quantity').fill('2');
  await page.getByRole('button', { name: 'Create Order' }).click();

  await expect(page.getByRole('alert')).toContainText('Low-stock warning');
  await expect(page.getByRole('alert')).toContainText('Thermal Label Rolls: 3 remaining');

  await page.goto('/dashboard');
  await expect(page.getByText('Thermal Label Rolls')).toBeVisible();
  await expect(
    page.locator('tr').filter({ hasText: 'Thermal Label Rolls' }).getByRole('cell', { name: '3' })
  ).toBeVisible();
});

test('shows frontend validation for empty customer, invalid email, and empty order', async ({
  page
}) => {
  await page.goto('/orders/new');
  await page.getByRole('button', { name: 'Create Order' }).click();
  await expect(page.getByText('Customer name is required')).toBeVisible();
  await expect(page.getByText('Enter a valid customer email')).toBeVisible();

  await page.getByLabel('Customer name').fill('Validation Buyer');
  await page.getByLabel('Customer email').fill('not-an-email');
  await page.getByLabel('Product').selectOption('');
  await page.getByLabel('Quantity').fill('0');
  await page.getByRole('button', { name: 'Create Order' }).click();
  await expect(page.getByText('Select a product')).toBeVisible();
  await expect(page.getByText('Quantity must be at least 1')).toBeVisible();

  await page.getByLabel('Customer email').fill('valid@example.com');
  await page.getByLabel('Remove row').click();
  await page.getByRole('button', { name: 'Create Order' }).click();
  await expect(page.getByText('Add at least one product')).toBeVisible();
});
