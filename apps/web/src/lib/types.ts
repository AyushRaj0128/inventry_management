export interface Product {
  _id: string;
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  stockQuantity: number;
  category: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  items: OrderItem[];
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  createdAt: string;
  updatedAt: string;
}

export interface LowStockWarning {
  type: 'LOW_STOCK';
  productId: string;
  sku: string;
  productName: string;
  remainingStock: number;
  message: string;
}

export interface ListResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}
