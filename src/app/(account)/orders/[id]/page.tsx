import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { OrderActions } from "@/components/account/order-actions";
import { OrderTimeline } from "@/components/account/order-timeline";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireUser } from "@/lib/auth-helpers";
import { getAllowedTransitions, isWithinReturnWindow, statusMeta } from "@/lib/order-status";
import { getOrderByIdentifier, OrderError } from "@/lib/services/order.service";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { OrderDTO } from "@/types";

export const dynamic = "force-dynamic";

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const user = await requireUser("/orders");
  const { id } = await params;

  let order: OrderDTO;
  try {
    order = await getOrderByIdentifier(id, user.id, "USER");
  } catch (error) {
    if (error instanceof OrderError && error.code === 404) notFound();
    throw error;
  }

  const allowedTargets = getAllowedTransitions(order.status, "USER").map((transition) => transition.to);
  const withinReturnWindow = isWithinReturnWindow(order.deliveredAt);
  const address = order.shippingAddress;

  return (
    <section className="space-y-8">
      <Link href="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-brand">
        <ArrowLeft size={15} /> All orders
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Order detail</p>
          <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight text-ink">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-muted">Placed {formatDate(order.createdAt)}</p>
        </div>
        <div className="text-right">
          <StatusBadge status={order.status} />
          <p className="mt-2 text-xs text-muted">{statusMeta(order.status).description}</p>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="border-b border-line pb-6">
            <p className="eyebrow">Payment</p>
            <p className="mt-3 text-sm font-bold text-ink">Cash on Delivery</p>
            <p className="mt-1 text-xs text-muted">Pay at the door when the order arrives.</p>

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
          </div>

          <div>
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
          </div>
        </aside>

        <div className="space-y-8">
          <div className="border-b border-line pb-6">
            <p className="eyebrow">Items</p>
            <h2 className="mt-2 text-lg font-bold text-ink">Your order contains</h2>
            <div className="mt-5 space-y-4">
              {order.items.map((item, index) => (
                <div key={`${item.product}-${index}`} className="flex gap-3 border-b border-line pb-4 last:border-0 last:pb-0">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/75 bg-surface">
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
                    <p className="mt-1 text-xs text-muted">{item.variant} · Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-ink">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow">Tracking</p>
            <h2 className="mt-2 text-lg font-bold text-ink">Status timeline</h2>
            <div className="mt-6">
              <OrderTimeline history={order.statusHistory} />
            </div>
          </div>

          <OrderActions
            orderId={order.id}
            allowedTargets={allowedTargets}
            withinReturnWindow={withinReturnWindow}
          />
        </div>
      </div>
    </section>
  );
}
