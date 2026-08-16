import { Order } from '../models/Order';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/responses';
import { paginationSchema } from '../validators/commonSchemas';
import { createOrder as createOrderService } from '../services/orderService';

export const listOrders = asyncHandler(async (req, res) => {
  const { page, limit } = paginationSchema.parse(req.query);
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Order.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments()
  ]);

  sendSuccess(res, { items, page, limit, total });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Order was not found');
  }

  sendSuccess(res, order);
});

export const createOrder = asyncHandler(async (req, res) => {
  const result = await createOrderService(req.body);
  sendSuccess(res, result, 201);
});
