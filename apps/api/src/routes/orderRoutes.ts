import { Router } from 'express';
import { createOrder, getOrder, listOrders } from '../controllers/orderController';
import { validateBody, validateObjectIdParam } from '../middleware/validate';
import { createOrderSchema } from '../validators/orderSchemas';

export const orderRoutes = Router();

orderRoutes.get('/', listOrders);
orderRoutes.post('/', validateBody(createOrderSchema), createOrder);
orderRoutes.get('/:id', validateObjectIdParam(), getOrder);
