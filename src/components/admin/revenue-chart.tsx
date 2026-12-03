import { TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export function RevenueChart({ series }: { series: { label: string; amount: number }[] }) {
  const peak = Math.max(1, ...series.map((point) => Math.abs(point.amount)));

  return (
    <section className="animate-fade-up border-b border-line pb-6" aria-labelledby="revenue-chart-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Ledger trend</p>
          <h3 id="revenue-chart-title" className="mt-2 text-lg font-bold text-ink">Revenue pulse</h3>
        </div>
        <div className="tone-ochre flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.6875rem] font-semibold">
          <TrendingUp size={13} />
          Last 7 days
        </div>
      </div>

      {series.length ? (
        <div className="mt-6 flex h-56 items-stretch gap-2 border-b border-line pb-2 md:gap-3">
          {series.map((point, index) => {
            const height = Math.max(4, Math.round((Math.abs(point.amount) / peak) * 100));
            return (
              <div key={`${point.label}-${index}`} className="group flex h-full min-w-0 flex-1 flex-col justify-end gap-2">
                <div className="relative flex flex-1 items-end">
                  <div
                    className="w-full rounded-t-lg bg-brand/50 transition-all duration-300 group-hover:bg-brand"
                    style={{ height: `${height}%` }}
                  />
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line-strong bg-elevated-strong px-2.5 py-1 text-[0.625rem] font-semibold text-ink opacity-0 shadow-subtle backdrop-blur-md transition group-hover:opacity-100">
                    {formatCurrency(point.amount)}
                  </span>
                </div>
                <span className="truncate text-center text-[0.6875rem] font-semibold text-muted">{point.label}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 grid h-56 place-items-center rounded-xl border border-dashed border-line bg-surface">
          <p className="text-sm text-muted">No ledger entries in the last 7 days.</p>
        </div>
      )}

      <p className="mt-4 text-xs leading-5 text-muted">
        Bars reflect delivered sales and approved refunds recorded in the revenue ledger.
      </p>
    </section>
  );
}
