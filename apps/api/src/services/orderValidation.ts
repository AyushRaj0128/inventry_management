import { createOrderSchema, type CreateOrderInput } from '../validators/orderSchemas';

export function validateOrder(input: unknown): { valid: true; data: CreateOrderInput } | { valid: false } {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { valid: false };
  }

  return { valid: true, data: parsed.data };
}
