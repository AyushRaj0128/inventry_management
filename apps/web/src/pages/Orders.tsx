import { PlusCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/PageState';
import { StatusBadge } from '../components/StatusBadge';
import { getOrders } from '../lib/api';
import { money, shortDate } from '../lib/format';
import type { Order } from '../lib/types';

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrders()
      .then((result) => setOrders(result.items))
      .catch(() => setError('Orders could not be loaded.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-ink">Orders</h2>
          <p className="mt-1 text-sm text-slate-600">Confirmed orders and historical totals.</p>
        </div>
        <Link
          to="/orders/new"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-brand px-4 text-sm font-semibold text-white shadow-sm focus-ring"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          New Order
        </Link>
      </div>

      <section className="rounded-md border border-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-sm">
            <thead className="bg-panel text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Order Number</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="px-4 py-3">
                    <Link className="font-medium text-brand hover:underline" to={`/orders/${order._id}`}>
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{order.customerName}</td>
                  <td className="px-4 py-3">{shortDate(order.createdAt)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{money(order.totalCents)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
