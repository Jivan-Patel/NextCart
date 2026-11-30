"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, useSession } from "next-auth/react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { loginSchema, type LoginInput } from "@/lib/validations";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const { status } = useSession();
  const [failure, setFailure] = useState<string | null>(null);
  const [googlePending, setGooglePending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (status === "authenticated") router.replace(callbackUrl);
  }, [status, callbackUrl, router]);

  const onSubmit = async (values: LoginInput) => {
    setFailure(null);
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      callbackUrl,
      redirect: false,
    });

    if (result?.error) {
      setFailure("Those credentials did not match an account. Check your email and password and try again.");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  };

  const handleGoogle = () => {
    setGooglePending(true);
    void signIn("google", { callbackUrl });
  };

  const busy = isSubmitting || googlePending || status === "loading";

  return (
    <div>
      <p className="eyebrow">Welcome back</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">Sign in to your workspace</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Use your account to continue to checkout, track orders, and manage your wishlist.
      </p>

      <button
        type="button"
        onClick={handleGoogle}
        disabled={busy}
        className={`${buttonStyles("outline", "md", "mt-7 w-full")} justify-center`}
      >
        <span className="tone-brand grid h-5 w-5 place-items-center rounded-full text-[0.6875rem] font-extrabold">
          G
        </span>
        Continue with Google
      </button>

      <div className="my-6 flex items-center gap-3 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">
        <span className="h-px flex-1 bg-line" /> or use email <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {failure && (
          <p role="alert" className="tone-danger field-error mt-0 rounded-xl px-3 py-2.5">
            <AlertCircle size={15} /> {failure}
          </p>
        )}

        <div>
          <label htmlFor="login-email" className="field-label">Email address</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="field-base"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
          {errors.email && (
            <p id="login-email-error" role="alert" className="field-error">
              <AlertCircle size={13} /> {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="login-password" className="field-label mb-0">Password</label>
          </div>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            className="field-base"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            {...register("password")}
          />
          {errors.password && (
            <p id="login-password-error" role="alert" className="field-error">
              <AlertCircle size={13} /> {errors.password.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={busy} className={buttonStyles("primary", "lg", "w-full")}>
          {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
          {status === "loading" ? "Checking session…" : isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to NextCart?{" "}
        <Link
          href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-semibold text-brand-strong transition hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
