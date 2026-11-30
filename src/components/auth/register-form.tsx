"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { registerAction } from "@/actions/auth.actions";
import { buttonStyles } from "@/components/ui/button";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import type { ActionResult } from "@/types";

const idleState: ActionResult = { success: false, message: "" };

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string[]>>({});
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const fieldError = (name: keyof RegisterInput) =>
    errors[name]?.message ?? serverFieldErrors[name]?.[0];

  const onSubmit = (values: RegisterInput) => {
    if (pending || isSubmitting) return;
    setNotice(null);
    setFailure(null);
    setServerFieldErrors({});

    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("email", values.email);
    formData.set("password", values.password);
    formData.set("confirmPassword", values.confirmPassword);

    startTransition(async () => {
      const result = await registerAction(idleState, formData);
      if (!result.success) {
        setFailure(result.message);
        setServerFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setNotice(result.message);
      await new Promise((resolve) => setTimeout(resolve, 450));

      const signedIn = await signIn("credentials", {
        email: values.email,
        password: values.password,
        callbackUrl,
        redirect: false,
      });

      if (signedIn?.error) {
        setFailure("Account created, but automatic sign-in failed. Please sign in with your new password.");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    });
  };

  const busy = pending || isSubmitting;

  return (
    <div>
      <p className="eyebrow">Join the network</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">Create your account</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Save your cart, track every order, and keep favourite products close.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-4">
        {notice && (
          <p role="status" className="tone-success field-error mt-0 rounded-xl px-3 py-2.5">
            <CheckCircle2 size={15} /> {notice}
          </p>
        )}
        {failure && (
          <p role="alert" className="tone-danger field-error mt-0 rounded-xl px-3 py-2.5">
            <AlertCircle size={15} /> {failure}
          </p>
        )}

        <div>
          <label htmlFor="register-name" className="field-label">Full name</label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            className="field-base"
            aria-invalid={Boolean(fieldError("name"))}
            aria-describedby={fieldError("name") ? "register-name-error" : undefined}
            {...register("name")}
          />
          {fieldError("name") && (
            <p id="register-name-error" role="alert" className="field-error">
              <AlertCircle size={13} /> {fieldError("name")}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-email" className="field-label">Email address</label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="field-base"
            aria-invalid={Boolean(fieldError("email"))}
            aria-describedby={fieldError("email") ? "register-email-error" : undefined}
            {...register("email")}
          />
          {fieldError("email") && (
            <p id="register-email-error" role="alert" className="field-error">
              <AlertCircle size={13} /> {fieldError("email")}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="register-password" className="field-label">Password</label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="field-base"
              aria-invalid={Boolean(fieldError("password"))}
              aria-describedby={fieldError("password") ? "register-password-error" : undefined}
              {...register("password")}
            />
            {fieldError("password") && (
              <p id="register-password-error" role="alert" className="field-error">
                <AlertCircle size={13} /> {fieldError("password")}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="register-confirm" className="field-label">Confirm password</label>
            <input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              className="field-base"
              aria-invalid={Boolean(fieldError("confirmPassword"))}
              aria-describedby={fieldError("confirmPassword") ? "register-confirm-error" : undefined}
              {...register("confirmPassword")}
            />
            {fieldError("confirmPassword") && (
              <p id="register-confirm-error" role="alert" className="field-error">
                <AlertCircle size={13} /> {fieldError("confirmPassword")}
              </p>
            )}
          </div>
        </div>

        <button type="submit" disabled={busy} className={buttonStyles("primary", "lg", "mt-2 w-full")}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already registered?{" "}
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-semibold text-brand-strong transition hover:underline"
        >
          Sign in instead
        </Link>
      </p>
    </div>
  );
}
