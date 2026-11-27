import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Enter recipient full name.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  address: z.string().trim().min(8, "Enter complete street address.").max(300),
  city: z.string().trim().min(2, "Enter city name.").max(80),
  state: z.string().trim().min(2, "Enter state name.").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode."),
  paymentMethod: z.literal("COD"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const reasonSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  reason: z.string().trim().min(5, "Please enter a reason of at least 5 characters.").max(500),
});

export const orderStatusSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  status: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(500).optional(),
});
