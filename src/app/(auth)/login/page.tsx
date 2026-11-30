import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getAuthUser } from "@/lib/auth-helpers";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

function safeCallbackUrl(value?: string | string[]) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/account";
  return value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [user, params] = await Promise.all([getAuthUser(), searchParams]);
  const callbackUrl = safeCallbackUrl(params.callbackUrl);
  if (user) redirect(callbackUrl);

  return <LoginForm callbackUrl={callbackUrl} />;
}
