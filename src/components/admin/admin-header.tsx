"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export function AdminHeader({
  operator,
}: {
  operator: { name?: string | null; email?: string | null; role: "USER" | "ADMIN" };
}) {
  const router = useRouter();
  const [scope, setScope] = useState("orders");
  const [search, setSearch] = useState("");
  const initials = (operator.name ?? "AD").slice(0, 2).toUpperCase();

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = search.trim();
    router.push(`/admin/${scope}${term ? `?search=${encodeURIComponent(term)}` : ""}`);
  };

  return (
    <div className="sticky top-0 z-40 px-3 pt-3 md:px-6">
      <header className="shell-panel mx-auto max-w-[1360px] rounded-2xl">
        <div className="flex h-16 items-center gap-4 px-4 md:px-6">
          <Logo />
          <span className="hidden h-5 w-px bg-line-strong sm:block" />
          <div className="hidden sm:block">
            <p className="eyebrow text-[0.625rem]">Command Center</p>
            <p className="text-sm font-bold text-ink">Admin workspace</p>
          </div>

          <form
            className="ml-auto flex h-9 min-w-0 max-w-md flex-1 items-center gap-2 rounded-xl border border-line-strong bg-surface px-2.5 backdrop-blur-md"
            onSubmit={submitSearch}
            role="search"
          >
            <label htmlFor="admin-search-scope" className="sr-only">Search area</label>
            <select
              id="admin-search-scope"
              value={scope}
              onChange={(event) => setScope(event.target.value)}
              className="shrink-0 rounded border-none bg-transparent text-[0.75rem] font-semibold text-muted outline-none"
            >
              <option value="orders">Orders</option>
              <option value="products">Products</option>
              <option value="reviews">Reviews</option>
            </select>
            <span className="h-4 w-px bg-line-strong" />
            <label htmlFor="admin-search" className="sr-only">Search the command center</label>
            <input
              id="admin-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search records..."
              className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-soft hover:text-ink"
              aria-label="Submit search"
            >
              <Search size={15} />
            </button>
          </form>

          <Link href="/products" className="shell-nav-item hidden border border-line bg-surface md:flex">
            Back to store
          </Link>

          <span
            aria-hidden="true"
            className="tone-brand grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold"
          >
            {initials}
          </span>
        </div>
      </header>
    </div>
  );
}
