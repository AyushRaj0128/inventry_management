import { Types } from 'mongoose';
import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .refine((value) => Types.ObjectId.isValid(value), 'Invalid MongoDB object id');

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50)
});

export type PaginationInput = z.infer<typeof paginationSchema>;
