import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { healthRoutes } from './routes/healthRoutes';
import { orderRoutes } from './routes/orderRoutes';
import { productRoutes } from './routes/productRoutes';
import { testRoutes } from './routes/testRoutes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: false
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: env.NODE_ENV === 'test' ? 10_000 : 300,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.use('/api/health', healthRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);

  if (env.NODE_ENV === 'test') {
    app.use('/api/test', testRoutes);
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
