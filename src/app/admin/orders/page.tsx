import Link from "next/link";
import type { Metadata } from "next";
import { ClipboardList, Filter, Plus } from "lucide-react";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { buttonStyles } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireAdminPage } from "@/lib/auth-helpers";
import { ORDER_STATUSES, statusMeta } from "@/lib/order-status";
import { listAllOrders } from "@/lib/services/order.service";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { OrderDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orders",
  description: "Review and manage every NextCart order from the admin command center.",
};

const statusOptions = new Set<string>(["ALL", ...ORDER_STATUSES]);
const limit = 12;

type OrdersPageProps = {
  searchParams: Promise<{ status?: string | string[]; search?: string | string[]; page?: string | string[] }>;
};

export default async function AdminOrdersPage({ searchParams }: OrdersPageProps) {
  await requireAdminPage("/admin/orders");
  const params = await searchParams;
  const requestedStatus = typeof params.status === "string" ? params.status.toUpperCase() : "PENDING";
  const status = statusOptions.has(requestedStatus) ? requestedStatus : "PENDING";
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const requestedPage = typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const result = await listAllOrders({ status, search, page, limit });
  const statusTabs = ["ALL", ...ORDER_STATUSES];

  const columns: AdminTableColumn<OrderDTO>[] = [
    {
      key: "order",
      label: "Order",
      render: (row) => (
        <div>
          <Link href={`/admin/orders/${row.id}`} className="font-mono text-[0.75rem] font-bold text-ink hover:text-brand-strong">
            {row.orderNumber}
          </Link>
          <p className="mt-0.5 text-[0.625rem] text-muted">{formatDateTime(row.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{row.customerName ?? "Customer"}</p>
          <p className="truncate text-[0.6875rem] text-muted">{row.customerEmail ?? "No email"}</p>
        </div>
      ),
    },
    {
      key: "items",
      label: "Items",
      align: "center",
      render: (row) => row.items.reduce((sum, item) => sum + item.quantity, 0),
    },
    {
      key: "payment",
      label: "Payment",
      render: (row) => <span className="rounded bg-surface px-2 py-1 text-[0.6875rem] font-semibold text-muted">{row.paymentMethod}</span>,
    },
    {
      key: "total",
      label: "Total",
      align: "right",
      render: (row) => <span className="font-bold text-ink">{formatCurrency(row.total)}</span>,
    },
    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "action",
      label: "",
      align: "right",
      render: (row) => (
        <Link
          href={`/admin/orders/${row.id}`}
          className="inline-grid h-7 w-7 place-items-center rounded-md border border-line text-muted transition hover:border-brand hover:text-brand-strong"
          aria-label={`Open ${row.orderNumber}`}
        >
          <Plus size={14} className="rotate-45" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <header className="animate-fade-up flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Fulfillment queue</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Orders</h1>
          <p className="mt-1 text-sm text-muted">{result.total} {result.total === 1 ? "order" : "orders"} in the current view.</p>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-line bg-elevated px-3 py-2 text-xs text-muted">
          <ClipboardList size={14} className="text-brand-strong" />
          Newest first · {limit} per page
        </div>
      </header>

      <nav aria-label="Order status filters" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {statusTabs.map((option) => {
          const active = status === option;
          const query = new URLSearchParams();
          query.set("status", option);
          if (search) query.set("search", search);
          return (
            <Link
              key={option}
              href={`/admin/orders?${query.toString()}`}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
                active
                  ? "border-brand bg-brand text-on-brand"
                  : "border-line-strong bg-elevated text-muted hover:border-brand hover:text-brand"
              }`}
              aria-current={active ? "page" : undefined}
            >
              {option === "ALL" ? "All" : statusMeta(option).label}
            </Link>
          );
        })}
      </nav>

      <form method="get" className="animate-fade-up flex flex-wrap items-end gap-3 border-b border-line pb-5" role="search">
        <div className="min-w-[10rem] flex-1">
          <label htmlFor="order-status-filter" className="field-label">Status</label>
          <select id="order-status-filter" name="status" defaultValue={status} className="field-base h-9 py-1">
            <option value="ALL">All statuses</option>
            {ORDER_STATUSES.map((option) => (
              <option key={option} value={option}>
                {statusMeta(option).label}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[14rem] flex-[2]">
          <label htmlFor="order-search" className="field-label">Search</label>
          <input
            id="order-search"
            name="search"
            defaultValue={search}
            placeholder="Order number or customer email"
            className="field-base h-9 py-1"
          />
        </div>
        <button type="submit" className={buttonStyles("primary", "md")}>
          <Filter size={15} />
          Apply
        </button>
        {(status !== "PENDING" || search) && (
          <Link href="/admin/orders" className={buttonStyles("ghost", "md")}>
            Reset
          </Link>
        )}
      </form>

      <section className="animate-fade-up overflow-hidden rounded-2xl border border-line bg-elevated/60 backdrop-blur-md" aria-labelledby="all-orders-title">
        <div className="border-b border-line px-5 py-4">
          <p className="eyebrow">Register</p>
          <h2 id="all-orders-title" className="mt-1 text-base font-bold text-ink">All orders</h2>
        </div>
        <AdminTable columns={columns} rows={result.items} rowKey={(row) => row.id} empty="No orders match the current filters." caption="All orders" />
      </section>

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        basePath="/admin/orders"
        params={{ status, search }}
      />
    </div>
  );
}
