import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  icon,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border-y border-line px-6 py-16 text-center">
      <div className="tone-brand mb-5 grid h-14 w-14 place-items-center rounded-2xl">
        {icon ?? <ArrowRight size={24} />}
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className={buttonStyles("primary", "md", "mt-6")}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
