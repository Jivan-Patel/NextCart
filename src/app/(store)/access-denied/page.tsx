import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Access denied",
  description: "You do not have permission to view this area of NextCart.",
};

export default function AccessDeniedPage() {
  return (
    <div className="mx-auto max-w-2xl py-16">
      <div className="flex items-center gap-3">
        <span className="tone-danger grid h-11 w-11 place-items-center rounded-xl">
          <Lock size={20} />
        </span>
        <p className="eyebrow">403 — Restricted</p>
      </div>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
        You do not have access to this area.
      </h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        This section is reserved for authorised accounts. If you believe this is a mistake, sign in with the correct account or return to the public storefront.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/" className={buttonStyles("primary", "lg")}>
          Back to store <ArrowRight size={16} />
        </Link>
        <Link href="/login" className={buttonStyles("outline", "lg")}>
          Go to login
        </Link>
      </div>
      <div className="mt-8 flex items-start gap-3 border-t border-line pt-5">
        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-brand" />
        <p className="text-xs leading-6 text-muted">
          Public pages, your cart and product browsing remain available to everyone. Account and admin sections require the correct role.
        </p>
      </div>
    </div>
  );
}
