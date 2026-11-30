import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  compact = false,
  inverse = false,
  className,
}: {
  compact?: boolean;
  inverse?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)} aria-label="NextCart home">
      <Image
        src="/images/logo.svg"
        alt=""
        width={36}
        height={36}
        priority
        className="h-9 w-9 shrink-0 rounded-xl shadow-[0_8px_20px_-6px_rgba(31,78,61,0.45)]"
      />
      {!compact && (
        <span className={cn("leading-none", inverse ? "text-[#f3efe7]" : "text-ink")}>
          <span className="block text-sm font-extrabold tracking-[0.16em]">NEXTCART</span>
          <span className={cn("mt-1 block text-[0.6rem] font-semibold tracking-[0.26em]", inverse ? "text-[#a69f93]" : "text-muted")}>
            COMMERCE
          </span>
        </span>
      )}
    </Link>
  );
}
