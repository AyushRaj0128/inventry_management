import { AlertTriangle, ClipboardList, DollarSign, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ErrorState, LoadingState } from '../components/PageState';
import { getOrders, getProducts } from '../lib/api';
import { money } from '../lib/format';
import type { Order, Product } from '../lib/types';

const LOW_STOCK_THRESHOLD = 5;

export function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getProducts(), getOrders()])
      .then(([productResult, orderResult]) => {
        setProducts(productResult.items);
        setOrders(orderResult.items);
      })
      .catch(() => setError('Dashboard data could not be loaded.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const lowStock = products.filter(
    (product) => product.active && product.stockQuantity < LOW_STOCK_THRESHOLD
  );
  const totalSales = orders.reduce((sum, order) => sum + order.totalCents, 0);

  const stats = [
    { label: 'Total Products', value: products.length.toString(), icon: Package },
    { label: 'Total Orders', value: orders.length.toString(), icon: ClipboardList },
    { label: 'Low Stock Products', value: lowStock.length.toString(), icon: AlertTriangle },
    { label: 'Total Sales', value: money(totalSales), icon: DollarSign }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-ink">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600">Live inventory and order totals.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Dashboard totals">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-md border border-line bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                <Icon className="h-5 w-5 text-brand" aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-ink">{stat.value}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-md border border-line bg-white shadow-sm">
        <div className="border-b border-line px-4 py-3">
          <h3 className="text-base font-semibold text-ink">Low Stock Products</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-sm">
            <thead className="bg-panel text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {lowStock.map((product) => (
                <tr key={product._id}>
                  <td className="px-4 py-3 font-medium text-ink">{product.sku}</td>
                  <td className="px-4 py-3">{product.name}</td>
                  <td className="px-4 py-3">{product.category}</td>
                  <td className="px-4 py-3 text-right font-semibold text-warn">
                    {product.stockQuantity}
                  </td>
                </tr>
              ))}
              {lowStock.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-slate-600" colSpan={4}>
                    No products are below the low-stock threshold.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
