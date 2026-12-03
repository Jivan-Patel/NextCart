import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CalendarClock, CreditCard, MapPin, UserRound } from "lucide-react";
import { StatusActions } from "@/components/admin/status-actions";
import { OrderTimeline } from "@/components/account/order-timeline";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireAdminPage } from "@/lib/auth-helpers";
import { statusMeta } from "@/lib/order-status";
import { getOrderByIdentifier, OrderError } from "@/lib/services/order.service";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { OrderDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order detail",
  description: "Inspect an order and apply admin status transitions.",
};

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminOrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  await requireAdminPage(`/admin/orders/${id}`);

  let order: OrderDTO;
  try {
    order = await getOrderByIdentifier(id, undefined, "ADMIN");
  } catch (error) {
    if (error instanceof OrderError && error.code === 404) notFound();
    throw error;
  }

  const address = order.shippingAddress;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-brand-strong">
        <ArrowLeft size={15} />
        All orders
      </Link>

      <header className="animate-fade-up flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Order detail</p>
          <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight text-ink">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.createdAt)} · {itemCount} {itemCount === 1 ? "item" : "items"}</p>
        </div>
        <div className="text-right">
          <StatusBadge status={order.status} />
          <p className="mt-2 max-w-xs text-xs leading-5 text-muted">{statusMeta(order.status).description}</p>
        </div>
      </header>

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-8">
          <section className="animate-fade-up border-b border-line pb-6" aria-labelledby="admin-order-items-title">
            <p className="eyebrow">Line items</p>
            <h2 id="admin-order-items-title" className="mt-2 text-lg font-bold text-ink">Order contents</h2>
            <div className="mt-5 space-y-4">
              {order.items.map((item, index) => (
                <div key={`${item.product}-${index}`} className="flex gap-3 border-b border-line pb-4 last:border-0 last:pb-0">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
                    <Image
                      src={item.image || "/images/logo.svg"}
                      alt={item.name}
                      fill
                      unoptimized
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{item.name}</p>
                    <p className="mt-1 text-xs text-muted">{item.variant} · Qty {item.quantity} · {formatCurrency(item.price)} each</p>
                  </div>
                  <p className="text-sm font-bold text-ink">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="animate-fade-up border-b border-line pb-6" aria-labelledby="admin-order-timeline-title">
            <p className="eyebrow">Audit trail</p>
            <h2 id="admin-order-timeline-title" className="mt-2 text-lg font-bold text-ink">Status timeline</h2>
            <div className="mt-6">
              <OrderTimeline history={order.statusHistory} />
            </div>
          </section>

          <section className="animate-fade-up" aria-labelledby="admin-status-actions-title">
            <p className="eyebrow">Decision desk</p>
            <h2 id="admin-status-actions-title" className="mt-2 text-lg font-bold text-ink">Change status</h2>
            <p className="mt-1 text-sm text-muted">Only transitions allowed for the current state are shown.</p>
            <div className="mt-5">
              <StatusActions orderId={order.id} status={order.status} />
            </div>
          </section>
        </div>

        <aside className="space-y-6 xl:border-l xl:border-line xl:pl-8">
          <section className="animate-fade-up border-b border-line pb-5">
            <div className="flex items-center gap-2 text-brand">
              <UserRound size={17} />
              <p className="eyebrow">Customer</p>
            </div>
            <p className="mt-4 text-sm font-bold text-ink">{order.customerName ?? "Customer"}</p>
            <p className="mt-1 break-all text-xs text-muted">{order.customerEmail ?? "Email unavailable"}</p>
            <p className="mt-3 font-mono text-[0.6875rem] text-muted">ID {order.user || "Unavailable"}</p>
          </section>

          <section className="animate-fade-up border-b border-line pb-5">
            <div className="flex items-center gap-2 text-brand">
              <MapPin size={17} />
              <p className="eyebrow">Shipping address</p>
            </div>
            <div className="mt-4 text-sm leading-6 text-ink">
              <p className="font-bold">{address.fullName}</p>
              <p className="mt-1 text-muted">{address.phone}</p>
              <p className="mt-2 text-muted">{address.address}</p>
              <p className="text-muted">
                {address.city}, {address.state} {address.pincode}
              </p>
            </div>
          </section>

          <section className="animate-fade-up border-b border-line pb-5">
            <div className="flex items-center gap-2 text-brand">
              <CreditCard size={17} />
              <p className="eyebrow">Payment</p>
            </div>
            <p className="mt-4 text-sm font-bold text-ink">Cash on Delivery</p>
            <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span>{order.shippingFee === 0 ? "Free" : formatCurrency(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="animate-fade-up">
            <div className="flex items-center gap-2 text-brand">
              <CalendarClock size={17} />
              <p className="eyebrow">Dates</p>
            </div>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Placed</dt>
                <dd className="font-semibold text-ink">{formatDateTime(order.createdAt)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Updated</dt>
                <dd className="font-semibold text-ink">{formatDateTime(order.updatedAt)}</dd>
              </div>
              {order.deliveredAt && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Delivered</dt>
                  <dd className="font-semibold text-ink">{formatDateTime(order.deliveredAt)}</dd>
                </div>
              )}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
