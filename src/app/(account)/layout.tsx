import Link from "next/link";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Logo } from "@/components/ui/logo";
import { requireUser } from "@/lib/auth-helpers";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  const initials = (user.name ?? "AC").slice(0, 2).toUpperCase();

  return (
    <div className="ambient-store-bg min-h-screen">
      <div className="sticky top-0 z-40 px-3 pt-3 md:px-6">
        <header className="shell-panel mx-auto max-w-[1360px] rounded-2xl">
          <div className="flex h-16 items-center gap-4 px-4 md:px-6">
            <Logo />
            <span className="hidden h-5 w-px bg-line-strong sm:block" />
            <div className="hidden sm:block">
              <p className="eyebrow text-[0.625rem]">Workspace</p>
              <p className="text-sm font-bold text-ink">My account</p>
            </div>
            <Link href="/products" className="shell-nav-item ml-auto hidden border border-line bg-surface md:flex">
              Back to store
            </Link>
            <span
              aria-hidden="true"
              className="tone-brand grid h-9 w-9 place-items-center rounded-xl text-xs font-extrabold"
            >
              {initials}
            </span>
          </div>
        </header>
      </div>

      <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-4 py-8 md:flex-row md:px-6 md:py-10">
        <main className="order-2 min-w-0 flex-1 md:order-1">{children}</main>
        <AccountSidebar name={user.name ?? "Account"} role={user.role} />
      </div>
    </div>
  );
}
