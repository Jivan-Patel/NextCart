"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ArrowLeft,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Users,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import type { Role } from "@/types";

const navigation = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
];

export function AdminSidebar({
  operator,
}: {
  operator: { name?: string | null; email?: string | null; role: Role };
}) {
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside
      className="shell-panel order-1 h-fit rounded-2xl p-3.5 md:sticky md:top-24 md:order-2 md:w-64 md:shrink-0"
      aria-label="Admin navigation"
    >
      <div className="border-b border-line px-3 pb-3 pt-2">
        <p className="eyebrow text-[0.625rem]">Admin console</p>
        <p className="mt-2 truncate text-sm font-bold text-ink">{operator.name || "Operator"}</p>
        <p className="mt-1 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-brand">{operator.role}</p>
      </div>

      <nav className="mt-3 space-y-1" aria-label="Admin sections">
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="shell-nav-item"
            data-active={isActive(item.href)}
            aria-current={isActive(item.href) ? "page" : undefined}
          >
            <item.icon size={16} />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-3 space-y-1 border-t border-line pt-3">
        <Link href="/" className="shell-nav-item">
          <ArrowLeft size={15} />
          Back to storefront
        </Link>
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => void signOut({ callbackUrl: "/" }))}
          className={buttonStyles("ghost", "sm", "w-full justify-start")}
        >
          <LogOut size={15} /> {pending ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </aside>
  );
}
