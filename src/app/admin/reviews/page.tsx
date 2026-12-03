import Link from "next/link";
import type { Metadata } from "next";
import { Flag, Filter, MessageSquare, Star } from "lucide-react";
import { Types } from "mongoose";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { ReviewActions } from "@/components/admin/review-actions";
import { StatCard } from "@/components/admin/stat-card";
import { buttonStyles } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { Rating } from "@/components/ui/rating";
import { requireAdminPage } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { listAllReviews } from "@/lib/services/review.service";
import { formatDate, truncate } from "@/lib/utils";
import { Product } from "@/models/Product";
import type { ReviewDTO } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Moderate customer reviews and monitor product sentiment.",
};

const ratingOptions = new Set(["ALL", "1", "2", "3", "4", "5"]);
const limit = 12;

type ReviewsPageProps = {
  searchParams: Promise<{ rating?: string | string[]; search?: string | string[]; page?: string | string[] }>;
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

async function getProductNames(reviews: ReviewDTO[]) {
  const ids = [...new Set(reviews.map((review) => review.product))];
  const validIds = ids.filter((id) => Types.ObjectId.isValid(id)).map((id) => new Types.ObjectId(id));
  if (!validIds.length) return new Map<string, string>();

  try {
    await connectToDatabase();
    const products = await Product.find({ _id: { $in: validIds } })
      .select("name")
      .lean<{ _id: Types.ObjectId; name: string }[]>();
    return new Map(products.map((product) => [product._id.toString(), product.name]));
  } catch {
    return new Map<string, string>();
  }
}

export default async function AdminReviewsPage({ searchParams }: ReviewsPageProps) {
  await requireAdminPage("/admin/reviews");
  const params = await searchParams;
  const requestedRating = typeof params.rating === "string" ? params.rating : "ALL";
  const rating = ratingOptions.has(requestedRating) ? requestedRating : "ALL";
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const requestedPage = typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const reviews = await listAllReviews();
  const productNames = await getProductNames(reviews);
  const pattern = search ? new RegExp(escapeRegex(search), "i") : null;

  const filtered = reviews
    .map((review) => ({ ...review, productName: productNames.get(review.product) ?? "Unknown product" }))
    .filter((review) => (rating === "ALL" || review.rating === Number(rating)))
    .filter((review) =>
      pattern
        ? pattern.test(review.comment) ||
          pattern.test(review.userName) ||
          pattern.test(review.productName)
        : true,
    );

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(page, totalPages);
  const items = filtered.slice((currentPage - 1) * limit, currentPage * limit);
  const average = reviews.length
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    : 0;
  const critical = reviews.filter((review) => review.rating <= 2).length;

  type AdminReviewRow = ReviewDTO & { productName: string };

  const columns: AdminTableColumn<AdminReviewRow>[] = [
    {
      key: "reviewer",
      label: "Reviewer",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="tone-brand grid h-8 w-8 shrink-0 place-items-center rounded-full text-[0.625rem] font-bold">
            {initials(row.userName)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{row.userName}</p>
            <p className="text-[0.625rem] text-muted">{formatDate(row.createdAt)}</p>
          </div>
        </div>
      ),
    },
    {
      key: "product",
      label: "Product",
      render: (row) => (
        <Link href={`/products/${row.product}`} className="font-medium text-ink hover:text-brand-strong">
          {truncate(row.productName, 42)}
        </Link>
      ),
    },
    { key: "rating", label: "Score", render: (row) => <Rating value={row.rating} size={12} /> },
    { key: "comment", label: "Comment", render: (row) => <span className="text-ink">{truncate(row.comment, 96)}</span> },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (row) => <ReviewActions reviewId={row.id} />,
    },
  ];

  return (
    <div className="space-y-6">
      <header className="animate-fade-up flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Voice of customer</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Reviews</h1>
          <p className="mt-1 text-sm text-muted">{total} {total === 1 ? "review" : "reviews"} in the current view.</p>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-line bg-elevated px-3 py-2 text-xs text-muted">
          <MessageSquare size={14} className="text-brand-strong" />
          Latest {reviews.length} submissions
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Average score" value={average.toFixed(1)} detail="Across all loaded reviews" icon={Star} tone="brand" />
        <StatCard label="Critical reviews" value={critical} detail="Rated two stars or lower" icon={Flag} tone="danger" />
        <StatCard label="Total reviews" value={reviews.length} detail="Most recent first" icon={MessageSquare} tone="ochre" />
      </div>

      <form method="get" className="animate-fade-up flex flex-wrap items-end gap-3 border-b border-line pb-5" role="search">
        <div className="min-w-[10rem] flex-1">
          <label htmlFor="review-rating-filter" className="field-label">Score</label>
          <select id="review-rating-filter" name="rating" defaultValue={rating} className="field-base h-9 py-1">
            <option value="ALL">All scores</option>
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>
                {value} {value === 1 ? "star" : "stars"}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[14rem] flex-[2]">
          <label htmlFor="review-search" className="field-label">Search</label>
          <input
            id="review-search"
            name="search"
            defaultValue={search}
            placeholder="Reviewer, product, or comment"
            className="field-base h-9 py-1"
          />
        </div>
        <button type="submit" className={buttonStyles("primary", "md")}>
          <Filter size={15} />
          Apply
        </button>
        {(rating !== "ALL" || search) && (
          <Link href="/admin/reviews" className={buttonStyles("ghost", "md")}>
            Clear
          </Link>
        )}
      </form>

      <section className="animate-fade-up overflow-hidden rounded-2xl border border-line bg-elevated/60 backdrop-blur-md" aria-labelledby="admin-reviews-title">
        <div className="border-b border-line px-5 py-4">
          <p className="eyebrow">Moderation</p>
          <h2 id="admin-reviews-title" className="mt-1 text-base font-bold text-ink">Review register</h2>
        </div>
        <AdminTable columns={columns} rows={items} rowKey={(row) => row.id} empty="No reviews match the current filters." caption="Review register" />
      </section>

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        basePath="/admin/reviews"
        params={{ rating: rating === "ALL" ? undefined : rating, search }}
      />
    </div>
  );
}
