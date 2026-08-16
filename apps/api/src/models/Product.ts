import { Schema, model, type Document } from 'mongoose';

export interface ProductDocument extends Document {
  sku: string;
  name: string;
  description?: string;
  priceCents: number;
  stockQuantity: number;
  category: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<ProductDocument>(
  {
    sku: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    priceCents: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: 'Price must be integer cents' }
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'Stock must be an integer' }
    },
    category: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

productSchema.index({ sku: 1 }, { unique: true });
productSchema.index({ category: 1 });
productSchema.index({ active: 1 });

export const Product = model<ProductDocument>('Product', productSchema);
