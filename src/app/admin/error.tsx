"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function AdminError({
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
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="w-full max-w-lg border-y border-line py-10 text-center">
        <div className="tone-danger mx-auto grid h-14 w-14 place-items-center rounded-2xl">
          <AlertTriangle size={24} />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-ink">The command center hit a snag</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          This view could not be loaded. Your storefront and customer data are safe — retry the request or return to the dashboard.
        </p>
        {error.digest && <p className="mt-3 font-mono text-xs text-muted">Reference: {error.digest}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className={buttonStyles("primary")}>
            <RotateCcw size={15} /> Try again
          </button>
          <Link href="/admin" className={buttonStyles("outline")}>
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
