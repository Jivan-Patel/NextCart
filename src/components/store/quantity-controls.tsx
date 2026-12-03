"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuantityControls({
  quantity,
  stock = 99,
  onChange,
  compact = false,
}: {
  quantity: number;
  stock?: number;
  onChange: (quantity: number) => void;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-line-strong bg-surface backdrop-blur-md",
        compact ? "h-8" : "h-10",
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(1, quantity - 1))}
        className="grid h-full w-9 place-items-center text-muted transition hover:text-brand disabled:opacity-30"
        disabled={quantity <= 1}
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <span className="min-w-8 text-center text-sm font-bold text-ink" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(Math.max(stock, 1), quantity + 1))}
        className="grid h-full w-9 place-items-center text-muted transition hover:text-brand disabled:opacity-30"
        disabled={quantity >= Math.max(stock, 1)}
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
