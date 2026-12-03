import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { getAuthUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Command Center",
  description: "Admin operations dashboard for NextCart.",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/login?callbackUrl=/admin");
  if (user.role !== "ADMIN") redirect("/access-denied");

  return (
    <div className="ambient-store-bg min-h-screen text-ink">
      <AdminHeader operator={user} />
      <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-4 py-8 md:flex-row md:px-6 md:py-10">
        <main className="order-2 min-w-0 flex-1 md:order-1">{children}</main>
        <AdminSidebar operator={user} />
      </div>
    </div>
  );
}
