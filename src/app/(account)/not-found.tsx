import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function AccountNotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 py-10 text-center">
      <div>
        <div className="tone-brand mx-auto grid h-16 w-16 place-items-center rounded-2xl">
          <Compass size={28} />
        </div>
        <p className="eyebrow mt-6">404 — Not in your workspace</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">We couldn&apos;t find that order</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
          It may have been removed, or it belongs to a different account. Check your order history for the latest list.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/orders" className={buttonStyles("primary")}>
            My orders
          </Link>
          <Link href="/account" className={buttonStyles("outline")}>
            Back to account
          </Link>
        </div>
      </div>
    </div>
  );
}
