"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useClientHydrated } from "@/hooks/use-cart-sync";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { formatCurrency } from "@/lib/utils";

export function WishlistView() {
  const hydrated = useClientHydrated();
  const items = useWishlistStore((state) => state.items);
  const removeItem = useWishlistStore((state) => state.removeItem);

  if (!hydrated) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="space-y-3">
            <div className="skeleton aspect-[4/3] rounded-2xl" />
            <div className="skeleton h-4 w-2/3 rounded" />
            <div className="skeleton h-3 w-1/3 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        description="Save products you love while you browse, then come back here when you are ready to buy."
        actionLabel="Explore products"
        actionHref="/products"
        icon={<Heart size={24} />}
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <article key={item.id} className="group flex flex-col">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/75 bg-surface shadow-subtle backdrop-blur-md">
            <Link href={`/products/${item.slug}`} className="relative block h-full w-full">
              <Image
                src={item.image || "/images/logo.svg"}
                alt={item.name}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
            </Link>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              aria-label={`Remove ${item.name} from wishlist`}
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/70 bg-white/80 text-muted backdrop-blur-md transition hover:border-danger hover:text-danger"
            >
              <Trash2 size={14} />
            </button>
          </div>

          <div className="flex items-baseline justify-between gap-3 px-1 pt-3">
            <Link
              href={`/products/${item.slug}`}
              className="truncate text-sm font-bold text-ink transition hover:text-brand"
            >
              {item.name}
            </Link>
            <span className="shrink-0 text-sm font-extrabold tracking-tight text-ink">
              {formatCurrency(item.price)}
            </span>
          </div>

          <div className="mt-2 px-1">
            <Link href={`/products/${item.slug}`} className={buttonStyles("outline", "sm", "w-full")}>
              View product
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
