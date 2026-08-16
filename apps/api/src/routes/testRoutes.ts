import { Router } from 'express';
import { clearDatabase, seedDatabase } from '../seeds/seedData';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/responses';

export const testRoutes = Router();

testRoutes.post(
  '/reset',
  asyncHandler(async (req, res) => {
    if (process.env.NODE_ENV !== 'test') {
      throw new AppError(404, 'NOT_FOUND', 'Route not found');
    }

    if (req.body?.seed === false) {
      await clearDatabase();
      sendSuccess(res, { products: [], orders: [] });
      return;
    }

    const result = await seedDatabase({ createSampleOrders: true });
    sendSuccess(res, result);
  })
);
