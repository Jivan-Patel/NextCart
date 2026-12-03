import { statusMeta } from "@/lib/order-status";
import { formatDateTime } from "@/lib/utils";
import type { StatusHistoryEntry } from "@/types";

export function OrderTimeline({ history }: { history: StatusHistoryEntry[] }) {
  if (!history.length) {
    return <p className="text-sm text-muted">Status updates will appear here as your order moves forward.</p>;
  }

  return (
    <ol className="relative space-y-6 border-l border-line pl-5">
      {history.map((entry, index) => {
        const meta = statusMeta(entry.status);
        return (
          <li key={`${entry.status}-${entry.changedAt}-${index}`} className="relative">
            <span className="absolute -left-[1.65rem] top-0.5 grid h-4 w-4 place-items-center rounded-full border-2 border-white bg-brand shadow-[0_0_0_3px_rgba(31,78,61,0.16)]" />
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-sm font-bold text-ink">{meta.label}</p>
              <span className="text-xs text-muted">{formatDateTime(entry.changedAt)}</span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Updated by {entry.changedBy} · {entry.role}
            </p>
            {entry.note && (
              <p className="mt-2 rounded-md border border-line bg-surface px-3 py-2 text-xs leading-5 text-ink">
                {entry.note}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
