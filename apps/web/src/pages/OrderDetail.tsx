import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/PageState';
import { StatusBadge } from '../components/StatusBadge';
import { getOrder } from '../lib/api';
import { money, shortDate } from '../lib/format';
import type { Order } from '../lib/types';

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getOrder(id)
      .then(setOrder)
      .catch(() => setError('Order could not be loaded.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState />;
  if (error || !order) return <ErrorState message={error || 'Order was not found.'} />;

  return (
    <div className="space-y-6">
      <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-medium text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Orders
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-ink">{order.orderNumber}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {order.customerName} - {order.customerEmail} - {shortDate(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <section className="rounded-md border border-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-sm">
            <thead className="bg-panel text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Product Snapshot</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Unit</th>
                <th className="px-4 py-3 text-right">Line</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {order.items.map((item) => (
                <tr key={`${item.productId}-${item.sku}`}>
                  <td className="px-4 py-3 font-medium text-ink">{item.sku}</td>
                  <td className="px-4 py-3">{item.productName}</td>
                  <td className="px-4 py-3 text-right">{item.quantity}</td>
                  <td className="px-4 py-3 text-right">{money(item.unitPriceCents)}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {money(item.lineTotalCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ml-auto w-full rounded-md border border-line bg-white p-4 shadow-sm sm:max-w-sm">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Subtotal</dt>
            <dd className="font-medium">{money(order.subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Discount</dt>
            <dd className="font-medium">{money(order.discountCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Tax</dt>
            <dd className="font-medium">{money(order.taxCents)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base">
            <dt className="font-semibold text-ink">Total</dt>
            <dd className="font-semibold text-ink">{money(order.totalCents)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
