"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, RotateCcw, XCircle } from "lucide-react";
import { cancelOrderAction, requestReturnAction } from "@/actions/order.actions";
import { buttonStyles } from "@/components/ui/button";
import { reasonSchema } from "@/lib/validations";

type ActionKind = "CANCELLED" | "RETURN_REQUESTED";
type Result = { tone: "success" | "error"; message: string };

export function OrderActions({
  orderId,
  allowedTargets,
  withinReturnWindow,
}: {
  orderId: string;
  allowedTargets: string[];
  withinReturnWindow: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState<ActionKind | null>(null);
  const [reason, setReason] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const canCancel = allowedTargets.includes("CANCELLED");
  const canReturn = allowedTargets.includes("RETURN_REQUESTED") && withinReturnWindow;
  if (!canCancel && !canReturn && !result) return null;

  const submit = () => {
    if (!open || pending) return;
    const parsed = reasonSchema.safeParse({ orderId, reason });
    if (!parsed.success) {
      setResult({ tone: "error", message: "Please enter a reason of at least 5 characters." });
      return;
    }

    const kind = open;
    startTransition(async () => {
      const response =
        kind === "CANCELLED"
          ? await cancelOrderAction(parsed.data)
          : await requestReturnAction(parsed.data);

      setResult({ tone: response.success ? "success" : "error", message: response.message });
      if (response.success) {
        setOpen(null);
        setReason("");
        router.refresh();
      }
    });
  };

  return (
    <section className="border-t border-line pt-6">
      <p className="eyebrow">Order actions</p>
      <h2 className="mt-2 text-lg font-bold text-ink">Manage this order</h2>
      <p className="mt-1 text-sm text-muted">Some actions need a short reason before they can be submitted.</p>

      {result && (
        <p
          role={result.tone === "error" ? "alert" : "status"}
          id="order-action-result"
          className={`field-error mt-4 rounded-xl px-3 py-2.5 ${
            result.tone === "success" ? "tone-success" : "tone-danger"
          }`}
        >
          {result.tone === "success" ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          {result.message}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {canCancel && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setOpen("CANCELLED");
              setResult(null);
            }}
            className={buttonStyles("danger", "sm")}
          >
            <XCircle size={15} /> Cancel order
          </button>
        )}
        {canReturn && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setOpen("RETURN_REQUESTED");
              setResult(null);
            }}
            className={buttonStyles("outline", "sm")}
          >
            <RotateCcw size={15} /> Request return
          </button>
        )}
      </div>

      {open && (
        <div
          role="dialog"
          aria-labelledby="order-action-dialog-title"
          className="mt-5 rounded-lg border border-line bg-surface p-4 animate-fade-up"
        >
          <p id="order-action-dialog-title" className="text-sm font-bold text-ink">
            {open === "CANCELLED" ? "Cancel this order?" : "Request a return?"}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            {open === "CANCELLED"
              ? "Cancelling restores stock and cannot be undone."
              : "Our team will review your request within the 7-day return window."}
          </p>
          <label htmlFor="order-action-reason" className="field-label mt-4">Reason</label>
          <textarea
            id="order-action-reason"
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Tell us why you are making this request"
            className="field-base resize-none"
            aria-describedby={result ? "order-action-result" : undefined}
            disabled={pending}
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={submit}
              disabled={pending}
              className={buttonStyles("primary", "sm")}
            >
              {pending ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
              {pending ? "Submitting…" : "Submit request"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setOpen(null);
                setReason("");
              }}
              className={buttonStyles("ghost", "sm")}
            >
              Never mind
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
