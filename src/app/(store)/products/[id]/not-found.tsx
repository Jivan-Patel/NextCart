import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="surface-card flex min-h-[60vh] flex-col items-center justify-center p-8 text-center">
      <div className="tone-brand grid h-16 w-16 place-items-center rounded-2xl">
        <PackageSearch size={28} />
      </div>
      <p className="eyebrow mt-6">Product not found</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">This item is no longer available</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted">
        The product may have been removed or the link may be incomplete. Explore the current catalog instead.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/products" className={buttonStyles("primary")}>Browse products</Link>
        <Link href="/" className={buttonStyles("outline")}>Back to home</Link>
      </div>
    </div>
  );
}
