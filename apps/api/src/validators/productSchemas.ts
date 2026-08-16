import { z } from 'zod';

export const createProductSchema = z.object({
  sku: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).optional().default(''),
  priceCents: z.number().int().positive(),
  stockQuantity: z.number().int().min(0),
  category: z.string().trim().min(1).max(120),
  active: z.boolean().optional().default(true)
});

export const updateProductSchema = createProductSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one product field is required' }
);

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
