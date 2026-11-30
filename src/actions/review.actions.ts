"use server";

import { revalidatePath } from "next/cache";
import { getAuthUser } from "@/lib/auth-helpers";
import {
  deleteReview,
  ReviewError,
  upsertReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations";
import { failure, success, validationFailure } from "@/actions/action-result";
import type { ActionResult } from "@/types";

export async function submitReviewAction(input: {
  productId: string;
  rating: number;
  comment: string;
}): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return failure("Sign in to write a review.");

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    await upsertReview(user.id, parsed.data);
    revalidatePath(`/products/${parsed.data.productId}`);
    return success("Thank you. Your review has been saved.");
  } catch (error) {
    if (error instanceof ReviewError) return failure(error.message);
    return failure("The review could not be saved.");
  }
}

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return failure("Sign in to manage your review.");

  try {
    const productId = await deleteReview(reviewId, user.id, user.role);
    revalidatePath(`/products/${productId}`);
    revalidatePath("/admin/reviews");
    return success("Review deleted.");
  } catch (error) {
    if (error instanceof ReviewError) return failure(error.message);
    return failure("The review could not be deleted.");
  }
}
