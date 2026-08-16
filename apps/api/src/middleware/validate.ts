import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';
import { objectIdSchema } from '../validators/commonSchemas';

function zodDetails(error: unknown) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'issues' in error &&
    Array.isArray((error as { issues: unknown[] }).issues)
  ) {
    return (error as { issues: unknown[] }).issues;
  }

  return undefined;
}

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new AppError(400, 'VALIDATION_ERROR', 'Request body validation failed', zodDetails(parsed.error))
      );
      return;
    }

    req.body = parsed.data;
    next();
  };
}

export function validateObjectIdParam(paramName = 'id') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = objectIdSchema.safeParse(req.params[paramName]);
    if (!parsed.success) {
      next(new AppError(400, 'VALIDATION_ERROR', `Invalid ${paramName}`));
      return;
    }

    next();
  };
}
