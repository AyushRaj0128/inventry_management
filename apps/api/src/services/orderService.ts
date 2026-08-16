import mongoose from 'mongoose';
import { Order } from '../models/Order';
import { Product, type ProductDocument } from '../models/Product';
import { AppError } from '../utils/AppError';
import { type CreateOrderInput } from '../validators/orderSchemas';
import { aggregateOrderItems, validateStock } from './inventory';
import { createOrderNumber } from './orderNumber';
import { calculateOrderTotals } from './pricing';

const LOW_STOCK_THRESHOLD = 5;

export interface LowStockWarning {
  type: 'LOW_STOCK';
  productId: string;
  sku: string;
  productName: string;
  remainingStock: number;
  message: string;
}

function toStockProduct(product: ProductDocument) {
  return {
    id: product._id.toString(),
    name: product.name,
    active: product.active,
    stockQuantity: product.stockQuantity
  };
}

export async function createOrder(input: CreateOrderInput) {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const { orderedIds, quantities } = aggregateOrderItems(input.items);
    const products = await Product.find({ _id: { $in: orderedIds } }).session(session);
    validateStock(input.items, products.map(toStockProduct));

    const productMap = new Map(products.map((product) => [product._id.toString(), product]));
    const orderItems = orderedIds.map((productId) => {
      const product = productMap.get(productId);
      const quantity = quantities.get(productId);

      if (!product || quantity === undefined) {
        throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
      }

      return {
        productId: product._id,
        sku: product.sku,
        productName: product.name,
        quantity,
        unitPriceCents: product.priceCents,
        lineTotalCents: product.priceCents * quantity
      };
    });

    const totals = calculateOrderTotals(orderItems);
    const [order] = await Order.create(
      [
        {
          orderNumber: createOrderNumber(),
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          status: 'CONFIRMED',
          items: orderItems,
          subtotalCents: totals.subtotalCents,
          discountCents: totals.discountCents,
          taxCents: totals.taxCents,
          totalCents: totals.totalCents
        }
      ],
      { session }
    );

    const warnings: LowStockWarning[] = [];

    for (const productId of orderedIds) {
      const quantity = quantities.get(productId) ?? 0;
      const product = productMap.get(productId);

      if (!product) {
        throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
      }

      const result = await Product.updateOne(
        { _id: product._id, active: true, stockQuantity: { $gte: quantity } },
        { $inc: { stockQuantity: -quantity } },
        { session }
      );

      if (result.modifiedCount !== 1) {
        throw new AppError(
          409,
          'INSUFFICIENT_STOCK',
          `Insufficient stock for product ${product.name}`
        );
      }

      const remainingStock = product.stockQuantity - quantity;
      if (remainingStock < LOW_STOCK_THRESHOLD) {
        warnings.push({
          type: 'LOW_STOCK',
          productId: product._id.toString(),
          sku: product.sku,
          productName: product.name,
          remainingStock,
          message: `${product.name} is low on stock.`
        });
      }
    }

    await session.commitTransaction();
    return { order, warnings };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
}
