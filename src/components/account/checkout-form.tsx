"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Check, ChevronDown, Loader2, MapPin, PackageCheck, Truck } from "lucide-react";
import { placeOrderAction } from "@/actions/order.actions";
import { buttonStyles } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations";
import type { CartDTO } from "@/types";

const steps = [
  { number: "01", label: "Cart verified", state: "done" as const },
  { number: "02", label: "Shipping details", state: "active" as const },
  { number: "03", label: "Cash on delivery", state: "upcoming" as const },
];

export function CheckoutForm({ cart }: { cart: CartDTO }) {
  const [pending, startTransition] = useTransition();
  const [locked, setLocked] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string[]>>({});
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      paymentMethod: "COD",
    },
  });

  const fieldError = (name: keyof CheckoutInput) =>
    errors[name]?.message ?? serverFieldErrors[name]?.[0];

  const onSubmit = (values: CheckoutInput) => {
    if (locked || pending || isSubmitting) return;
    setLocked(true);
    setFailure(null);
    setServerFieldErrors({});

    startTransition(async () => {
      const result = await placeOrderAction(values);
      if (!result.success) {
        setFailure(result.message);
        setServerFieldErrors(result.fieldErrors ?? {});
        setLocked(false);
      }
    });
  };

  const busy = locked || pending || isSubmitting;

  return (
    <div className="space-y-8">
      <div className="grid gap-3 border-b border-line pb-6 sm:grid-cols-3">
        {steps.map((step) => (
          <div
            key={step.number}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 ${
              step.state === "active"
                ? "tone-brand"
                : step.state === "done"
                  ? "tone-success"
                  : "border border-line bg-surface text-muted"
            }`}
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-elevated text-xs font-extrabold text-ink">
              {step.state === "done" ? <Check size={14} /> : step.number}
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.08em]">{step.label}</span>
          </div>
        ))}
      </div>

      <details open className="group border-b border-line pb-6">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="tone-brand grid h-9 w-9 place-items-center rounded-xl">
              <PackageCheck size={17} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">Order summary · {cart.itemCount} items</p>
              <p className="text-xs text-muted">
                Subtotal {formatCurrency(cart.subtotal)} · Shipping {cart.shippingFee === 0 ? "Free" : formatCurrency(cart.shippingFee)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg font-extrabold text-ink">{formatCurrency(cart.total)}</span>
            <ChevronDown size={16} className="text-muted transition group-open:rotate-180" />
          </div>
        </summary>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cart.items.map((item) => (
            <div key={`${item.productId}-${item.variant}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-elevated">
                <Image
                  src={item.image || "/images/logo.svg"}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-ink">{item.name}</p>
                <p className="text-[0.6875rem] text-muted">{item.variant} · Qty {item.quantity}</p>
              </div>
              <p className="text-xs font-extrabold text-ink">{formatCurrency(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
      </details>

      <section>
        <div className="flex items-center gap-2.5 border-b border-line pb-4">
          <MapPin size={18} className="text-brand" />
          <div>
            <h2 className="text-lg font-bold text-ink">Delivery address &amp; payment</h2>
            <p className="text-xs text-muted">Totals are verified on the server from your live cart before placing the order.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5" aria-busy={busy}>
          {failure && (
            <p role="alert" className="tone-danger field-error mt-0 rounded-xl px-3 py-2.5">
              <AlertCircle size={15} /> {failure}
            </p>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="checkout-fullName" className="field-label">Full name</label>
              <input
                id="checkout-fullName"
                type="text"
                autoComplete="name"
                placeholder="Recipient name"
                className="field-base"
                aria-invalid={Boolean(fieldError("fullName"))}
                aria-describedby={fieldError("fullName") ? "checkout-fullName-error" : undefined}
                {...register("fullName")}
              />
              {fieldError("fullName") && (
                <p id="checkout-fullName-error" role="alert" className="field-error">
                  <AlertCircle size={13} /> {fieldError("fullName")}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="field-label">Mobile number</label>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="10-digit mobile number"
                className="field-base"
                aria-invalid={Boolean(fieldError("phone"))}
                aria-describedby={fieldError("phone") ? "checkout-phone-error" : undefined}
                {...register("phone")}
              />
              {fieldError("phone") && (
                <p id="checkout-phone-error" role="alert" className="field-error">
                  <AlertCircle size={13} /> {fieldError("phone")}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="checkout-address" className="field-label">Address line</label>
            <textarea
              id="checkout-address"
              rows={2}
              autoComplete="street-address"
              placeholder="Flat, building, street, landmark"
              className="field-base resize-none"
              aria-invalid={Boolean(fieldError("address"))}
              aria-describedby={fieldError("address") ? "checkout-address-error" : undefined}
              {...register("address")}
            />
            {fieldError("address") && (
              <p id="checkout-address-error" role="alert" className="field-error">
                <AlertCircle size={13} /> {fieldError("address")}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="checkout-city" className="field-label">City</label>
              <input
                id="checkout-city"
                type="text"
                autoComplete="address-level2"
                placeholder="City"
                className="field-base"
                aria-invalid={Boolean(fieldError("city"))}
                aria-describedby={fieldError("city") ? "checkout-city-error" : undefined}
                {...register("city")}
              />
              {fieldError("city") && (
                <p id="checkout-city-error" role="alert" className="field-error">
                  <AlertCircle size={13} /> {fieldError("city")}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="checkout-state" className="field-label">State</label>
              <input
                id="checkout-state"
                type="text"
                autoComplete="address-level1"
                placeholder="State"
                className="field-base"
                aria-invalid={Boolean(fieldError("state"))}
                aria-describedby={fieldError("state") ? "checkout-state-error" : undefined}
                {...register("state")}
              />
              {fieldError("state") && (
                <p id="checkout-state-error" role="alert" className="field-error">
                  <AlertCircle size={13} /> {fieldError("state")}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="checkout-pincode" className="field-label">Pincode</label>
              <input
                id="checkout-pincode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="6-digit pincode"
                className="field-base"
                aria-invalid={Boolean(fieldError("pincode"))}
                aria-describedby={fieldError("pincode") ? "checkout-pincode-error" : undefined}
                {...register("pincode")}
              />
              {fieldError("pincode") && (
                <p id="checkout-pincode-error" role="alert" className="field-error">
                  <AlertCircle size={13} /> {fieldError("pincode")}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="tone-brand grid h-10 w-10 shrink-0 place-items-center rounded-xl">
                <Truck size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">Cash on Delivery</p>
                <p className="text-xs text-muted">Pay when your order arrives. No payment gateway used.</p>
              </div>
              <input type="hidden" {...register("paymentMethod")} />
            </div>

            <button type="submit" disabled={busy} className={buttonStyles("primary", "lg", "sm:min-w-[240px]")}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              {busy ? "Placing order…" : `Place order · ${formatCurrency(cart.total)}`}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
