"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Heart, Plus, Star } from "lucide-react";
import { useClientHydrated } from "@/hooks/use-cart-sync";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { formatCurrency } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export function ProductCard({
  product,
  layout = "vertical",
}: {
  product: ProductDTO;
  layout?: "vertical" | "horizontal";
}) {
  const addItem = useCartStore((state) => state.addItem);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const wishlisted = useWishlistStore((state) => state.items.some((item) => item.id === product.id));
  const mounted = useClientHydrated();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const handleAdd = () => {
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      variant: product.variants[0]?.label ?? "Standard",
      quantity: 1,
      stock: product.stock,
    });
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  const wishlistButton = (
    <button
      type="button"
      onClick={() =>
        toggleWishlist({
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images[0] ?? "",
        })
      }
      aria-label={mounted && wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/70 bg-white/70 text-ink shadow-sm backdrop-blur-md transition hover:scale-105 hover:border-brand hover:text-brand"
    >
      <Heart size={14} className={mounted && wishlisted ? "fill-danger text-danger" : ""} />
    </button>
  );

  if (layout === "horizontal") {
    return (
      <article className="group grid gap-4 border-b border-line py-4 sm:grid-cols-[140px_minmax(0,1fr)]">
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-[4/3] overflow-hidden rounded-2xl border border-white/75 bg-surface backdrop-blur-md"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, 160px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          />
        </Link>

        <div className="flex min-w-0 flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">
                {product.brand} · {product.subCategory}
              </span>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                  <Star size={12} className="fill-brand-warm text-brand-warm" />
                  {product.rating.toFixed(1)}
                </span>
                {wishlistButton}
              </div>
            </div>
            <Link
              href={`/products/${product.slug}`}
              className="mt-1.5 block truncate text-sm font-bold text-ink transition hover:text-brand"
            >
              {product.name}
            </Link>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{product.description}</p>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-base font-extrabold tracking-tight text-ink">{formatCurrency(product.price)}</p>
            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-elevated px-3.5 text-xs font-semibold text-ink backdrop-blur-md transition hover:border-brand hover:bg-brand hover:text-on-brand disabled:opacity-50"
              aria-label={`Add ${product.name} to cart`}
            >
              {added ? <Check size={13} /> : <Plus size={13} />}
              {added ? "Added" : product.stock <= 0 ? "Sold out" : "Add"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl border border-white/75 bg-surface shadow-subtle backdrop-blur-md transition-all duration-300 group-hover:border-brand/45 group-hover:shadow-raised">
        <Link href={`/products/${product.slug}`} className="relative block h-full w-full">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {product.badge && (
              <Badge tone="ochre" className="border-white/70 bg-white/75 shadow-sm">
                {product.badge}
              </Badge>
            )}
            {product.stock <= 0 && (
              <Badge tone="danger" className="bg-white/85 shadow-sm">
                Sold out
              </Badge>
            )}
            {product.stock > 0 && product.stock <= 5 && (
              <Badge tone="warning" className="bg-white/85 shadow-sm">
                {product.stock} left
              </Badge>
            )}
          </div>
          <div className="pointer-events-auto">{wishlistButton}</div>
        </div>

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/65 bg-white/70 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-ink backdrop-blur-md">
            {product.variants.length ? `${product.variants.length} variants` : "Standard"}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock <= 0}
            className="pointer-events-auto inline-flex h-8 items-center gap-1 rounded-full border border-white/75 bg-white/80 px-3 text-xs font-bold text-ink shadow-sm backdrop-blur-md transition hover:border-brand hover:bg-brand hover:text-on-brand disabled:opacity-50"
            aria-label={`Add ${product.name} to cart`}
          >
            {added ? <Check size={13} /> : <Plus size={13} />}
            {added ? "Added" : "Add"}
          </button>
        </div>
      </div>

      <div className="px-1 pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <Link
            href={`/products/${product.slug}`}
            className="truncate text-sm font-bold text-ink transition hover:text-brand"
          >
            {product.name}
          </Link>
          <span className="shrink-0 text-sm font-extrabold tracking-tight text-ink">
            {formatCurrency(product.price)}
          </span>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted">
          <span className="truncate">{product.brand} · {product.subCategory}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-ink">
            <Star size={11} className="fill-brand-warm text-brand-warm" />
            {product.rating.toFixed(1)}
            <span className="font-normal text-muted">({product.numReviews})</span>
          </span>
        </div>
      </div>
    </article>
  );
}
