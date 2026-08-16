import { ClipboardList, LayoutDashboard, Package, PlusCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/orders', label: 'Orders', icon: ClipboardList },
  { to: '/orders/new', label: 'New Order', icon: PlusCircle }
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-white px-5 py-6 md:block">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">StockFlow</p>
          <h1 className="mt-1 text-xl font-semibold text-ink">Inventory Orders</h1>
        </div>
        <nav className="space-y-1" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium focus-ring',
                    isActive ? 'bg-[#e8f3f6] text-brand' : 'text-slate-600 hover:bg-panel'
                  ].join(' ')
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-white/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-base font-semibold text-ink">StockFlow</span>
          </div>
          <nav className="grid grid-cols-4 gap-1" aria-label="Mobile primary">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    [
                      'flex h-12 flex-col items-center justify-center rounded-md text-[11px] font-medium focus-ring',
                      isActive ? 'bg-[#e8f3f6] text-brand' : 'text-slate-600'
                    ].join(' ')
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
