import type { Metadata } from "next";
import Link from "next/link";
import { X } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ProductCard } from "@/components/store/product-card";
import { ProductSort } from "@/components/store/product-filters";
import { listProducts } from "@/lib/services/product.service";
import { formatCurrency } from "@/lib/utils";
import type { ProductFilters as ProductFilterValues } from "@/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Shop all products",
  description: "Filter, sort and search the full NextCart catalog.",
};

type SearchParams = Record<string, string | string[] | undefined>;
const allowedSorts = new Set(["newest", "price-asc", "price-desc", "rating", "name"]);

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function positiveInteger(value: string | string[] | undefined) {
  const parsed = Number(first(value) ?? "1");
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function nonNegativeNumber(value: string | string[] | undefined) {
  const raw = first(value);
  if (!raw || raw.trim() === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function hrefWithout(source: SearchParams, key: string) {
  const params = new URLSearchParams();
  for (const [name, raw] of Object.entries(source)) {
    const value = first(raw);
    if (name !== key && value) params.set(name, value);
  }
  params.delete("page");
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolved = await searchParams;
  const search = first(resolved.search)?.trim() || undefined;
  const category = first(resolved.category) || undefined;
  const subCategory = first(resolved.subCategory) || undefined;
  const brand = first(resolved.brand) || undefined;
  const requestedSort = first(resolved.sort);
  const sort = requestedSort && allowedSorts.has(requestedSort) ? requestedSort : "newest";
  const minPrice = nonNegativeNumber(resolved.minPrice);
  const maxPrice = nonNegativeNumber(resolved.maxPrice);
  const page = positiveInteger(resolved.page);

  const filters: ProductFilterValues = {
    search,
    category,
    subCategory,
    brand,
    sort,
    page,
    limit: 12,
    minPrice,
    maxPrice,
  };
  const result = await listProducts(filters);

  const activeFilters: { key: string; label: string }[] = [];
  if (search) activeFilters.push({ key: "search", label: `Search: ${search}` });
  if (category) activeFilters.push({ key: "category", label: category });
  if (subCategory) activeFilters.push({ key: "subCategory", label: subCategory });
  if (brand) activeFilters.push({ key: "brand", label: brand });
  if (minPrice !== undefined) activeFilters.push({ key: "minPrice", label: `Min ${formatCurrency(minPrice)}` });
  if (maxPrice !== undefined) activeFilters.push({ key: "maxPrice", label: `Max ${formatCurrency(maxPrice)}` });

  const paginationParams: Record<string, string | undefined> = {};
  for (const [name, raw] of Object.entries(resolved)) {
    if (name !== "page") paginationParams[name] = first(raw);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink md:text-4xl">All products</h1>
          <p className="mt-1 text-xs text-muted">
            {result.total} product{result.total === 1 ? "" : "s"} found
            {result.totalPages > 1 ? ` · page ${result.page} of ${result.totalPages}` : ""}
          </p>
        </div>
        <ProductSort />
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-4">
          <span className="text-xs font-semibold text-muted">Active filters</span>
          {activeFilters.map((filter) => (
            <Link
              key={filter.key}
              href={hrefWithout(resolved, filter.key)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1 text-xs font-semibold text-ink backdrop-blur-md transition hover:border-brand hover:text-brand"
            >
              {filter.label}
              <X size={13} />
            </Link>
          ))}
          <Link href="/products" className="ml-auto text-xs font-semibold text-brand hover:underline">
            Clear all
          </Link>
        </div>
      )}

      {result.items.length === 0 ? (
        <EmptyState
          title="No products match those filters"
          description="Try removing a filter or broadening the price range to see more of the catalog."
          actionLabel="Reset filters"
          actionHref="/products"
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {result.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="pt-4">
            <Pagination page={result.page} totalPages={result.totalPages} basePath="/products" params={paginationParams} />
          </div>
        </>
      )}
    </div>
  );
}
