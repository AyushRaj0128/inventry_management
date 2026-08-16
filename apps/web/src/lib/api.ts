import axios from 'axios';
import type { ListResult, LowStockWarning, Order, Product } from './types';

interface ApiEnvelope<T> {
  success: true;
  data: T;
}

interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export interface CreateOrderPayload {
  customerName: string;
  customerEmail: string;
  items: Array<{ productId: string; quantity: number }>;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'
});

function unwrap<T>(envelope: ApiEnvelope<T>) {
  return envelope.data;
}

export function apiMessage(error: unknown) {
  if (axios.isAxiosError<ApiErrorEnvelope>(error)) {
    return error.response?.data.error.message ?? 'Request failed';
  }

  return 'Request failed';
}

export async function getProducts() {
  const response = await api.get<ApiEnvelope<ListResult<Product>>>('/products?limit=100');
  return unwrap(response.data);
}

export async function getProduct(id: string) {
  const response = await api.get<ApiEnvelope<Product>>(`/products/${id}`);
  return unwrap(response.data);
}

export async function getOrders() {
  const response = await api.get<ApiEnvelope<ListResult<Order>>>('/orders?limit=100');
  return unwrap(response.data);
}

export async function getOrder(id: string) {
  const response = await api.get<ApiEnvelope<Order>>(`/orders/${id}`);
  return unwrap(response.data);
}

export async function createOrder(payload: CreateOrderPayload) {
  const response = await api.post<ApiEnvelope<{ order: Order; warnings: LowStockWarning[] }>>(
    '/orders',
    payload
  );
  return unwrap(response.data);
}
