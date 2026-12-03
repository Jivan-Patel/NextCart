"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Info, Trash2 } from "lucide-react";
import { deleteReviewAction } from "@/actions/review.actions";
import { buttonStyles } from "@/components/ui/button";

export function ReviewActions({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm("Delete this review? The product rating will be recalculated.");
    if (!confirmed) return;

    setPending(true);
    setMessage("");
    const result = await deleteReviewAction(reviewId);
    setPending(false);
    setMessage(result.message);
    setFailed(!result.success);
    if (result.success) router.refresh();
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void handleDelete()}
        disabled={pending}
        className={buttonStyles("danger", "sm")}
        aria-label="Delete review"
      >
        <Trash2 size={13} />
        {pending ? "Working" : "Delete"}
      </button>
      {message && (
        <span
          role={failed ? "alert" : "status"}
          className={`max-w-[10rem] text-right text-[0.625rem] leading-3 ${failed ? "text-danger" : "text-success"}`}
        >
          {failed ? <><Info size={10} className="mr-1 inline" />{message}</> : <><Check size={10} className="mr-1 inline" />{message}</>}
        </span>
      )}
    </div>
  );
}
