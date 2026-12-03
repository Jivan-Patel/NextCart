import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, Package, ShieldCheck, Truck } from "lucide-react";
import { Rating } from "@/components/ui/rating";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { ProductCard } from "@/components/store/product-card";
import { getFeaturedProducts, getFilterOptions, getNewArrivals } from "@/lib/services/product.service";
import { formatCurrency, slugify } from "@/lib/utils";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "NextCart — Curated essentials, clearly delivered",
  description:
    "Discover dependable everyday essentials across electronics, fashion, home and more. Transparent pricing, verified reviews and reliable delivery.",
};

function ArrivalsSkeleton() {
  return (
    <section className="grid gap-6 border-t border-line pt-10 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="skeleton h-3 w-20 rounded" />
        <div className="skeleton h-8 w-44 rounded-lg" />
        <div className="skeleton h-12 w-full rounded-lg" />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="space-y-3">
            <div className="skeleton aspect-[4/4.2] rounded-2xl" />
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </section>
  );
}

async function NewArrivalsBand() {
  const arrivals = await getNewArrivals(3);

  return (
    <section className="grid gap-8 border-t border-line pt-10 lg:grid-cols-[260px_minmax(0,1fr)]" aria-labelledby="new-arrivals-heading">
      <div className="flex flex-col justify-between">
        <div>
          <p className="eyebrow">Just landed</p>
          <h2 id="new-arrivals-heading" className="mt-2 text-2xl font-bold tracking-tight text-ink md:text-3xl">
            New arrivals
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Fresh additions across electronics, fashion, and home essentials.
          </p>
        </div>
        <Link href="/products?sort=newest" className={buttonStyles("outline", "md", "mt-6 w-fit")}>
          View all new <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        {arrivals.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [featured, facets] = await Promise.all([getFeaturedProducts(8), getFilterOptions()]);
  const heroProduct = featured[0];
  const miniShowcase = featured.slice(1, 3);
  const featuredRow = featured.slice(3, 7).length >= 4 ? featured.slice(3, 7) : featured.slice(0, 4);
  const productCount = facets.categories.reduce((sum, facet) => sum + facet.count, 0);

  return (
    <div className="space-y-12">
      <section className="grid items-center gap-8 border-b border-line pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div className="animate-fade-up">
          <p className="eyebrow">Curated Storefront · {productCount} Live Items</p>
          <h1 className="mt-4 max-w-xl text-balance text-4xl font-extrabold leading-[1.03] tracking-[-0.035em] text-ink md:text-5xl xl:text-[3.6rem]">
            Considered essentials for everyday living.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-muted md:text-base">
            Explore {facets.categories.length} departments from {facets.brands.length} makers, compare variants cleanly, and pay on delivery with 7-day returns.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/products" className={buttonStyles("primary", "lg")}>
              Browse catalog <ArrowRight size={16} />
            </Link>
            <Link href="/categories" className={buttonStyles("outline", "lg")}>
              Departments
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line pt-5 text-xs font-medium text-muted">
            <span className="inline-flex items-center gap-2">
              <Package size={15} className="text-brand" /> {productCount} active products
            </span>
            <span className="inline-flex items-center gap-2">
              <Truck size={15} className="text-brand" /> Free shipping over {formatCurrency(999)}
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={15} className="text-brand" /> Cash on delivery
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {heroProduct && (
            <Link
              href={`/products/${heroProduct.slug}`}
              className="group relative block aspect-[4/3] overflow-hidden rounded-3xl border border-white/80 bg-surface shadow-raised backdrop-blur-md"
            >
              {heroProduct.images[0] && (
                <Image
                  src={heroProduct.images[0]}
                  alt={heroProduct.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
              <div className="absolute right-4 top-4 rounded-full border border-white/35 bg-black/40 px-3.5 py-1.5 text-xs font-extrabold text-white backdrop-blur-md">
                {formatCurrency(heroProduct.price)}
              </div>
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 rounded-2xl border border-white/25 bg-black/40 p-4 text-white backdrop-blur-xl">
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-white/75">
                    Featured · {heroProduct.brand}
                  </p>
                  <p className="mt-0.5 truncate text-lg font-bold">{heroProduct.name}</p>
                  <Rating
                    value={heroProduct.rating}
                    count={heroProduct.numReviews}
                    size={12}
                    className="mt-1 [&_span]:text-white/90"
                  />
                </div>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/30 bg-white/15">
                  <ArrowUpRight size={15} />
                </span>
              </div>
            </Link>
          )}

          {miniShowcase.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {miniShowcase.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="group flex items-center gap-3 rounded-2xl border border-white/70 bg-surface p-2.5 backdrop-blur-md transition hover:border-brand hover:bg-elevated"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface-soft">
                    {item.images[0] && (
                      <Image
                        src={item.images[0]}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-ink group-hover:text-brand">{item.name}</p>
                    <p className="text-[0.6875rem] font-semibold text-muted">{formatCurrency(item.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4 border-b border-line pb-8 md:flex-row md:items-center md:justify-between" aria-labelledby="departments-heading">
        <div className="shrink-0">
          <h2 id="departments-heading" className="text-sm font-bold text-ink">Browse departments</h2>
          <p className="text-xs text-muted">{facets.categories.length} curated categories</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {facets.categories.map((category) => (
            <Link
              key={category.value}
              href={`/categories/${slugify(category.value)}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/75 bg-elevated px-3.5 py-1.5 text-xs font-semibold text-ink backdrop-blur-md transition hover:border-brand hover:text-brand"
            >
              <span>{category.value}</span>
              <span className="text-[0.65rem] text-muted">{category.count}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="Editors' selection"
          title="Featured products"
          description="Dependable everyday picks chosen for clarity, durability, and value."
          action={
            <Link href="/products" className={buttonStyles("outline", "sm")}>
              Shop all <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="mt-7 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {featuredRow.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <Suspense fallback={<ArrivalsSkeleton />}>
        <NewArrivalsBand />
      </Suspense>
    </div>
  );
}
