import "server-only";
import {
  getAllTimeRange,
  getLastNDaysRange,
  getLastWeekRange,
  getThisMonthRange,
  getThisWeekRange,
  getTodayRange,
  getYesterdayRange,
  type DateRange,
} from "@/lib/date-ranges";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeOrder, type LeanOrder } from "@/lib/services/order.service";
import { serializeProduct, type LeanProduct } from "@/lib/services/product.service";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { Review } from "@/models/Review";
import { User } from "@/models/User";
import type { DashboardStats } from "@/types";

async function sumRevenue(range: DateRange, inclusiveEnd = true) {
  const createdAt = inclusiveEnd
    ? { $gte: range.start, $lte: range.end }
    : { $gte: range.start, $lt: range.end };

  const [row] = await RevenueEntry.aggregate<{ _id: null; total: number }>([
    { $match: { createdAt } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return row?.total ?? 0;
}

function buildDayKeys(days: number, now = new Date()) {
  const keys: { key: string; label: string }[] = [];
  const start = getLastNDaysRange(days, now).start;
  for (let offset = 0; offset < days; offset += 1) {
    const day = new Date(start);
    day.setUTCDate(day.getUTCDate() + offset);
    const key = day.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    }).format(day);
    keys.push({ key, label });
  }
  return keys;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await connectToDatabase();
  const now = new Date();
  const last7Range = getLastNDaysRange(7, now);

  const [
    statusCounts,
    today,
    yesterday,
    thisWeek,
    lastWeek,
    thisMonth,
    totalRevenue,
    dailySeriesRows,
    productsCount,
    customersCount,
    lowStockCount,
    reviewsCount,
    recentOrderDocs,
    lowStockDocs,
    topProductRows,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    sumRevenue(getTodayRange(now), true),
    sumRevenue(getYesterdayRange(now), false),
    sumRevenue(getThisWeekRange(now), true),
    sumRevenue(getLastWeekRange(now), false),
    sumRevenue(getThisMonthRange(now), true),
    sumRevenue(getAllTimeRange(), true),
    RevenueEntry.aggregate<{ _id: string; amount: number }>([
      { $match: { createdAt: { $gte: last7Range.start, $lte: last7Range.end } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } },
          amount: { $sum: "$amount" },
        },
      },
    ]),
    Product.countDocuments(),
    User.countDocuments({ role: "USER" }),
    Product.countDocuments({ isActive: true, stock: { $lte: 5 } }),
    Review.countDocuments(),
    Order.find()
      .populate({ path: "user", model: User, select: "name email" })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean<LeanOrder[]>(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1, updatedAt: -1 })
      .limit(8)
      .lean<LeanProduct[]>(),
    Order.aggregate<{ _id: string; units: number; revenue: number }>([
      { $match: { status: { $nin: ["CANCELLED", "REJECTED", "RETURNED"] } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.name",
          units: { $sum: "$items.quantity" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        },
      },
      { $sort: { units: -1, revenue: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const counts = new Map(statusCounts.map((entry) => [entry._id, entry.count]));
  const totalOrders = statusCounts.reduce((sum, entry) => sum + entry.count, 0);
  const pending = counts.get("PENDING") ?? 0;
  const inProgress = (counts.get("CONFIRMED") ?? 0) + (counts.get("SHIPPED") ?? 0);
  const delivered = counts.get("DELIVERED") ?? 0;
  const cancelled = (counts.get("CANCELLED") ?? 0) + (counts.get("REJECTED") ?? 0);
  const returnRequests = counts.get("RETURN_REQUESTED") ?? 0;

  const seriesMap = new Map(dailySeriesRows.map((row) => [row._id, row.amount]));
  const revenueSeries = buildDayKeys(7, now).map(({ key, label }) => ({
    label,
    amount: seriesMap.get(key) ?? 0,
  }));

  return {
    orders: {
      total: totalOrders,
      pending,
      inProgress,
      delivered,
      cancelled,
      returnRequests,
    },
    revenue: {
      today,
      yesterday,
      thisWeek,
      lastWeek,
      thisMonth,
      total: totalRevenue,
    },
    revenueSeries,
    totals: {
      products: productsCount,
      customers: customersCount,
      lowStock: lowStockCount,
      reviews: reviewsCount,
    },
    recentOrders: recentOrderDocs.map(serializeOrder),
    lowStockProducts: lowStockDocs.map(serializeProduct),
    topProducts: topProductRows.map((row) => ({
      name: row._id,
      units: row.units,
      revenue: row.revenue,
    })),
  };
}
