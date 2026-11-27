import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const productVariantSchema = z.object({
  label: z.string().trim().min(1, "Variant label is required."),
  sku: z.string().trim().min(1, "Variant SKU is required."),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters.").max(140),
  slug: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(160).optional()),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(3000),
  price: z.number().min(1, "Price must be at least 1."),
  stock: z.number().int().min(0, "Stock cannot be negative."),
  category: z.string().trim().min(2, "Category is required.").max(80),
  subCategory: z.string().trim().min(2, "Subcategory is required.").max(80),
  brand: z.string().trim().min(2, "Brand is required.").max(80),
  images: z.array(z.string().trim().url("Each image must be a valid URL.")).min(1, "Add at least one image URL."),
  variants: z.array(productVariantSchema).default([]),
  rating: z.number().min(0).max(5).default(0),
  numReviews: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  badge: z.preprocess(emptyToUndefined, z.string().trim().max(40).optional()),
  featured: z.boolean().default(false),
  newArrival: z.boolean().default(false),
});

export type ProductInput = z.infer<typeof productSchema>;

export const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters.").max(140),
  slug: z.string().trim().optional(),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(3000),
  price: z
    .number({ message: "Enter a valid price." })
    .refine((value) => Number.isFinite(value), "Enter a valid price.")
    .min(1, "Price must be at least 1."),
  stock: z
    .number({ message: "Enter a valid stock count." })
    .refine((value) => Number.isFinite(value), "Enter a valid stock count.")
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative."),
  category: z.string().trim().min(2, "Category is required.").max(80),
  subCategory: z.string().trim().min(2, "Subcategory is required.").max(80),
  brand: z.string().trim().min(2, "Brand is required.").max(80),
  images: z
    .string()
    .trim()
    .min(1, "Add at least one image URL.")
    .refine(
      (value) =>
        value
          .split(/[\n,]/)
          .map((item) => item.trim())
          .filter(Boolean)
          .every((item) => {
            try {
              const url = new URL(item);
              return url.protocol === "http:" || url.protocol === "https:";
            } catch {
              return false;
            }
          }),
      "Every image entry must be a valid http/https URL.",
    ),
  variants: z.string().trim().min(1, "Add at least one variant (e.g. Standard|SKU-01)."),
  rating: z.number().min(0).max(5),
  numReviews: z.number().int().min(0),
  isActive: z.boolean(),
  badge: z.string().trim().optional(),
  featured: z.boolean(),
  newArrival: z.boolean(),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export const productQuerySchema = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  category: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  subCategory: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  brand: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  sort: z.enum(["newest", "price-asc", "price-desc", "rating", "name"]).optional(),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(48).optional()),
  minPrice: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  maxPrice: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  ids: z.preprocess(emptyToUndefined, z.string().trim().optional()),
});
