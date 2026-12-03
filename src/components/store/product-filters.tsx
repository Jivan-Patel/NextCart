"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import type { ProductPage } from "@/types";

type Facets = ProductPage["facets"];

function makeParams(source: ReturnType<typeof useSearchParams>) {
  return new URLSearchParams(source.toString());
}

function pushParams(router: ReturnType<typeof useRouter>, params: URLSearchParams) {
  const query = params.toString();
  router.push(query ? `/products?${query}` : "/products");
}

export function ProductFilters({ facets }: { facets: Facets }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";

  const setParam = (key: string, value: string) => {
    const params = makeParams(searchParams);
    const trimmed = value.trim();
    if (trimmed) params.set(key, trimmed);
    else params.delete(key);
    params.delete("page");
    pushParams(router, params);
  };

  const clear = () => {
    router.push("/products");
  };

  const content = (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-brand-strong" />
          <p className="text-sm font-bold text-ink">Filters</p>
        </div>
        <button type="button" onClick={clear} className="text-xs font-semibold text-muted transition hover:text-brand-strong">
          Clear all
        </button>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setParam("search", String(data.get("search") ?? ""));
        }}
      >
        <label className="block">
          <span className="field-label">Search</span>
          <span className="relative block">
            <input
              key={`search-${search}`}
              name="search"
              defaultValue={search}
              placeholder="Name, brand, category"
              className="field-base pr-10"
            />
            <button
              type="submit"
              aria-label="Apply search"
              className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted transition hover:bg-surface hover:text-brand-strong"
            >
              <Search size={15} />
            </button>
          </span>
        </label>
      </form>

      <label className="block">
        <span className="field-label">Category</span>
        <select className="field-base" value={searchParams.get("category") ?? ""} onChange={(event) => setParam("category", event.target.value)}>
          <option value="">All categories</option>
          {facets.categories.map((facet) => (
            <option key={facet.value} value={facet.value}>
              {facet.value} ({facet.count})
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="field-label">Subcategory</span>
        <select className="field-base" value={searchParams.get("subCategory") ?? ""} onChange={(event) => setParam("subCategory", event.target.value)}>
          <option value="">All subcategories</option>
          {facets.subCategories.map((facet) => (
            <option key={facet.value} value={facet.value}>
              {facet.value} ({facet.count})
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="field-label">Brand</span>
        <select className="field-base" value={searchParams.get("brand") ?? ""} onChange={(event) => setParam("brand", event.target.value)}>
          <option value="">All brands</option>
          {facets.brands.map((facet) => (
            <option key={facet.value} value={facet.value}>
              {facet.value} ({facet.count})
            </option>
          ))}
        </select>
      </label>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const rawMin = String(data.get("minPrice") ?? "");
          const rawMax = String(data.get("maxPrice") ?? "");
          const params = makeParams(searchParams);
          const min = Number(rawMin);
          const max = Number(rawMax);
          if (rawMin.trim() && Number.isFinite(min) && min >= 0) params.set("minPrice", String(min));
          else params.delete("minPrice");
          if (rawMax.trim() && Number.isFinite(max) && max >= 0) params.set("maxPrice", String(max));
          else params.delete("maxPrice");
          params.delete("page");
          pushParams(router, params);
        }}
      >
        <span className="field-label">Price range</span>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="sr-only">Minimum price</span>
            <input
              key={`min-${minPrice}`}
              name="minPrice"
              type="number"
              min={0}
              defaultValue={minPrice}
              placeholder="Min"
              className="field-base"
            />
          </label>
          <label className="block">
            <span className="sr-only">Maximum price</span>
            <input
              key={`max-${maxPrice}`}
              name="maxPrice"
              type="number"
              min={0}
              defaultValue={maxPrice}
              placeholder="Max"
              className="field-base"
            />
          </label>
        </div>
        <button type="submit" className={buttonStyles("outline", "sm", "mt-2 w-full")}>
          Apply price
        </button>
      </form>

      <div className="rounded-lg border border-line bg-surface p-3">
        <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">Catalog range</p>
        <p className="mt-1 text-xs text-ink">
          {facets.priceRange.min.toLocaleString("en-IN")} – {facets.priceRange.max.toLocaleString("en-IN")}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <details className="mb-6 border-b border-line pb-4 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm font-bold text-ink">
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-brand" /> Filters
          </span>
          <span className="text-xs font-medium text-muted">Tap to expand</span>
        </summary>
        <div className="pt-4">{content}</div>
      </details>
      <div className="hidden lg:block">{content}</div>
    </>
  );
}

export function ProductSort() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const value = searchParams.get("sort") ?? "newest";

  const changeSort = (next: string) => {
    const params = makeParams(searchParams);
    if (next && next !== "newest") params.set("sort", next);
    else params.delete("sort");
    params.delete("page");
    pushParams(router, params);
  };

  return (
    <label className="inline-flex items-center gap-2 text-xs font-semibold text-muted">
      Sort by
      <select
        aria-label="Sort products"
        value={value}
        onChange={(event) => changeSort(event.target.value)}
        className="field-base h-9 w-auto min-w-36 py-0 pr-8 text-xs font-semibold text-ink"
      >
        <option value="newest">Newest first</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="rating">Top rated</option>
        <option value="name">Name A–Z</option>
      </select>
    </label>
  );
}

export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated px-3 py-1.5 text-xs font-semibold text-ink">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove ${label} filter`} className="text-muted transition hover:text-danger">
        <X size={13} />
      </button>
    </span>
  );
}
