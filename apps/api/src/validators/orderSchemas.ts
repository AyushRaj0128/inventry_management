import { z } from 'zod';
import { objectIdSchema } from './commonSchemas';

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(1).max(160),
  customerEmail: z.string().trim().email().max(254),
  items: z
    .array(
      z.object({
        productId: objectIdSchema,
        quantity: z.number().int().positive()
      })
    )
    .min(1)
    .max(50)
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
