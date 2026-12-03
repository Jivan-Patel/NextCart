"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function AccountError({
  error,
  retry,
  reset,
}: {
  error: Error & { digest?: string };
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const recover = () => {
    if (retry) retry();
    else reset?.();
  };

  return (
    <div className="grid min-h-[60vh] place-items-center px-4 py-10 text-center">
      <div className="w-full max-w-lg border-y border-line py-10">
        <div className="tone-danger mx-auto grid h-14 w-14 place-items-center rounded-2xl">
          <AlertTriangle size={24} />
        </div>
        <p className="eyebrow mt-6">Account workspace</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">We could not load this section</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          The request may have been interrupted. Try again, or return to your orders.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={recover} className={buttonStyles("primary")}>
            <RotateCcw size={15} /> Try again
          </button>
          <Link href="/orders" className={buttonStyles("outline")}>
            Back to orders
          </Link>
        </div>
      </div>
    </div>
  );
}
