"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Compass,
  Heart,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { buttonStyles } from "@/components/ui/button";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useClientHydrated } from "@/hooks/use-cart-sync";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Products", icon: Package },
  { href: "/categories", label: "Categories", icon: Compass },
  { href: "/about", label: "About", icon: Info },
  { href: "/contact", label: "Contact", icon: Mail },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const cartCount = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const hydrated = useClientHydrated();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setUserOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(`/products${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`);
    setMobileOpen(false);
  };

  return (
    <>
      <aside
        className="shell-panel fixed bottom-4 left-4 top-4 z-40 hidden w-60 flex-col rounded-2xl p-4 lg:flex"
        aria-label="Storefront sidebar"
      >
        <div className="border-b border-line pb-4">
          <Logo />
        </div>

        <form onSubmit={submitSearch} role="search" className="mt-4">
          <label htmlFor="rail-search" className="sr-only">Search products</label>
          <div className="flex h-9 items-center gap-2 rounded-xl border border-line-strong bg-surface px-3">
            <Search size={14} className="shrink-0 text-muted" />
            <input
              id="rail-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search catalog..."
              className="w-full bg-transparent text-xs text-ink placeholder:text-muted focus:outline-none"
            />
          </div>
        </form>

        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          <p className="eyebrow px-3 pb-1.5 text-[0.625rem]">Explore</p>
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="shell-nav-item"
                data-active={isActive(link.href)}
              >
                <Icon size={15} />
                {link.label}
              </Link>
            );
          })}

          <div className="pt-4">
            <p className="eyebrow px-3 pb-1.5 text-[0.625rem]">Bag &amp; Saved</p>
            <Link
              href="/cart"
              className="shell-nav-item justify-between"
              data-active={isActive("/cart")}
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag size={15} />
                Cart
              </span>
              {hydrated && cartCount > 0 && (
                <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[0.65rem] font-extrabold text-brand">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
              href="/wishlist"
              className="shell-nav-item justify-between"
              data-active={isActive("/wishlist")}
            >
              <span className="flex items-center gap-2.5">
                <Heart size={15} />
                Wishlist
              </span>
              {hydrated && wishlistCount > 0 && (
                <span className="rounded-full bg-surface-soft px-2 py-0.5 text-[0.65rem] font-bold text-ink">
                  {wishlistCount}
                </span>
              )}
            </Link>
          </div>
        </nav>

        <div className="mt-4 space-y-2 border-t border-line pt-4">
          {status === "authenticated" ? (
            <>
              <div className="rounded-xl border border-line bg-surface px-3 py-2.5">
                <p className="truncate text-xs font-bold text-ink">{session?.user?.name}</p>
                <p className="truncate text-[0.6875rem] text-muted">{session?.user?.email}</p>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <Link href="/account" className={buttonStyles("outline", "sm", "w-full px-2")}>
                  Account
                </Link>
                <Link href="/orders" className={buttonStyles("outline", "sm", "w-full px-2")}>
                  Orders
                </Link>
              </div>
              {session?.user?.role === "ADMIN" && (
                <Link href="/admin" className={buttonStyles("primary", "sm", "w-full")}>
                  <LayoutDashboard size={14} /> Admin Panel
                </Link>
              )}
              <button
                type="button"
                onClick={() => void signOut({ callbackUrl: "/" })}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-danger transition hover:bg-surface-soft"
              >
                <LogOut size={13} /> Logout
              </button>
            </>
          ) : (
            <div className="grid gap-2">
              <Link href="/login" className={buttonStyles("outline", "sm", "w-full")}>
                Login
              </Link>
              <Link href="/register" className={buttonStyles("primary", "sm", "w-full")}>
                Create account
              </Link>
            </div>
          )}
        </div>
      </aside>

      <div className="sticky top-0 z-50 px-3 pt-3 lg:hidden">
        <header className="shell-panel rounded-2xl">
          <div className="flex h-15 items-center gap-3 px-4">
            <Logo />

            <div className="ml-auto flex items-center gap-1.5">
              {session?.user?.role === "ADMIN" && (
                <Link href="/admin" className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface text-brand" aria-label="Admin panel">
                  <LayoutDashboard size={16} />
                </Link>
              )}

              <Link
                href="/wishlist"
                className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface text-ink"
                aria-label="Wishlist"
              >
                <Heart size={16} />
              </Link>

              <Link
                href="/cart"
                className="relative grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface text-ink"
                aria-label="Cart"
              >
                <ShoppingBag size={16} />
                {hydrated && cartCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[0.625rem] font-extrabold text-on-brand">
                    {cartCount}
                  </span>
                )}
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setUserOpen((value) => !value)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface text-ink"
                  aria-expanded={userOpen}
                  aria-label="Account menu"
                >
                  <UserRound size={16} />
                </button>
                {userOpen && (
                  <div className="surface-card absolute right-0 top-12 w-56 overflow-hidden p-1.5 shadow-dialog animate-fade-up">
                    {status === "authenticated" ? (
                      <>
                        <div className="border-b border-line px-3 py-2">
                          <p className="truncate text-sm font-bold text-ink">{session?.user?.name}</p>
                          <p className="truncate text-xs text-muted">{session?.user?.email}</p>
                        </div>
                        <Link href="/account" onClick={() => setUserOpen(false)} className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink hover:bg-surface-soft">
                          <UserRound size={15} /> My account
                        </Link>
                        <Link href="/orders" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink hover:bg-surface-soft">
                          <ShoppingBag size={15} /> My orders
                        </Link>
                        {session?.user?.role === "ADMIN" && (
                          <Link href="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-brand hover:bg-surface-soft">
                            <LayoutDashboard size={15} /> Admin panel
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => void signOut({ callbackUrl: "/" })}
                          className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-danger hover:bg-surface-soft"
                        >
                          <LogOut size={15} /> Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <Link href="/login" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-surface-soft">
                          Login
                        </Link>
                        <Link href="/register" onClick={() => setUserOpen(false)} className="mt-1 flex items-center gap-2 rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-on-brand">
                          Create account
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface text-ink"
                onClick={() => setMobileOpen((value) => !value)}
                aria-label="Toggle navigation"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={17} /> : <Menu size={17} />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <nav className="border-t border-line px-4 py-3" aria-label="Mobile navigation">
              <div className="flex flex-wrap gap-1.5">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="shell-nav-item"
                    data-active={isActive(link.href)}
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
                <form
                  className="mt-2 flex w-full items-center gap-2 rounded-xl border border-line-strong bg-surface px-3 py-2"
                  onSubmit={submitSearch}
                >
                  <Search size={15} className="text-muted" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search products"
                    aria-label="Search products"
                    className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
                  />
                </form>
              </div>
            </nav>
          )}
        </header>
      </div>
    </>
  );
}
