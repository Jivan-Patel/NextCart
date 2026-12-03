import Link from "next/link";
import { ArrowUpRight, Package, ShoppingBag, ShieldCheck } from "lucide-react";
import { SignOutButton } from "@/components/account/account-sidebar";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth-helpers";
import { getCart } from "@/lib/services/cart.service";
import { listUserOrders } from "@/lib/services/order.service";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await requireUser("/account");
  const [cart, orders] = await Promise.all([getCart(user.id), listUserOrders(user.id)]);
  const initials = (user.name ?? "AC").slice(0, 2).toUpperCase();
  const activeOrders = orders.filter((order) => ["PENDING", "CONFIRMED", "SHIPPED"].includes(order.status)).length;
  const latestOrder = orders[0];

  const cards = [
    {
      label: "Orders placed",
      value: String(orders.length),
      detail: `${activeOrders} currently in progress`,
      href: "/orders",
      icon: Package,
    },
    {
      label: "Saved cart",
      value: String(cart.itemCount),
      detail: cart.itemCount ? "Items ready for checkout" : "Your cart is empty",
      href: "/cart",
      icon: ShoppingBag,
    },
    {
      label: "Access level",
      value: user.role,
      detail: user.role === "ADMIN" ? "Storefront + command center" : "Storefront + account tools",
      href: "/account",
      icon: ShieldCheck,
    },
  ];

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-center">
        <div className="tone-brand grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-lg font-extrabold">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="eyebrow">Profile</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">{user.name ?? "NextCart customer"}</h1>
          <p className="mt-1 truncate text-sm text-muted">{user.email}</p>
        </div>
        <div className="flex flex-col items-start gap-2.5 sm:ml-auto sm:items-end">
          <Badge tone={user.role === "ADMIN" ? "brand" : "neutral"}>{user.role}</Badge>
          <SignOutButton />
        </div>
      </div>

      <div className="grid divide-y divide-line border-b border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="group block py-4 transition sm:px-5 first:sm:pl-0 last:sm:pr-0">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow">{card.label}</p>
                <Icon size={17} className="text-brand" />
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink group-hover:text-brand">{card.value}</p>
              <p className="mt-1 text-xs text-muted">{card.detail}</p>
            </Link>
          );
        })}
      </div>

      {latestOrder && (
        <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow">Most recent order</p>
            <p className="mt-2 font-mono text-sm font-bold text-ink">{latestOrder.orderNumber}</p>
            <p className="mt-1 text-xs text-muted">Placed {formatDate(latestOrder.createdAt)}</p>
          </div>
          <Link href={`/orders/${latestOrder.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            View order <ArrowUpRight size={15} />
          </Link>
        </div>
      )}
    </section>
  );
}
