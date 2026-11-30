import Link from "next/link";
import { ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="ambient-store-bg flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="surface-card w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-line bg-surface px-6 py-4">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-elevated px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            <ArrowLeft size={13} /> Storefront
          </Link>
        </div>

        <div className="animate-fade-up p-6 sm:p-9">{children}</div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-6 py-3.5 text-[0.6875rem] font-medium text-muted">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-brand" /> Protected access
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Truck size={13} className="text-brand" /> Cash on delivery · PAN India
          </span>
        </div>
      </div>
    </main>
  );
}
