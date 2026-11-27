import "server-only";
import { Types } from "mongoose";
import { Review } from "@/models/Review";
import { Product } from "@/models/Product";
import { connectToDatabase } from "@/lib/mongodb";
import { getDeliveredProductIds } from "@/lib/services/order.service";
import type { ReviewDTO, Role } from "@/types";

export class ReviewError extends Error {
  code: number;

  constructor(message: string, code = 400) {
    super(message);
    this.code = code;
  }
}

type ReviewUser = { _id: Types.ObjectId; name: string } | Types.ObjectId;

type LeanReview = {
  _id: Types.ObjectId;
  product: Types.ObjectId;
  user: ReviewUser;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
};

function userName(user: ReviewUser) {
  if (typeof user === "object" && "_id" in user && "name" in user) return user.name;
  return "Customer";
}

function serializeReview(review: LeanReview): ReviewDTO {
  return {
    id: review._id.toString(),
    product: review.product.toString(),
    user:
      typeof review.user === "object" && "_id" in review.user
        ? review.user._id.toString()
        : String(review.user),
    userName: userName(review.user),
    rating: review.rating,
    comment: review.comment,
    createdAt: new Date(review.createdAt).toISOString(),
    updatedAt: new Date(review.updatedAt).toISOString(),
  };
}

function populateUser() {
  return { path: "user", model: "User", select: "name" };
}

export async function listReviews(productId: string): Promise<ReviewDTO[]> {
  try {
    await connectToDatabase();
    if (!Types.ObjectId.isValid(productId)) return [];
    const reviews = await Review.find({ product: new Types.ObjectId(productId) })
      .populate(populateUser())
      .sort({ createdAt: -1 })
      .lean<LeanReview[]>();
    return reviews.map(serializeReview);
  } catch {
    return [];
  }
}

export async function getMyReview(productId: string, userId: string) {
  try {
    await connectToDatabase();
    if (!Types.ObjectId.isValid(productId) || !Types.ObjectId.isValid(userId)) return null;
    const review = await Review.findOne({
      product: new Types.ObjectId(productId),
      user: new Types.ObjectId(userId),
    })
      .populate(populateUser())
      .lean<LeanReview | null>();
    return review ? serializeReview(review) : null;
  } catch {
    return null;
  }
}

export async function canReviewProduct(userId: string, productId: string) {
  if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(productId)) return false;
  const deliveredIds = await getDeliveredProductIds(userId);
  return deliveredIds.includes(productId);
}

export async function upsertReview(
  userId: string,
  input: { productId: string; rating: number; comment: string },
): Promise<ReviewDTO> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(input.productId)) {
    throw new ReviewError("Invalid review request.", 400);
  }
  if (!(await canReviewProduct(userId, input.productId))) {
    throw new ReviewError("You can review a product only after receiving it in a delivered order.", 403);
  }

  const review = await Review.findOneAndUpdate(
    { product: new Types.ObjectId(input.productId), user: new Types.ObjectId(userId) },
    {
      $set: {
        rating: input.rating,
        comment: input.comment,
      },
      $setOnInsert: {
        product: new Types.ObjectId(input.productId),
        user: new Types.ObjectId(userId),
      },
    },
    { upsert: true, new: true, runValidators: true },
  )
    .populate(populateUser())
    .lean<LeanReview>();

  await recalculateProductRating(input.productId);
  return serializeReview(review);
}

export async function deleteReview(
  reviewId: string,
  userId: string,
  role: Role = "USER",
): Promise<string> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(reviewId)) throw new ReviewError("Review not found.", 404);
  const review = await Review.findById(new Types.ObjectId(reviewId)).lean<LeanReview | null>();
  if (!review) throw new ReviewError("Review not found.", 404);
  const ownerId = typeof review.user === "object" && "_id" in review.user ? review.user._id.toString() : String(review.user);
  if (role !== "ADMIN" && ownerId !== userId) {
    throw new ReviewError("You can only delete your own reviews.", 403);
  }

  await Review.deleteOne({ _id: new Types.ObjectId(reviewId) });
  await recalculateProductRating(review.product.toString());
  return review.product.toString();
}

export async function listAllReviews(): Promise<ReviewDTO[]> {
  try {
    await connectToDatabase();
    const reviews = await Review.find()
      .populate(populateUser())
      .sort({ createdAt: -1 })
      .limit(100)
      .lean<LeanReview[]>();
    return reviews.map(serializeReview);
  } catch {
    return [];
  }
}

export async function recalculateProductRating(productId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(productId)) return;
  const [stats] = await Review.aggregate<{ _id: null; average: number; count: number }>([
    { $match: { product: new Types.ObjectId(productId) } },
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Product.updateOne(
    { _id: new Types.ObjectId(productId) },
    {
      $set: {
        rating: stats ? Math.round(stats.average * 10) / 10 : 0,
        numReviews: stats?.count ?? 0,
      },
    },
  );
}
