"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const filters = [
  { value: "ALL", label: "All orders" },
  { value: "ACTIVE", label: "Active" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "RETURNS", label: "Returns" },
];

export function OrderFilters({ active }: { active: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const select = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "ALL") params.delete("filter");
    else params.set("filter", value);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter orders">
      {filters.map((filter) => (
        <button
          key={filter.value}
          type="button"
          onClick={() => select(filter.value)}
          aria-pressed={active === filter.value}
          className={cn(
            "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold backdrop-blur-md transition",
            active === filter.value
              ? "border-brand bg-brand text-on-brand shadow-[0_8px_18px_-8px_rgba(31,78,61,0.45)]"
              : "border-line-strong bg-elevated text-muted hover:border-brand hover:text-brand",
          )}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
