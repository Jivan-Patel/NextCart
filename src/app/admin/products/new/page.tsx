import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdminPage } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New product",
  description: "Create a new product in the NextCart catalog.",
};

export default async function AdminNewProductPage() {
  await requireAdminPage("/admin/products/new");

  return (
    <div className="space-y-6">
      <header className="animate-fade-up border-b border-line pb-5">
        <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-brand-strong">
          <ArrowLeft size={15} />
          Products
        </Link>
        <p className="eyebrow mt-4">Catalog control</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">New product</h1>
        <p className="mt-1 text-sm text-muted">Add a sellable record with images, variants, pricing, and stock.</p>
      </header>

      <ProductForm />
    </div>
  );
}
