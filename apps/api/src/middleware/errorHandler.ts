import type { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError';
import { sendError } from '../utils/responses';

type MongoServerError = Error & { code?: number; keyPattern?: Record<string, unknown> };

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', 'Route not found'));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    sendError(res, error.statusCode, {
      code: error.code,
      message: error.message,
      details: error.details
    });
    return;
  }

  const mongoError = error as MongoServerError;

  if (mongoError.code === 11000) {
    const isSku = Boolean(mongoError.keyPattern?.sku);
    sendError(res, 409, {
      code: isSku ? 'DUPLICATE_SKU' : 'DUPLICATE_KEY',
      message: isSku ? 'A product with this SKU already exists' : 'Duplicate key conflict'
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    sendError(res, 400, {
      code: 'VALIDATION_ERROR',
      message: 'Database validation failed'
    });
    return;
  }

  sendError(res, 500, {
    code: 'DATABASE_ERROR',
    message: 'An unexpected server error occurred'
  });
};
