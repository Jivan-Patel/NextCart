import { ShoppingBag } from "lucide-react";
import { CheckoutForm } from "@/components/account/checkout-form";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/auth-helpers";
import { getCart } from "@/lib/services/cart.service";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cart = await getCart(user.id);

  return (
    <section className="space-y-6">
      <header>
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Secure checkout</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Confirm your delivery details. Prices are calculated from the live cart on the server.
        </p>
      </header>

      {cart.items.length ? (
        <CheckoutForm cart={cart} />
      ) : (
        <EmptyState
          title="Your cart is empty"
          description="Add a few products before checking out. Your saved cart will be ready when you return."
          actionLabel="Browse products"
          actionHref="/products"
          icon={<ShoppingBag size={24} />}
        />
      )}
    </section>
  );
}
