import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  basePath,
  params = {},
}: {
  page: number;
  totalPages: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    search.set("page", String(target));
    return `${basePath}?${search.toString()}`;
  };

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (value) => value === 1 || value === totalPages || Math.abs(value - page) <= 1,
  );

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="Pagination">
      <Link
        href={href(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(
          "grid h-9 w-9 place-items-center rounded-xl border border-line-strong bg-elevated text-muted backdrop-blur-md transition hover:border-brand hover:text-brand",
          page === 1 && "pointer-events-none opacity-40",
        )}
      >
        <ChevronLeft size={16} />
      </Link>
      {pages.map((value, index) => (
        <span key={value} className="flex items-center gap-1.5">
          {index > 0 && value - pages[index - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <Link
            href={href(value)}
            className={cn(
              "grid h-9 min-w-9 place-items-center rounded-xl border px-2.5 text-sm font-semibold backdrop-blur-md transition",
              value === page
                ? "border-brand bg-brand text-on-brand"
                : "border-line-strong bg-elevated text-muted hover:border-brand hover:text-brand",
            )}
          >
            {value}
          </Link>
        </span>
      ))}
      <Link
        href={href(Math.min(totalPages, page + 1))}
        aria-disabled={page === totalPages}
        className={cn(
          "grid h-9 w-9 place-items-center rounded-xl border border-line-strong bg-elevated text-muted backdrop-blur-md transition hover:border-brand hover:text-brand",
          page === totalPages && "pointer-events-none opacity-40",
        )}
      >
        <ChevronRight size={16} />
      </Link>
    </nav>
  );
}
