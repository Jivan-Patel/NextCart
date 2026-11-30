import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { getAuthUser } from "@/lib/auth-helpers";

type RegisterPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

function safeCallbackUrl(value?: string | string[]) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/account";
  return value;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const [user, params] = await Promise.all([getAuthUser(), searchParams]);
  const callbackUrl = safeCallbackUrl(params.callbackUrl);
  if (user) redirect(callbackUrl);

  return <RegisterForm callbackUrl={callbackUrl} />;
}
