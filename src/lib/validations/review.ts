import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required."),
  rating: z
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Select at least 1 star.")
    .max(5, "Rating cannot exceed 5 stars."),
  comment: z
    .string()
    .trim()
    .min(5, "Share at least 5 characters about your experience.")
    .max(1000, "Review cannot exceed 1000 characters."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
