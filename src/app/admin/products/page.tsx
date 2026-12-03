import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Boxes, Filter, Plus } from "lucide-react";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { ProductActions } from "@/components/admin/product-actions";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { Rating } from "@/components/ui/rating";
import { requireAdminPage } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { getFilterOptions, listProducts, serializeProduct } from "@/lib/services/product.service";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Product } from "@/models/Product";
import type { ProductDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products",
  description: "Manage catalog products, stock levels, and storefront visibility.",
};

const stateOptions = new Set(["ALL", "ACTIVE", "INACTIVE"]);
const limit = 12;

type ProductsPageProps = {
  searchParams: Promise<{
    state?: string | string[];
    category?: string | string[];
    search?: string | string[];
    page?: string | string[];
  }>;
};

type AdminProductPage = {
  items: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function listAdminProducts({
  state,
  category,
  search,
  page,
}: {
  state: string;
  category: string;
  search: string;
  page: number;
}): Promise<AdminProductPage> {
  const query: Record<string, unknown> = {};
  if (state === "ACTIVE") query.isActive = true;
  if (state === "INACTIVE") query.isActive = false;
  if (category) {
    query.category = new RegExp(`^${escapeRegex(category)}$`, "i");
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { name: pattern },
      { slug: pattern },
      { brand: pattern },
      { category: pattern },
      { subCategory: pattern },
      { "variants.sku": pattern },
    ];
  }

  try {
    await connectToDatabase();
    const [docs, total] = await Promise.all([
      Product.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ]);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      items: (docs as unknown as Parameters<typeof serializeProduct>[0][]).map(serializeProduct),
      total,
      page: Math.min(page, totalPages),
      totalPages,
    };
  } catch {
    if (state === "INACTIVE") {
      return { items: [], total: 0, page: 1, totalPages: 1 };
    }
    const fallback = await listProducts({
      category: category || undefined,
      search,
      page,
      limit,
    });
    return { items: fallback.items, total: fallback.total, page: fallback.page, totalPages: fallback.totalPages };
  }
}

export default async function AdminProductsPage({ searchParams }: ProductsPageProps) {
  await requireAdminPage("/admin/products");
  const params = await searchParams;
  const requestedState = typeof params.state === "string" ? params.state.toUpperCase() : "ALL";
  const state = stateOptions.has(requestedState) ? requestedState : "ALL";
  const category = typeof params.category === "string" ? params.category.trim() : "";
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const requestedPage = typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [result, facets] = await Promise.all([
    listAdminProducts({ state, category, search, page }),
    getFilterOptions(),
  ]);

  const columns: AdminTableColumn<ProductDTO>[] = [
    {
      key: "product",
      label: "Product",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded border border-line bg-surface">
            <Image
              src={row.images[0] || "/images/logo.svg"}
              alt={row.name}
              fill
              unoptimized
              sizes="40px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{row.name}</p>
            <p className="truncate font-mono text-[0.625rem] text-muted">{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.category}</p>
          <p className="text-[0.6875rem] text-muted">{row.subCategory}</p>
        </div>
      ),
    },
    { key: "price", label: "Price", align: "right", render: (row) => <span className="font-bold text-ink">{formatCurrency(row.price)}</span> },
    {
      key: "stock",
      label: "Stock",
      align: "center",
      render: (row) => (
        <span className={`font-bold ${row.stock === 0 ? "text-danger" : row.stock <= 5 ? "text-warning" : "text-ink"}`}>
          {row.stock}
        </span>
      ),
    },
    {
      key: "rating",
      label: "Rating",
      render: (row) => <Rating value={row.rating} count={row.numReviews} size={12} />,
    },
    {
      key: "state",
      label: "State",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          <Badge tone={row.isActive ? "success" : "neutral"}>{row.isActive ? "Active" : "Inactive"}</Badge>
          {row.featured && <Badge tone="brand">Featured</Badge>}
          {row.newArrival && <Badge tone="ochre">New</Badge>}
        </div>
      ),
    },
    { key: "updated", label: "Updated", render: (row) => formatDate(row.updatedAt) },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (row) => (
        <div className="flex flex-col items-end gap-1">
          <Link href={`/admin/products/${row.id}/edit`} className={buttonStyles("outline", "sm")}>
            Edit
          </Link>
          <ProductActions id={row.id} name={row.name} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <header className="animate-fade-up flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Catalog control</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Products</h1>
          <p className="mt-1 text-sm text-muted">{result.total} {result.total === 1 ? "product" : "products"} in the current view.</p>
        </div>
        <Link href="/admin/products/new" className={buttonStyles("primary", "md")}>
          <Plus size={15} />
          New product
        </Link>
      </header>

      <form method="get" className="animate-fade-up flex flex-wrap items-end gap-3 border-b border-line pb-5" role="search">
        <div className="min-w-[10rem] flex-1">
          <label htmlFor="product-state-filter" className="field-label">State</label>
          <select id="product-state-filter" name="state" defaultValue={state} className="field-base h-9 py-1">
            <option value="ALL">All products</option>
            <option value="ACTIVE">Active only</option>
            <option value="INACTIVE">Inactive only</option>
          </select>
        </div>
        <div className="min-w-[10rem] flex-1">
          <label htmlFor="product-category-filter" className="field-label">Category</label>
          <select id="product-category-filter" name="category" defaultValue={category} className="field-base h-9 py-1">
            <option value="">All categories</option>
            {facets.categories.map((facet) => (
              <option key={facet.value} value={facet.value}>
                {facet.value} ({facet.count})
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[14rem] flex-[2]">
          <label htmlFor="product-search" className="field-label">Search</label>
          <input
            id="product-search"
            name="search"
            defaultValue={search}
            placeholder="Name, SKU, brand, or category"
            className="field-base h-9 py-1"
          />
        </div>
        <button type="submit" className={buttonStyles("primary", "md")}>
          <Filter size={15} />
          Apply
        </button>
        {(state !== "ALL" || category || search) && (
          <Link href="/admin/products" className={buttonStyles("ghost", "md")}>
            Clear
          </Link>
        )}
      </form>

      <section className="animate-fade-up overflow-hidden rounded-2xl border border-line bg-elevated/60 backdrop-blur-md" aria-labelledby="catalog-products-title">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <p className="eyebrow">Inventory</p>
            <h2 id="catalog-products-title" className="mt-1 text-base font-bold text-ink">Product register</h2>
          </div>
          <Boxes size={18} className="text-brand-strong" />
        </div>
        <AdminTable columns={columns} rows={result.items} rowKey={(row) => row.id} empty="No products match the current filters." caption="Product register" />
      </section>

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        basePath="/admin/products"
        params={{ state: state === "ALL" ? undefined : state, category: category || undefined, search }}
      />
    </div>
  );
}
