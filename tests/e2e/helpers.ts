import type { APIRequestContext } from '@playwright/test';

export const API_URL = 'http://127.0.0.1:5000/api';

export async function resetData(request: APIRequestContext, seed = true) {
  let lastError: unknown;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await request.post(`${API_URL}/test/reset`, { data: { seed } });
      if (response.ok()) {
        return response.json();
      }
      lastError = `${response.status()} ${await response.text()}`;
    } catch (error) {
      lastError = error;
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error(`Could not reset test data: ${String(lastError)}`);
}

export async function createProduct(
  request: APIRequestContext,
  overrides: Partial<{
    sku: string;
    name: string;
    description: string;
    priceCents: number;
    stockQuantity: number;
    category: string;
    active: boolean;
  }> = {}
) {
  const response = await request.post(`${API_URL}/products`, {
    data: {
      sku: `SKU-${Math.random().toString(16).slice(2, 8)}`,
      name: 'Test Product',
      description: 'Created by Playwright',
      priceCents: 1000,
      stockQuantity: 10,
      category: 'Test',
      active: true,
      ...overrides
    }
  });

  if (!response.ok()) {
    throw new Error(`Could not create product: ${response.status()} ${await response.text()}`);
  }

  return (await response.json()).data;
}
