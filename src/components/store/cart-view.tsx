"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { saveCartAction } from "@/actions/cart.actions";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { QuantityControls } from "@/components/store/quantity-controls";
import { useClientHydrated } from "@/hooks/use-cart-sync";
import { useCartStore } from "@/lib/stores/cart.store";
import { FREE_SHIPPING_THRESHOLD, calculateTotals } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import type { CartItemDTO } from "@/types";

export function CartView({ items }: { items: CartItemDTO[] }) {
  const router = useRouter();
  const { status } = useSession();
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const [checkingOut, setCheckingOut] = useState(false);
  const totals = calculateTotals(items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);
  const shippingProgress = Math.min(100, Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const checkout = async () => {
    if (checkingOut) return;
    if (status !== "authenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent("/checkout")}`);
      return;
    }
    setCheckingOut(true);
    await saveCartAction(items);
    router.push("/checkout");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your selection</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink md:text-4xl">Shopping cart</h1>
          <p className="mt-1 text-sm text-muted">
            {itemCount} item{itemCount === 1 ? "" : "s"} ready for checkout
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-muted transition hover:border-danger hover:text-danger"
          >
            <Trash2 size={14} /> Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Browse the catalog and add a few essentials. Your cart will be saved on this device."
          actionLabel="Browse products"
          actionHref="/products"
          icon={<ShoppingBag size={24} />}
        />
      ) : (
        <>
          <section className="border-y border-line py-5">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-ink">
                    {remainingForFreeShipping > 0
                      ? `Add ${formatCurrency(remainingForFreeShipping)} more for free shipping`
                      : "Free shipping unlocked on this order"}
                  </span>
                  <span className="text-muted">{shippingProgress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-soft">
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <div>
                  <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">Subtotal</p>
                  <p className="text-base font-bold text-ink">{formatCurrency(totals.subtotal)}</p>
                </div>
                <div>
                  <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">Shipping</p>
                  <p className="text-base font-bold text-ink">
                    {totals.shippingFee === 0 ? "Free" : formatCurrency(totals.shippingFee)}
                  </p>
                </div>
                <div>
                  <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">Total</p>
                  <p className="text-xl font-extrabold text-ink">{formatCurrency(totals.total)}</p>
                </div>
                <button type="button" onClick={() => void checkout()} disabled={checkingOut} className={buttonStyles("primary", "md")}>
                  {checkingOut ? "Opening checkout..." : "Proceed to Checkout"} <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </section>

          <div className="divide-y divide-line border-b border-line">
            {items.map((item) => (
              <article
                key={`${item.productId}-${item.variant}`}
                className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <Link
                    href={`/products/${item.slug || item.productId}`}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface"
                  >
                    <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug || item.productId}`}
                      className="block truncate text-sm font-bold text-ink transition hover:text-brand"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-muted">Variant: {item.variant}</p>
                    <p className="mt-1 text-xs font-semibold text-muted">{formatCurrency(item.price)} each</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <QuantityControls
                    quantity={item.quantity}
                    stock={item.stock}
                    compact
                    onChange={(quantity) => {
                      if (quantity < item.quantity) decreaseQuantity(item.productId, item.variant);
                      else if (quantity > item.quantity) increaseQuantity(item.productId, item.variant);
                    }}
                  />
                  <p className="w-24 text-right text-sm font-extrabold text-ink">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variant)}
                    aria-label={`Remove ${item.name}`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-soft hover:text-danger"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-muted">
              {status === "authenticated"
                ? "Your cart is synced with your account."
                : "Sign in at checkout to save and place your order."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className={buttonStyles("outline", "md")}>
                Continue shopping
              </Link>
              <button type="button" onClick={() => void checkout()} disabled={checkingOut} className={buttonStyles("primary", "md")}>
                {checkingOut ? "Opening checkout..." : "Proceed to Checkout"} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function CartPage() {
  const hydrated = useClientHydrated();
  const items = useCartStore((state) => state.items);

  if (!hydrated) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="skeleton h-10 w-64 rounded-lg" />
        <div className="skeleton h-20 rounded-xl" />
        <div className="space-y-4 border-t border-line pt-5">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="skeleton h-20 w-20 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-1/2 rounded" />
                <div className="skeleton h-3 w-1/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return <CartView items={items} />;
}
