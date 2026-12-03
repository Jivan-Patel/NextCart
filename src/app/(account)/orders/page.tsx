import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OrderFilters } from "@/components/account/order-filters";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireUser } from "@/lib/auth-helpers";
import { listUserOrders } from "@/lib/services/order.service";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const allowedFilters = new Set(["ALL", "ACTIVE", "DELIVERED", "CANCELLED", "RETURNS"]);

type OrdersPageProps = {
  searchParams: Promise<{ filter?: string | string[] }>;
};

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const user = await requireUser("/orders");
  const params = await searchParams;
  const requested = typeof params.filter === "string" ? params.filter.toUpperCase() : "ALL";
  const filter = allowedFilters.has(requested) ? requested : "ALL";
  const orders = await listUserOrders(user.id, filter);

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Order history</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">My orders</h1>
          <p className="mt-2 text-sm leading-6 text-muted">Track progress, review details, and manage returns.</p>
        </div>
        <OrderFilters active={filter} />
      </header>

      {orders.length ? (
        <div className="divide-y divide-line border-y border-line">
          {orders.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="group flex flex-wrap items-center justify-between gap-4 py-4 transition hover:bg-surface/40 sm:px-2"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-mono text-sm font-bold text-ink group-hover:text-brand">{order.orderNumber}</p>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    Placed {formatDate(order.createdAt)} · {itemCount} {itemCount === 1 ? "item" : "items"} · {order.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-extrabold tracking-tight text-ink">{formatCurrency(order.total)}</span>
                  <ArrowUpRight size={16} className="text-brand transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No orders in this view"
          description="Try another filter, or place an order to see it tracked here."
          actionLabel="Browse products"
          actionHref="/products"
        />
      )}
    </section>
  );
}
