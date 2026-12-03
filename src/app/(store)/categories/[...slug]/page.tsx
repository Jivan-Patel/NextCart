import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ProductCard } from "@/components/store/product-card";
import { getFilterOptions, listProducts } from "@/lib/services/product.service";
import { slugify } from "@/lib/utils";

export const revalidate = 300;

type CategoryParams = Promise<{ slug: string[] }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function findBySlug(values: { value: string }[], segment: string) {
  const target = safeDecode(segment).toLowerCase();
  return values.find((item) => slugify(item.value) === target || item.value.toLowerCase() === target);
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function positiveInteger(value: string | string[] | undefined) {
  const parsed = Number(first(value) ?? "1");
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

const allowedSorts = new Set(["newest", "price-asc", "price-desc", "rating", "name"]);

function normalizeSort(value: string | string[] | undefined) {
  const raw = first(value);
  return raw && allowedSorts.has(raw) ? raw : "newest";
}

export async function generateMetadata({ params }: { params: CategoryParams }): Promise<Metadata> {
  const { slug } = await params;
  const facets = await getFilterOptions();
  const category = findBySlug(facets.categories, slug[0] ?? "");
  const subCategory = slug[1] ? findBySlug(facets.subCategories, slug[1]) : undefined;

  if (!category) return { title: "Category not found" };

  return {
    title: subCategory ? `${category.value} / ${subCategory.value}` : category.value,
    description: `Browse ${subCategory ? `${subCategory.value} in ${category.value}` : category.value} products from NextCart.`,
  };
}

export default async function CategoryProductsPage({ params, searchParams }: { params: CategoryParams; searchParams: SearchParams }) {
  const [{ slug }, resolved] = await Promise.all([params, searchParams]);
  const facets = await getFilterOptions();
  const category = findBySlug(facets.categories, slug[0] ?? "");
  if (!category) notFound();

  const requestedSubCategory = slug[1] ? findBySlug(facets.subCategories, slug[1]) : undefined;
  if (slug[1] && !requestedSubCategory) notFound();

  const page = positiveInteger(resolved.page);
  const sort = normalizeSort(resolved.sort);
  const result = await listProducts({
    category: category.value,
    subCategory: requestedSubCategory?.value,
    page,
    limit: 12,
    sort,
  });

  const basePath = `/categories/${slug.map((segment) => encodeURIComponent(segment)).join("/")}`;
  const paginationParams: Record<string, string | undefined> = {
    sort: sort === "newest" ? undefined : sort,
  };

  return (
    <div>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
          <li className="flex items-center gap-1">
            <Link href="/" className="transition hover:text-brand-strong">Home</Link>
            <ChevronRight size={13} className="text-line-strong" />
          </li>
          <li className="flex items-center gap-1">
            <Link href="/categories" className="transition hover:text-brand-strong">Categories</Link>
            <ChevronRight size={13} className="text-line-strong" />
          </li>
          <li className="flex items-center gap-1">
            <Link href={`/categories/${slugify(category.value)}`} className="transition hover:text-brand-strong">
              {category.value}
            </Link>
            {requestedSubCategory && <ChevronRight size={13} className="text-line-strong" />}
          </li>
          {requestedSubCategory && (
            <li className="font-semibold text-ink" aria-current="page">{requestedSubCategory.value}</li>
          )}
        </ol>
      </nav>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{requestedSubCategory ? category.value : "Category"}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink md:text-4xl">
            {requestedSubCategory?.value ?? category.value}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {result.total} product{result.total === 1 ? "" : "s"}
            {result.totalPages > 1 ? ` · page ${result.page} of ${result.totalPages}` : ""}
          </p>
        </div>
        <Link href="/products" className="text-xs font-semibold text-brand-strong hover:underline">
          Browse all products
        </Link>
      </div>

      {result.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Nothing here yet"
            description="This category has no active products right now. Explore the full catalog for similar options."
            actionLabel="Browse products"
            actionHref="/products"
          />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {result.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="mt-12">
            <Pagination page={result.page} totalPages={result.totalPages} basePath={basePath} params={paginationParams} />
          </div>
        </>
      )}
    </div>
  );
}
