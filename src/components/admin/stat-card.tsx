import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatTone = "brand" | "neutral" | "warning" | "success" | "danger" | "ochre";

const toneStyles: Record<StatTone, string> = {
  brand: "tone-brand",
  neutral: "tone-stone",
  warning: "tone-warning",
  success: "tone-success",
  danger: "tone-danger",
  ochre: "tone-ochre",
};

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "neutral",
  className,
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone?: StatTone;
  className?: string;
}) {
  return (
    <article className={cn("animate-fade-up border-b border-line pb-4 pt-1", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-[0.625rem]">{label}</p>
          <p className="mt-2.5 truncate text-2xl font-bold tracking-tight text-ink">{value}</p>
        </div>
        <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-xl", toneStyles[tone])}>
          <Icon size={15} />
        </span>
      </div>
      {detail && <p className="mt-2 text-xs leading-4 text-muted">{detail}</p>}
    </article>
  );
}
