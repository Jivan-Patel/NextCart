import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ChevronRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import { SectionHeading } from "@/components/ui/section-heading";
import { AddToCartPanel } from "@/components/store/add-to-cart-panel";
import { ProductCard } from "@/components/store/product-card";
import { ProductGallery } from "@/components/store/product-gallery";
import { ReviewsSection } from "@/components/store/reviews-section";
import { getAuthUser } from "@/lib/auth-helpers";
import {
  getProductByIdentifier,
  getRelatedProducts,
  getStaticProductIds,
} from "@/lib/services/product.service";
import { canReviewProduct, listReviews } from "@/lib/services/review.service";
import { formatCurrency } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export const revalidate = 3600;

export async function generateStaticParams() {
  const ids = await getStaticProductIds();
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductByIdentifier(id);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images.slice(0, 1),
    },
  };
}

async function RelatedProducts({ product }: { product: ProductDTO }) {
  const related = await getRelatedProducts(product, 4);
  if (!related.length) return null;

  return (
    <section className="mt-12">
      <SectionHeading
        eyebrow="More like this"
        title="Related products"
        description={`Other customer favourites in ${product.category}.`}
      />
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {related.map((item) => (
          <ProductCard key={item.id} product={item} layout="horizontal" />
        ))}
      </div>
    </section>
  );
}

function ReviewFallback() {
  return (
    <div className="mt-12">
      <div className="skeleton h-3 w-28 rounded" />
      <div className="skeleton mt-3 h-8 w-72 rounded-lg" />
      <div className="surface-card mt-6 h-56" />
    </div>
  );
}

function RelatedFallback() {
  return (
    <div className="mt-12">
      <div className="skeleton h-3 w-28 rounded" />
      <div className="skeleton mt-3 h-8 w-64 rounded-lg" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="surface-card h-40" />
        ))}
      </div>
    </div>
  );
}

async function ProductReviews({ product }: { product: ProductDTO }) {
  const [user, reviews] = await Promise.all([getAuthUser(), listReviews(product.id)]);
  let canReview = false;
  if (user) {
    try {
      canReview = await canReviewProduct(user.id, product.id);
    } catch {
      canReview = false;
    }
  }

  return (
    <ReviewsSection
      productId={product.id}
      productSlug={product.slug}
      initialReviews={reviews}
      canReview={canReview}
    />
  );
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductByIdentifier(id);
  if (!product) notFound();

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: product.category, href: `/products?category=${encodeURIComponent(product.category)}` },
    {
      label: product.subCategory,
      href: `/products?category=${encodeURIComponent(product.category)}&subCategory=${encodeURIComponent(product.subCategory)}`,
    },
  ];

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="border-b border-line pb-3">
        <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
          {breadcrumbs.map((crumb) => (
            <li key={crumb.label} className="flex items-center gap-1">
              <Link href={crumb.href} className="transition hover:text-brand">{crumb.label}</Link>
              <ChevronRight size={13} className="text-line-strong" />
            </li>
          ))}
          <li className="max-w-[16rem] truncate font-semibold text-ink" aria-current="page">{product.name}</li>
        </ol>
      </nav>

      <div className="grid gap-10 xl:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-5 xl:sticky xl:top-6 xl:self-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="eyebrow">{product.brand}</p>
              {product.newArrival && <Badge tone="ochre">New arrival</Badge>}
              {product.featured && <Badge tone="brand">Featured</Badge>}
            </div>
            <h1 className="mt-3 text-balance text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Rating value={product.rating} count={product.numReviews} size={15} />
              <span className="text-xs text-muted">{product.category} / {product.subCategory}</span>
            </div>
          </div>

          <AddToCartPanel product={product} />

          <div className="grid gap-2.5 text-xs text-muted">
            <div className="flex items-center gap-2.5">
              <Truck size={15} className="shrink-0 text-brand" />
              <span><strong className="text-ink">Fast delivery</strong> · Tracked PAN India shipping</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={15} className="shrink-0 text-brand" />
              <span><strong className="text-ink">Cash on delivery</strong> · Pay at your doorstep</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw size={15} className="shrink-0 text-brand" />
              <span><strong className="text-ink">7-day returns</strong> · Easy post-delivery request</span>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <ProductGallery images={product.images} name={product.name} badge={product.badge} />

          <section className="mt-8 border-t border-line pt-8">
            <p className="eyebrow">Overview &amp; Specifications</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink">Built for everyday use</h2>
            <p className="mt-4 text-sm leading-7 text-muted">{product.description}</p>
            <dl className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">Brand</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{product.brand}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">Department</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{product.category} / {product.subCategory}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">Price</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{formatCurrency(product.price)}</dd>
              </div>
            </dl>
          </section>

          <Suspense fallback={<ReviewFallback />}>
            <ProductReviews product={product} />
          </Suspense>

          <Suspense fallback={<RelatedFallback />}>
            <RelatedProducts product={product} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
