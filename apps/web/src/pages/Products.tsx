import { useEffect, useState } from 'react';
import { ErrorState, LoadingState } from '../components/PageState';
import { StatusBadge } from '../components/StatusBadge';
import { getProducts } from '../lib/api';
import { money } from '../lib/format';
import type { Product } from '../lib/types';

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getProducts()
      .then((result) => setProducts(result.items))
      .catch(() => setError('Products could not be loaded.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-ink">Products</h2>
        <p className="mt-1 text-sm text-slate-600">Catalog, price, stock, and orderability.</p>
      </div>

      <section className="rounded-md border border-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-sm">
            <thead className="bg-panel text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((product) => (
                <tr key={product._id}>
                  <td className="px-4 py-3 font-medium text-ink">{product.sku}</td>
                  <td className="px-4 py-3">{product.name}</td>
                  <td className="px-4 py-3">{product.category}</td>
                  <td className="px-4 py-3 text-right">{money(product.priceCents)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{product.stockQuantity}</td>
                  <td className="px-4 py-3">
                    <StatusBadge active={product.active} />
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
