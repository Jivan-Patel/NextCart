import Link from "next/link";
import type { Metadata } from "next";
import { Filter, ShieldCheck, Users as UsersIcon } from "lucide-react";
import type { Types } from "mongoose";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { requireAdminPage } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { formatDate } from "@/lib/utils";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import type { Role, UserDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Users",
  description: "Review customer accounts and administrators.",
};

const roleOptions = new Set(["ALL", "USER", "ADMIN"]);
const limit = 12;

type UsersPageProps = {
  searchParams: Promise<{ role?: string | string[]; search?: string | string[]; page?: string | string[] }>;
};

type LeanUser = {
  _id: Types.ObjectId;
  name: string;
  email: string;
  image?: string;
  role: Role;
  createdAt: Date;
};

type UserPage = {
  items: UserDTO[];
  total: number;
  page: number;
  totalPages: number;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

async function listAdminUsers({
  role,
  search,
  page,
}: {
  role: string;
  search: string;
  page: number;
}): Promise<UserPage> {
  const query: Record<string, unknown> = {};
  if (role === "USER" || role === "ADMIN") query.role = role;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    query.$or = [{ name: pattern }, { email: pattern }];
  }

  try {
    await connectToDatabase();
    const [docs, total] = await Promise.all([
      User.find(query)
        .select("name email image role createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<LeanUser[]>(),
      User.countDocuments(query),
    ]);

    const ids = docs.map((doc) => doc._id);
    const counts = ids.length
      ? await Order.aggregate<{ _id: Types.ObjectId; count: number }>([
          { $match: { user: { $in: ids } } },
          { $group: { _id: "$user", count: { $sum: 1 } } },
        ])
      : [];
    const countMap = new Map(counts.map((entry) => [entry._id.toString(), entry.count]));
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: docs.map((doc) => ({
        id: doc._id.toString(),
        name: doc.name,
        email: doc.email,
        image: doc.image,
        role: doc.role,
        createdAt: new Date(doc.createdAt).toISOString(),
        orderCount: countMap.get(doc._id.toString()) ?? 0,
      })),
      total,
      page: Math.min(page, totalPages),
      totalPages,
    };
  } catch {
    return { items: [], total: 0, page: 1, totalPages: 1 };
  }
}

export default async function AdminUsersPage({ searchParams }: UsersPageProps) {
  await requireAdminPage("/admin/users");
  const params = await searchParams;
  const requestedRole = typeof params.role === "string" ? params.role.toUpperCase() : "ALL";
  const role = roleOptions.has(requestedRole) ? requestedRole : "ALL";
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const requestedPage = typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const result = await listAdminUsers({ role, search, page });

  const columns: AdminTableColumn<UserDTO>[] = [
    {
      key: "user",
      label: "Account",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="tone-brand grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold">
            {initials(row.name || row.email)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{row.name}</p>
            <p className="truncate text-[0.6875rem] text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (row) => (
        <Badge tone={row.role === "ADMIN" ? "warning" : "neutral"}>
          {row.role === "ADMIN" && <ShieldCheck size={11} />}
          {row.role}
        </Badge>
      ),
    },
    { key: "orders", label: "Orders", align: "center", render: (row) => row.orderCount ?? 0 },
    { key: "joined", label: "Joined", render: (row) => formatDate(row.createdAt) },
    {
      key: "id",
      label: "User ID",
      render: (row) => <span className="font-mono text-[0.6875rem] text-muted">{row.id}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <header className="animate-fade-up flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">People</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Users</h1>
          <p className="mt-1 text-sm text-muted">{result.total} {result.total === 1 ? "account" : "accounts"} in the current view.</p>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-line bg-elevated px-3 py-2 text-xs text-muted">
          <UsersIcon size={14} className="text-brand-strong" />
          Customer and operator registry
        </div>
      </header>

      <form method="get" className="animate-fade-up flex flex-wrap items-end gap-3 border-b border-line pb-5" role="search">
        <div className="min-w-[10rem] flex-1">
          <label htmlFor="user-role-filter" className="field-label">Role</label>
          <select id="user-role-filter" name="role" defaultValue={role} className="field-base h-9 py-1">
            <option value="ALL">All roles</option>
            <option value="USER">Customers</option>
            <option value="ADMIN">Administrators</option>
          </select>
        </div>
        <div className="min-w-[14rem] flex-[2]">
          <label htmlFor="user-search" className="field-label">Search</label>
          <input
            id="user-search"
            name="search"
            defaultValue={search}
            placeholder="Name or email address"
            className="field-base h-9 py-1"
          />
        </div>
        <button type="submit" className={buttonStyles("primary", "md")}>
          <Filter size={15} />
          Apply
        </button>
        {(role !== "ALL" || search) && (
          <Link href="/admin/users" className={buttonStyles("ghost", "md")}>
            Clear
          </Link>
        )}
      </form>

      <section className="animate-fade-up overflow-hidden rounded-2xl border border-line bg-elevated/60 backdrop-blur-md" aria-labelledby="admin-users-title">
        <div className="border-b border-line px-5 py-4">
          <p className="eyebrow">Registry</p>
          <h2 id="admin-users-title" className="mt-1 text-base font-bold text-ink">Accounts</h2>
        </div>
        <AdminTable columns={columns} rows={result.items} rowKey={(row) => row.id} empty="No accounts match the current filters." caption="Accounts" />
      </section>

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        basePath="/admin/users"
        params={{ role: role === "ALL" ? undefined : role, search }}
      />
    </div>
  );
}
