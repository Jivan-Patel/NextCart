import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="ambient-store-bg grid min-h-[75vh] place-items-center px-6 text-center">
      <div className="max-w-lg border-y border-line py-12">
        <div className="tone-brand mx-auto grid h-16 w-16 place-items-center rounded-2xl">
          <Compass size={28} />
        </div>
        <p className="eyebrow mt-6">404 — Off the map</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">We couldn&apos;t find that page</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          The link may be outdated, or the item may have been removed from the catalog.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <Link href="/" className={buttonStyles("primary")}>Back to home</Link>
          <Link href="/products" className={buttonStyles("outline")}>Browse products</Link>
        </div>
      </div>
    </div>
  );
}
