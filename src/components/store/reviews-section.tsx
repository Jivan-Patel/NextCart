"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useSession } from "next-auth/react";
import { CheckCircle2, MessageSquare, Send, Star, Trash2 } from "lucide-react";
import { deleteReviewAction, submitReviewAction } from "@/actions/review.actions";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Rating } from "@/components/ui/rating";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatDate } from "@/lib/utils";
import type { ReviewDTO } from "@/types";

type Notice = { tone: "success" | "error"; text: string };

export function ReviewsSection({
  productId,
  productSlug,
  initialReviews,
  canReview,
}: {
  productId: string;
  productSlug: string;
  initialReviews: ReviewDTO[];
  canReview: boolean;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [reviewsOverride, setReviewsOverride] = useState<ReviewDTO[] | null>(null);
  const [draft, setDraft] = useState<{ id?: string; rating: number; comment: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const currentUserId = session?.user?.id;
  const reviews = reviewsOverride ?? initialReviews;
  const myReview = reviews.find((review) => review.user === currentUserId);
  const myReviewId = myReview?.id;
  const activeDraft = draft && draft.id === myReviewId ? draft : null;
  const rating = activeDraft?.rating ?? myReview?.rating ?? 5;
  const comment = activeDraft?.comment ?? myReview?.comment ?? "";
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await submitReviewAction({ productId, rating, comment });
      if (!result.success) {
        setNotice({ tone: "error", text: result.message });
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setNotice({ tone: "success", text: result.message });
      setReviewsOverride([
        {
          id: myReview?.id ?? `pending-${Date.now()}`,
          product: productId,
          user: currentUserId ?? "",
          userName: session?.user?.name ?? "You",
          rating,
          comment: comment.trim(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        ...reviews.filter((review) => review.id !== myReview?.id),
      ]);
      setDraft(null);
      router.refresh();
    });
  };

  const handleDelete = async (reviewId: string) => {
    if (!window.confirm("Delete this review?")) return;
    setNotice(null);
    setDeletingId(reviewId);
    const result = await deleteReviewAction(reviewId);
    setDeletingId(null);
    if (!result.success) {
      setNotice({ tone: "error", text: result.message });
      return;
    }
    setNotice({ tone: "success", text: result.message });
    setReviewsOverride(reviews.filter((review) => review.id !== reviewId));
    setDraft(null);
    router.refresh();
  };

  const ratingError = fieldErrors.rating?.[0];
  const commentError = fieldErrors.comment?.[0];

  return (
    <section className="mt-16" id="reviews">
      <SectionHeading
        eyebrow="Customer feedback"
        title="Reviews from verified buyers"
        description="Real notes from customers who received this product. Only delivered orders can leave a review."
        action={<Rating value={average} count={reviews.length} size={16} />}
      />

      {status === "unauthenticated" ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-line py-4">
          <div>
            <p className="text-sm font-bold text-ink">Want to review this product?</p>
            <p className="mt-1 text-sm text-muted">Sign in to check your delivery eligibility.</p>
          </div>
          <Link href={`/login?callbackUrl=${encodeURIComponent(`/products/${productSlug}#reviews`)}`} className={buttonStyles("outline", "sm")}>
            Sign in to review
          </Link>
        </div>
      ) : !canReview ? (
        <div className="mt-6 flex items-start gap-3 border-y border-line py-4">
          <MessageSquare size={18} className="mt-0.5 shrink-0 text-brand" />
          <div>
            <p className="text-sm font-bold text-ink">Reviews unlock after delivery</p>
            <p className="mt-1 text-sm leading-6 text-muted">
              Once an order containing this product is delivered, you can write a review here.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 border-y border-line py-5" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">{myReview ? "Edit your review" : "Write a review"}</p>
              <p className="mt-1 text-xs text-muted">
                Reviewing as {session?.user?.name ?? session?.user?.email ?? "you"}
              </p>
            </div>
            <Badge tone="success">Verified purchase</Badge>
          </div>

          <div className="mt-5">
            <span className="field-label">Your rating</span>
            <div role="radiogroup" aria-label="Rating" aria-describedby={ratingError ? "rating-error" : undefined} className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value > 1 ? "s" : ""}`}
                  onClick={() => setDraft({ id: myReviewId, rating: value, comment })}
                  className="grid h-9 w-9 place-items-center rounded-xl transition hover:bg-surface-soft"
                >
                  <Star size={20} className={value <= rating ? "fill-brand-warm text-brand-warm" : "text-line-strong"} />
                </button>
              ))}
            </div>
            {ratingError && (
              <p id="rating-error" role="alert" className="field-error">{ratingError}</p>
            )}
          </div>

          <label className="mt-5 block">
            <span className="field-label">Your review</span>
            <textarea
              value={comment}
              onChange={(event) => setDraft({ id: myReviewId, rating, comment: event.target.value })}
              rows={5}
              placeholder="What did you like? How is the quality and fit for purpose?"
              aria-invalid={Boolean(commentError)}
              aria-describedby={commentError ? "comment-error" : undefined}
              className="field-base min-h-32 resize-y"
            />
            {commentError && (
              <p id="comment-error" role="alert" className="field-error">{commentError}</p>
            )}
          </label>

          {notice && (
            <p
              role="alert"
              className={`mt-4 rounded-xl px-3 py-2 text-sm ${
                notice.tone === "success" ? "tone-success" : "tone-danger"
              }`}
            >
              {notice.text}
            </p>
          )}

          <button type="submit" disabled={pending || deletingId !== null} className={buttonStyles("primary", "md", "mt-4")}>
            <Send size={15} />
            {pending ? "Saving..." : myReview ? "Update review" : "Submit review"}
          </button>
        </form>
      )}

      <div className="mt-6 divide-y divide-line border-t border-line">
        {reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Be the first verified buyer to share how this product performed."
            icon={<MessageSquare size={24} />}
          />
        ) : (
          reviews.map((review) => (
            <article key={review.id} className="py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="tone-brand grid h-9 w-9 place-items-center rounded-full text-sm font-bold">
                    {review.userName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink">{review.userName}</p>
                    <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Rating value={review.rating} size={13} />
                  <Badge tone="success">Verified purchase</Badge>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted">{review.comment}</p>
              {review.user === currentUserId && (
                <button
                  type="button"
                  onClick={() => void handleDelete(review.id)}
                  disabled={deletingId === review.id || pending}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-danger transition hover:underline disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  {deletingId === review.id ? "Deleting..." : "Delete review"}
                </button>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const update = (key: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (values.name.trim().length < 2) nextErrors.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (values.subject.trim().length < 3) nextErrors.subject = "Add a short subject.";
    if (values.message.trim().length < 10) nextErrors.message = "Tell us a little more (at least 10 characters).";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setSent(true);
  };

  if (sent) {
    return (
      <div className="border-y border-line py-10 text-center">
        <div className="tone-success mx-auto grid h-14 w-14 place-items-center rounded-2xl">
          <CheckCircle2 size={26} />
        </div>
        <h3 className="mt-5 text-xl font-bold text-ink">Message ready to send</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
          Thanks {values.name.trim()}. Our support desk typically replies within one business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setValues({ name: "", email: "", subject: "", message: "" });
            setErrors({});
            setSent(false);
          }}
          className={buttonStyles("outline", "sm", "mt-6")}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5 border-t border-line pt-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">Full name</span>
          <input
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className="field-base"
          />
          {errors.name && <p id="contact-name-error" role="alert" className="field-error">{errors.name}</p>}
        </label>
        <label className="block">
          <span className="field-label">Email address</span>
          <input
            type="email"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className="field-base"
          />
          {errors.email && <p id="contact-email-error" role="alert" className="field-error">{errors.email}</p>}
        </label>
      </div>
      <label className="block">
        <span className="field-label">Subject</span>
        <input
          value={values.subject}
          onChange={(event) => update("subject", event.target.value)}
          placeholder="How can we help?"
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          className="field-base"
        />
        {errors.subject && <p id="contact-subject-error" role="alert" className="field-error">{errors.subject}</p>}
      </label>
      <label className="block">
        <span className="field-label">Message</span>
        <textarea
          value={values.message}
          onChange={(event) => update("message", event.target.value)}
          rows={6}
          placeholder="Share the details of your question or request."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className="field-base min-h-40 resize-y"
        />
        {errors.message && <p id="contact-message-error" role="alert" className="field-error">{errors.message}</p>}
      </label>
      <button type="submit" className={buttonStyles("primary", "lg", "w-full sm:w-auto")}>
        <Send size={16} /> Send message
      </button>
    </form>
  );
}
