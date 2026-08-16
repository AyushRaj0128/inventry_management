import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, PlusCircle, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { ErrorState, LoadingState } from '../components/PageState';
import { apiMessage, createOrder, getProducts } from '../lib/api';
import { money } from '../lib/format';
import { previewTotals } from '../lib/pricing';
import type { LowStockWarning, Order, Product } from '../lib/types';

const orderSchema = z.object({
  customerName: z.string().trim().min(1, 'Customer name is required'),
  customerEmail: z.string().trim().email('Enter a valid customer email'),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'Select a product'),
        quantity: z
          .number({ invalid_type_error: 'Quantity is required' })
          .int('Quantity must be a whole number')
          .positive('Quantity must be at least 1')
      })
    )
    .min(1, 'Add at least one product')
});

type OrderForm = z.infer<typeof orderSchema>;

export function NewOrder() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [warnings, setWarnings] = useState<LowStockWarning[]>([]);

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerName: '',
      customerEmail: '',
      items: [{ productId: '', quantity: 1 }]
    }
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const watchedItems = watch('items') ?? [];

  useEffect(() => {
    getProducts()
      .then((result) => setProducts(result.items))
      .catch(() => setLoadError('Products could not be loaded.'))
      .finally(() => setLoadingProducts(false));
  }, []);

  const activeProducts = useMemo(() => products.filter((product) => product.active), [products]);
  const totals = previewTotals(watchedItems, products);

  async function onSubmit(values: OrderForm) {
    setSubmitError('');
    setCreatedOrder(null);
    setWarnings([]);

    try {
      const result = await createOrder(values);
      setCreatedOrder(result.order);
      setWarnings(result.warnings);
      reset({
        customerName: '',
        customerEmail: '',
        items: [{ productId: '', quantity: 1 }]
      });
      const refreshed = await getProducts();
      setProducts(refreshed.items);
    } catch (error) {
      setSubmitError(apiMessage(error));
    }
  }

  if (loadingProducts) return <LoadingState />;
  if (loadError) return <ErrorState message={loadError} />;

  const itemsError = typeof errors.items?.message === 'string' ? errors.items.message : '';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-ink">Create Order</h2>
        <p className="mt-1 text-sm text-slate-600">Inventory is reserved only after API validation.</p>
      </div>

      {createdOrder && (
        <div
          className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-good"
          role="status"
        >
          <p className="font-semibold">Order confirmed: {createdOrder.orderNumber}</p>
          <Link className="mt-2 inline-flex font-semibold text-good underline" to={`/orders/${createdOrder._id}`}>
            View order
          </Link>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-warn" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-warn">Low-stock warning</p>
              <ul className="mt-2 space-y-1 text-sm text-amber-900">
                {warnings.map((warning) => (
                  <li key={warning.productId}>
                    {warning.productName}: {warning.remainingStock} remaining
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {submitError && <ErrorState message={submitError} />}

      <form
        className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="space-y-6">
          <section className="rounded-md border border-line bg-white p-4 shadow-sm">
            <h3 className="text-base font-semibold text-ink">Customer Information</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700" htmlFor="customerName">
                  Customer name
                </label>
                <input
                  id="customerName"
                  className="mt-1 h-10 w-full rounded-md border border-line px-3 text-sm focus-ring"
                  {...register('customerName')}
                />
                {errors.customerName && (
                  <p className="mt-1 text-sm text-danger">{errors.customerName.message}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700" htmlFor="customerEmail">
                  Customer email
                </label>
                <input
                  id="customerEmail"
                  type="email"
                  className="mt-1 h-10 w-full rounded-md border border-line px-3 text-sm focus-ring"
                  {...register('customerEmail')}
                />
                {errors.customerEmail && (
                  <p className="mt-1 text-sm text-danger">{errors.customerEmail.message}</p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-md border border-line bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-ink">Product Selection</h3>
              <button
                className="inline-flex h-9 items-center gap-2 rounded-md border border-line px-3 text-sm font-semibold text-brand focus-ring"
                type="button"
                onClick={() => append({ productId: '', quantity: 1 })}
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Add
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {fields.length === 0 && (
                <div className="rounded-md border border-dashed border-line bg-panel p-4 text-sm text-slate-600">
                  Add at least one product
                </div>
              )}
              {fields.map((field, index) => {
                const selectedProduct = products.find(
                  (product) => product._id === watchedItems[index]?.productId
                );
                const itemError = errors.items?.[index];

                return (
                  <div
                    key={field.id}
                    className="grid gap-3 rounded-md border border-line bg-panel p-3 lg:grid-cols-[minmax(0,1fr)_140px_44px]"
                  >
                    <div>
                      <label
                        className="text-sm font-medium text-slate-700"
                        htmlFor={`product-${field.id}`}
                      >
                        Product
                      </label>
                      <select
                        id={`product-${field.id}`}
                        className="mt-1 h-10 w-full rounded-md border border-line bg-white px-3 text-sm focus-ring"
                        {...register(`items.${index}.productId`)}
                      >
                        <option value="">Select product</option>
                        {activeProducts.map((product) => (
                          <option key={product._id} value={product._id}>
                            {product.sku} - {product.name}
                          </option>
                        ))}
                      </select>
                      {selectedProduct && (
                        <p className="mt-1 text-xs text-slate-600">
                          {money(selectedProduct.priceCents)} - Stock {selectedProduct.stockQuantity}
                        </p>
                      )}
                      {itemError?.productId && (
                        <p className="mt-1 text-sm text-danger">{itemError.productId.message}</p>
                      )}
                    </div>

                    <div>
                      <label
                        className="text-sm font-medium text-slate-700"
                        htmlFor={`quantity-${field.id}`}
                      >
                        Quantity
                      </label>
                      <input
                        id={`quantity-${field.id}`}
                        type="number"
                        min="1"
                        step="1"
                        className="mt-1 h-10 w-full rounded-md border border-line bg-white px-3 text-sm focus-ring"
                        {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                      />
                      {itemError?.quantity && (
                        <p className="mt-1 text-sm text-danger">{itemError.quantity.message}</p>
                      )}
                    </div>

                    <div className="flex items-end">
                      <button
                        aria-label="Remove row"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-white text-slate-600 focus-ring"
                        type="button"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {itemsError && <p className="text-sm text-danger">{itemsError}</p>}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-md border border-line bg-white p-4 shadow-sm">
          <h3 className="text-base font-semibold text-ink">Order Summary</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-medium">{money(totals.subtotalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Discount</dt>
              <dd className="font-medium">{money(totals.discountCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Tax</dt>
              <dd className="font-medium">{money(totals.taxCents)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base">
              <dt className="font-semibold text-ink">Total</dt>
              <dd className="font-semibold text-ink">{money(totals.totalCents)}</dd>
            </div>
          </dl>
          <button
            className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:bg-slate-400 focus-ring"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Creating...' : 'Create Order'}
          </button>
        </aside>
      </form>
    </div>
  );
}
