"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="ambient-store-bg grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-lg border-y border-line py-10 text-center">
        <div className="tone-danger mx-auto grid h-14 w-14 place-items-center rounded-2xl">
          <AlertTriangle size={24} />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-ink">Something interrupted the workspace</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          The page could not be rendered. Your cart and account are safe — try again or return to the storefront.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset} className={buttonStyles("primary")}>
            <RotateCcw size={15} /> Try again
          </button>
          <Link href="/" className={buttonStyles("outline")}>Back to home</Link>
        </div>
      </div>
    </div>
  );
}
