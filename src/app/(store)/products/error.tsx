"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function ProductsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center border-y border-line p-8 text-center">
      <div className="tone-danger grid h-14 w-14 place-items-center rounded-2xl">
        <AlertTriangle size={24} />
      </div>
      <p className="eyebrow mt-6">Catalog unavailable</p>
      <h2 className="mt-2 text-2xl font-bold text-ink">We couldn&apos;t load the products</h2>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted">
        The catalog request did not complete. Retry the request or return to the storefront.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className={buttonStyles("primary")}>
          <RotateCcw size={15} /> Try again
        </button>
        <Link href="/" className={buttonStyles("outline")}>Back to home</Link>
      </div>
    </div>
  );
}
