import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowUpRight,
  Ban,
  Boxes,
  CheckCircle2,
  Clock3,
  IndianRupee,
  Package,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { StatCard, type StatTone } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireAdminPage } from "@/lib/auth-helpers";
import { getDashboardStats } from "@/lib/services/stats.service";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { DashboardStats, OrderDTO, ProductDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Order, revenue, and catalog telemetry for the NextCart command center.",
};

type Metric = {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone: StatTone;
};

export default async function AdminDashboardPage() {
  await requireAdminPage();
  const statsPromise = getDashboardStats();

  return (
    <div className="space-y-6">
      <header className="animate-fade-up flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Command overview</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">Live order flow and revenue ledger, refreshed on every request.</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-elevated px-3.5 py-2 text-xs text-muted">
          <span className="h-2 w-2 rounded-full bg-success" />
          Systems operational
        </div>
      </header>

      <Suspense fallback={<DashboardFallback />}>
        <DashboardAnalytics statsPromise={statsPromise} />
      </Suspense>
    </div>
  );
}

function DashboardFallback() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.35fr]">
        <div className="skeleton h-60 rounded-2xl" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <div className="skeleton h-72 rounded-2xl" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="skeleton h-64 rounded-2xl" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    </div>
  );
}

async function DashboardAnalytics({ statsPromise }: { statsPromise: Promise<DashboardStats> }) {
  const stats = await statsPromise;

  const orderCards: Metric[] = [
    { label: "Total orders", value: stats.orders.total, detail: "All orders recorded", icon: ShoppingBag, tone: "brand" },
    { label: "Pending", value: stats.orders.pending, detail: "Awaiting confirmation", icon: Clock3, tone: "warning" },
    { label: "In progress", value: stats.orders.inProgress, detail: "Confirmed and shipped", icon: Truck, tone: "ochre" },
    { label: "Delivered", value: stats.orders.delivered, detail: "Completed handoffs", icon: CheckCircle2, tone: "success" },
    { label: "Cancelled / rejected", value: stats.orders.cancelled, detail: "Closed without revenue", icon: Ban, tone: "danger" },
    { label: "Return requests", value: stats.orders.returnRequests, detail: "Waiting for a decision", icon: RotateCcw, tone: "brand" },
  ];

  const ledgerBreakdown = [
    { label: "Yesterday", value: formatCurrency(stats.revenue.yesterday) },
    { label: "This week", value: formatCurrency(stats.revenue.thisWeek) },
    { label: "Last week", value: formatCurrency(stats.revenue.lastWeek) },
    { label: "This month", value: formatCurrency(stats.revenue.thisMonth) },
    { label: "Lifetime", value: formatCurrency(stats.revenue.total) },
  ];

  const recentOrderColumns: AdminTableColumn<OrderDTO>[] = [
    {
      key: "order",
      label: "Order",
      render: (row) => (
        <Link href={`/admin/orders/${row.id}`} className="font-mono text-[0.75rem] font-semibold text-ink hover:text-brand">
          {row.orderNumber}
        </Link>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (row) => <span className="font-medium text-ink">{row.customerName ?? "Customer"}</span>,
    },
    { key: "date", label: "Date", render: (row) => formatDate(row.createdAt) },
    { key: "total", label: "Total", align: "right", render: (row) => <span className="font-semibold text-ink">{formatCurrency(row.total)}</span> },
    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "open",
      label: "",
      align: "right",
      render: (row) => (
        <Link href={`/admin/orders/${row.id}`} className="inline-grid h-7 w-7 place-items-center rounded-lg border border-line text-muted hover:border-brand hover:text-brand" aria-label={`Open ${row.orderNumber}`}>
          <ArrowUpRight size={14} />
        </Link>
      ),
    },
  ];

  const lowStockColumns: AdminTableColumn<ProductDTO>[] = [
    {
      key: "product",
      label: "Product",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-2">
          <span className="tone-brand grid h-8 w-8 shrink-0 place-items-center rounded-lg">
            <Package size={14} />
          </span>
          <span className="truncate font-medium text-ink">{row.name}</span>
        </div>
      ),
    },
    { key: "stock", label: "Stock", align: "center", render: (row) => <span className={`font-bold ${row.stock <= 3 ? "text-danger" : "text-warning"}`}>{row.stock}</span> },
    { key: "active", label: "State", align: "right", render: (row) => (row.isActive ? "Active" : "Inactive") },
  ];

  return (
    <div className="space-y-10">
      <section className="grid gap-8 border-b border-line pb-8 xl:grid-cols-[0.95fr_1.35fr]">
        <article className="flex flex-col justify-between xl:border-r xl:border-line xl:pr-8">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Revenue ledger · Today</p>
                <p className="mt-3 text-4xl font-extrabold tracking-tight text-ink md:text-5xl">
                  {formatCurrency(stats.revenue.today)}
                </p>
                <p className="mt-1.5 text-xs text-muted">Delivered sales minus approved refunds since 00:00 UTC</p>
              </div>
              <span className="tone-brand grid h-10 w-10 place-items-center rounded-xl">
                <IndianRupee size={18} />
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-3">
            {ledgerBreakdown.map((item) => (
              <div key={item.label}>
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.1em] text-muted">{item.label}</p>
                <p className="mt-1 text-base font-bold text-ink">{item.value}</p>
              </div>
            ))}
          </div>
        </article>

        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {orderCards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[1.45fr_1fr]">
        <RevenueChart series={stats.revenueSeries} />

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 border-b border-line pb-6 sm:grid-cols-4 xl:grid-cols-2">
            <div className="flex items-center gap-3">
              <Boxes size={17} className="shrink-0 text-brand" />
              <div>
                <p className="text-xl font-bold text-ink">{stats.totals.products}</p>
                <p className="text-xs text-muted">Products</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users size={17} className="shrink-0 text-brand" />
              <div>
                <p className="text-xl font-bold text-ink">{stats.totals.customers}</p>
                <p className="text-xs text-muted">Customers</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Package size={17} className="shrink-0 text-warning" />
              <div>
                <p className="text-xl font-bold text-ink">{stats.totals.lowStock}</p>
                <p className="text-xs text-muted">Low stock</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <TrendingUp size={17} className="shrink-0 text-brand" />
              <div>
                <p className="text-xl font-bold text-ink">{stats.totals.reviews}</p>
                <p className="text-xs text-muted">Reviews</p>
              </div>
            </div>
          </div>

          <section aria-labelledby="top-products-title">
            <p className="eyebrow">Best movers</p>
            <h3 id="top-products-title" className="mt-1 text-base font-bold text-ink">Top products</h3>
            <ol className="mt-4 divide-y divide-line border-y border-line">
              {stats.topProducts.length ? (
                stats.topProducts.map((product, index) => (
                  <li key={`${product.name}-${index}`} className="flex items-center gap-3 py-2.5">
                    <span className="tone-brand grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink">{product.name}</p>
                      <p className="text-[0.6875rem] text-muted">{product.units} units</p>
                    </div>
                    <span className="text-xs font-bold text-ink">{formatCurrency(product.revenue)}</span>
                  </li>
                ))
              ) : (
                <li className="py-6 text-center text-xs text-muted">No product movement yet.</li>
              )}
            </ol>
          </section>
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-line bg-elevated/60 backdrop-blur-md" aria-labelledby="recent-orders-title">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="eyebrow">Operations queue</p>
              <h3 id="recent-orders-title" className="mt-1 text-base font-bold text-ink">Recent orders</h3>
            </div>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
              View all <ArrowUpRight size={13} />
            </Link>
          </div>
          <AdminTable columns={recentOrderColumns} rows={stats.recentOrders} rowKey={(row) => row.id} empty="No orders recorded yet." caption="Recent orders" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-elevated/60 backdrop-blur-md" aria-labelledby="low-stock-title">
          <div className="border-b border-line px-5 py-4">
            <p className="eyebrow">Inventory alert</p>
            <h3 id="low-stock-title" className="mt-1 text-base font-bold text-ink">Low stock products</h3>
          </div>
          <AdminTable columns={lowStockColumns} rows={stats.lowStockProducts} rowKey={(row) => row.id} empty="All products have healthy stock." caption="Low stock products" />
        </div>
      </section>
    </div>
  );
}
