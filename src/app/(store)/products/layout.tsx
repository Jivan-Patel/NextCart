import { Suspense } from "react";
import { getFilterOptions } from "@/lib/services/product.service";
import { ProductFilters } from "@/components/store/product-filters";

export default async function ProductsLayout({ children }: { children: React.ReactNode }) {
  const facets = await getFilterOptions();

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_270px]">
      <div className="order-2 min-w-0 lg:order-1">{children}</div>
      <aside className="no-scrollbar order-1 lg:sticky lg:top-6 lg:order-2 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto lg:border-l lg:border-line lg:pl-6">
        <Suspense
          fallback={
            <div className="animate-pulse space-y-3">
              <div className="skeleton h-4 w-24 rounded" />
              <div className="skeleton h-9 w-full rounded-xl" />
              <div className="skeleton h-9 w-full rounded-xl" />
              <div className="skeleton h-9 w-full rounded-xl" />
            </div>
          }
        >
          <ProductFilters facets={facets} />
        </Suspense>
      </aside>
    </div>
  );
}
