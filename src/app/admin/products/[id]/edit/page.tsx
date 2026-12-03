import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdminPage } from "@/lib/auth-helpers";
import { getProductByIdentifier } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit product",
  description: "Edit a product in the NextCart catalog.",
};

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminEditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  await requireAdminPage(`/admin/products/${id}/edit`);
  const product = await getProductByIdentifier(id);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <header className="animate-fade-up border-b border-line pb-5">
        <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-brand-strong">
          <ArrowLeft size={15} />
          Products
        </Link>
        <p className="eyebrow mt-4">Catalog control</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Edit product</h1>
        <p className="mt-1 text-sm text-muted">Update {product.name} without losing its order history.</p>
      </header>

      <ProductForm product={product} productId={product.id} />
    </div>
  );
}
