"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Heart, LogOut, ShoppingBag, UserRound } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import type { Role } from "@/types";

const links = [
  { href: "/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account", label: "Profile", icon: UserRound },
];

export function AccountSidebar({ name, role }: { name: string; role: Role }) {
  const pathname = usePathname();

  return (
    <aside className="shell-panel order-1 h-fit rounded-2xl p-3.5 md:sticky md:top-24 md:order-2 md:w-64 md:shrink-0">
      <div className="border-b border-line px-3 pb-3 pt-2">
        <p className="eyebrow text-[0.625rem]">Account console</p>
        <p className="mt-2 truncate text-sm font-bold text-ink">{name}</p>
        <p className="mt-1 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-brand">{role}</p>
      </div>
      <nav className="mt-3 space-y-1" aria-label="Account navigation">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className="shell-nav-item"
              data-active={active}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={16} /> {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-3 border-t border-line pt-3">
        <SignOutButton className="w-full justify-start" />
      </div>
    </aside>
  );
}

export function SignOutButton({ className }: { className?: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => void signOut({ callbackUrl: "/" }))}
      className={buttonStyles("ghost", "sm", className)}
    >
      <LogOut size={15} /> {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
