"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, Heart, ShoppingBag, Zap } from "lucide-react";
import { saveCartAction } from "@/actions/cart.actions";
import { useClientHydrated } from "@/hooks/use-cart-sync";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { QuantityControls } from "@/components/store/quantity-controls";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { formatCurrency } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export function AddToCartPanel({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { status } = useSession();
  const addItem = useCartStore((state) => state.addItem);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const wishlisted = useWishlistStore((state) => state.items.some((item) => item.id === product.id));
  const [variant, setVariant] = useState(product.variants[0]?.label ?? "Standard");
  const [quantity, setQuantity] = useState(1);
  const mounted = useClientHydrated();
  const [added, setAdded] = useState(false);
  const [buying, setBuying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const soldOut = product.stock <= 0;
  const cartItem = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: product.images[0] ?? "",
    variant,
    quantity,
    stock: product.stock,
  };

  const add = () => {
    if (soldOut) return;
    addItem(cartItem);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  const buyNow = async () => {
    if (soldOut || buying) return;
    addItem(cartItem);
    if (status !== "authenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent("/checkout")}`);
      return;
    }
    setBuying(true);
    await saveCartAction(useCartStore.getState().items);
    router.push("/checkout");
    router.refresh();
  };

  const toggleWish = () => {
    toggleWishlist({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
    });
  };

  return (
    <div className="space-y-5 border-y border-line py-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-3xl font-extrabold tracking-tight text-ink">{formatCurrency(product.price)}</p>
        {soldOut ? (
          <Badge tone="danger">Out of stock</Badge>
        ) : product.stock <= 5 ? (
          <Badge tone="warning">Only {product.stock} left</Badge>
        ) : (
          <Badge tone="success">In stock</Badge>
        )}
      </div>

      <div className="mt-6">
        <p className="field-label">Variant</p>
        {product.variants.length ? (
          <div className="flex flex-wrap gap-2">
            {product.variants.map((option) => (
              <button
                key={option.sku}
                type="button"
                onClick={() => setVariant(option.label)}
                aria-pressed={variant === option.label}
                className={
                  variant === option.label
                    ? "tone-brand rounded-xl px-3.5 py-2 text-xs font-bold"
                    : "rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-muted transition hover:border-brand hover:text-brand"
                }
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">Standard edition</p>
        )}
      </div>

      <div className="mt-6">
        <p className="field-label">Quantity</p>
        <QuantityControls quantity={quantity} stock={product.stock} onChange={setQuantity} />
      </div>

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
        <button type="button" onClick={add} disabled={soldOut} className={buttonStyles("outline", "lg")}>
          {added ? <Check size={17} /> : <ShoppingBag size={17} />}
          {added ? "Added to cart" : "Add to cart"}
        </button>
        <button type="button" onClick={() => void buyNow()} disabled={soldOut || buying} className={buttonStyles("primary", "lg")}>
          <Zap size={17} /> {buying ? "Opening checkout..." : "Buy now"}
        </button>
      </div>

      <button
        type="button"
        onClick={toggleWish}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-surface-soft hover:text-danger"
      >
        <Heart size={16} className={mounted && wishlisted ? "fill-danger text-danger" : ""} />
        {mounted && wishlisted ? "Saved to wishlist" : "Save to wishlist"}
      </button>

      <div className="text-xs leading-5 text-muted">
        Cash on delivery available. Free shipping on orders above {formatCurrency(999)}.
      </div>
    </div>
  );
}
