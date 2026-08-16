import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct
} from '../controllers/productController';
import { validateBody, validateObjectIdParam } from '../middleware/validate';
import { createProductSchema, updateProductSchema } from '../validators/productSchemas';

export const productRoutes = Router();

productRoutes.get('/', listProducts);
productRoutes.post('/', validateBody(createProductSchema), createProduct);
productRoutes.get('/:id', validateObjectIdParam(), getProduct);
productRoutes.patch('/:id', validateObjectIdParam(), validateBody(updateProductSchema), updateProduct);
productRoutes.delete('/:id', validateObjectIdParam(), deleteProduct);
