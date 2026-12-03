"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  Info,
  PackageCheck,
  RotateCcw,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import { updateOrderStatusAction } from "@/actions/order.actions";
import { buttonStyles } from "@/components/ui/button";
import { getAllowedTransitions, statusMeta, transitionRequiresReason } from "@/lib/order-status";

const actionIcons: Record<string, LucideIcon> = {
  CONFIRMED: Check,
  SHIPPED: Truck,
  DELIVERED: PackageCheck,
  CANCELLED: Ban,
  REJECTED: X,
  RETURNED: RotateCcw,
  RETURN_REJECTED: X,
};

const destructiveStatuses = new Set(["CANCELLED", "REJECTED", "RETURNED", "RETURN_REJECTED"]);
const positiveStatuses = new Set(["CONFIRMED", "SHIPPED", "DELIVERED"]);

export function StatusActions({ orderId, status }: { orderId: string; status: string }) {
  const router = useRouter();
  const transitions = getAllowedTransitions(status, "ADMIN");
  const [target, setTarget] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; message: string } | null>(null);

  const requiresReason = target ? transitionRequiresReason(status, target) : false;

  const selectTransition = (to: string, label: string) => {
    if (destructiveStatuses.has(to)) {
      const confirmed = window.confirm(`${label}? This decision cannot be undone.`);
      if (!confirmed) return;
    }
    setTarget(to);
    setReason("");
    setFeedback(null);
  };

  const submitTransition = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target) return;
    if (requiresReason && reason.trim().length < 5) {
      setFeedback({ tone: "error", message: "Enter a reason of at least 5 characters." });
      return;
    }

    setPending(true);
    const result = await updateOrderStatusAction({
      orderId,
      status: target,
      reason: reason.trim() || undefined,
    });
    setPending(false);
    setFeedback({ tone: result.success ? "success" : "error", message: result.message });

    if (result.success) {
      setTarget(null);
      setReason("");
      router.refresh();
    }
  };

  if (!transitions.length) {
    return (
      <div className="rounded-md border border-line bg-surface/60 px-3 py-3 text-sm text-muted">
        No admin transitions are available for {statusMeta(status).label.toLowerCase()} orders.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {transitions.map((transition) => {
          const Icon = actionIcons[transition.to] ?? Check;
          const destructive = destructiveStatuses.has(transition.to);
          const positive = positiveStatuses.has(transition.to);
          const tone: "primary" | "danger" | "outline" = destructive
            ? "danger"
            : positive
              ? "primary"
              : "outline";
          return (
            <button
              key={transition.to}
              type="button"
              onClick={() => selectTransition(transition.to, transition.label)}
              className={buttonStyles(tone, "sm")}
              aria-pressed={target === transition.to}
            >
              <Icon size={14} />
              {transition.label}
            </button>
          );
        })}
      </div>

      {target && (
        <form onSubmit={(event) => void submitTransition(event)} className="animate-fade-up rounded-2xl border border-brand/30 bg-surface p-4">
          <p className="text-xs font-semibold text-ink">
            Apply: <span className="text-brand-strong">{statusMeta(target).label}</span>
          </p>
          {requiresReason && (
            <div className="mt-3">
              <label htmlFor="status-reason" className="field-label">Reason *</label>
              <textarea
                id="status-reason"
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="field-base resize-y"
                placeholder="Record why this status is being applied."
                aria-invalid={requiresReason && reason.trim().length > 0 && reason.trim().length < 5 ? "true" : undefined}
                aria-describedby="status-reason-hint"
                autoFocus
              />
              <p id="status-reason-hint" className="mt-1.5 text-xs text-muted">Minimum 5 characters. Saved to the order timeline.</p>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending || (requiresReason && reason.trim().length < 5)}
              className={buttonStyles("primary", "sm")}
            >
              {pending ? "Applying..." : "Apply status"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTarget(null);
                setReason("");
                setFeedback(null);
              }}
              disabled={pending}
              className={buttonStyles("ghost", "sm")}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-xl px-3 py-2 text-xs ${
            feedback.tone === "error"
              ? "tone-danger"
              : "tone-success"
          }`}
        >
          <Info size={13} className="mt-0.5 shrink-0" />
          {feedback.message}
        </div>
      )}
    </div>
  );
}
