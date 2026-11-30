import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({
  value,
  count,
  size = 14,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1.5", className)} aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <div className="flex items-center">
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            size={size}
            className={index < Math.round(value) ? "fill-brand-warm text-brand-warm" : "text-line-strong"}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-ink">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-xs text-muted">({count})</span>}
    </div>
  );
}
