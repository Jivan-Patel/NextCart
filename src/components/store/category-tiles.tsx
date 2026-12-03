import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import rawProducts from "../../../data/product.json";
import { slugify } from "@/lib/utils";
import type { ProductPage } from "@/types";

export function CategoryTiles({
  facets,
  limit = 8,
}: {
  facets?: ProductPage["facets"];
  limit?: number;
  layout?: "grid" | "strip";
}) {
  const derived = new Map<string, number>();
  for (const product of rawProducts) {
    derived.set(product.category, (derived.get(product.category) ?? 0) + 1);
  }

  const categories = (
    facets?.categories?.length
      ? facets.categories
      : [...derived.entries()].map(([value, count]) => ({ value, count }))
  ).slice(0, limit);

  return (
    <div className="divide-y divide-line border-y border-line">
      {categories.map((category, index) => {
        const products = rawProducts.filter((product) => product.category === category.value);
        const image =
          products.find((product) => product.images.length > 0)?.images[0] ??
          rawProducts[0]?.images[0] ??
          "";
        const subCategories = [...new Set(products.map((product) => product.subCategory))];
        const href = `/categories/${slugify(category.value)}`;

        return (
          <Link
            key={category.value}
            href={href}
            className="group flex flex-wrap items-center gap-4 py-4 transition hover:bg-surface/40 sm:flex-nowrap sm:px-2"
          >
            <span className="w-8 shrink-0 font-mono text-xs font-bold text-brand">
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/75 bg-surface backdrop-blur-md">
              {image && (
                <Image
                  src={image}
                  alt={`${category.value} collection`}
                  fill
                  sizes="80px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2.5">
                <h3 className="text-lg font-bold tracking-tight text-ink transition group-hover:text-brand">
                  {category.value}
                </h3>
                <span className="text-xs font-medium text-muted">{category.count} items</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                {subCategories.map((subCategory) => (
                  <span key={subCategory}>{subCategory}</span>
                ))}
              </div>
            </div>

            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong bg-surface text-muted backdrop-blur-md transition group-hover:border-brand group-hover:bg-brand group-hover:text-on-brand">
              <ArrowUpRight size={15} />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
