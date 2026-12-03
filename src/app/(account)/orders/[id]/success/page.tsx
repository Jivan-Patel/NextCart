import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, MapPin, ShoppingBag } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdentifier, OrderError } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/utils";
import type { OrderDTO } from "@/types";

export const dynamic = "force-dynamic";

type SuccessPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderSuccessPage({ params }: SuccessPageProps) {
  const user = await requireUser("/orders");
  const { id } = await params;

  let order: OrderDTO;
  try {
    order = await getOrderByIdentifier(id, user.id, "USER");
  } catch (error) {
    if (error instanceof OrderError && error.code === 404) notFound();
    throw error;
  }

  const address = order.shippingAddress;

  return (
    <section className="mx-auto max-w-3xl space-y-8">
      <div className="border-b border-line pb-8 text-center">
        <div className="tone-success mx-auto grid h-16 w-16 place-items-center rounded-2xl">
          <CheckCircle2 size={30} />
        </div>
        <p className="eyebrow mt-6">Order placed</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Thank you, {user.name?.split(" ")[0] ?? "friend"}.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          Your order has been recorded and is waiting for confirmation. We will keep the timeline updated.
        </p>
        <p className="mt-5 font-mono text-sm font-bold text-ink">{order.orderNumber}</p>
        <div className="mt-3 flex justify-center">
          <StatusBadge status={order.status} />
        </div>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={`/orders/${order.id}`} className={buttonStyles("primary", "md")}>
            View Order <ArrowRight size={15} />
          </Link>
          <Link href="/products" className={buttonStyles("outline", "md")}>
            <ShoppingBag size={15} /> Continue Shopping
          </Link>
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <p className="eyebrow">Items</p>
          <div className="mt-4 space-y-3">
            {order.items.map((item, index) => (
              <div key={`${item.product}-${index}`} className="flex items-center gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/75 bg-surface">
                  <Image
                    src={item.image || "/images/logo.svg"}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                  <p className="text-xs text-muted">Qty {item.quantity}</p>
                </div>
                <p className="text-sm font-bold text-ink">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-line pt-4 text-base font-bold text-ink">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="border-t border-line pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
          <div className="flex items-center gap-2 text-brand">
            <MapPin size={17} />
            <p className="eyebrow">Delivering to</p>
          </div>
          <div className="mt-4 text-sm leading-6 text-ink">
            <p className="font-bold">{address.fullName}</p>
            <p className="mt-1 text-muted">{address.phone}</p>
            <p className="mt-2 text-muted">{address.address}</p>
            <p className="text-muted">
              {address.city}, {address.state} {address.pincode}
            </p>
          </div>
          <p className="mt-5 text-xs text-muted">Payment method: Cash on Delivery</p>
        </div>
      </div>
    </section>
  );
}
