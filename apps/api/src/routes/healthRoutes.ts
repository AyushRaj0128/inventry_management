import { Router } from 'express';
import mongoose from 'mongoose';
import { sendSuccess } from '../utils/responses';

export const healthRoutes = Router();

healthRoutes.get('/', (_req, res) => {
  sendSuccess(res, {
    status: 'ok',
    mongoState: mongoose.connection.readyState
  });
});
