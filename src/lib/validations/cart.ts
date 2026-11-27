import { z } from "zod";

export const cartItemSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required."),
  slug: z.string().optional(),
  name: z.string().trim().min(1),
  price: z.number().min(0),
  image: z.string(),
  variant: z.string().trim().min(1),
  quantity: z.number().int().min(1),
  stock: z.number().int().min(0).optional(),
});

export type CartItemInput = z.infer<typeof cartItemSchema>;

export const cartSchema = z.object({
  items: z.array(cartItemSchema),
});
