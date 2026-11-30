"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth-helpers";
import {
  cancelOrder,
  OrderError,
  placeOrder,
  requestReturn,
  updateOrderStatus,
} from "@/lib/services/order.service";
import { checkoutSchema, orderStatusSchema, reasonSchema, type CheckoutInput } from "@/lib/validations";
import { failure, success, validationFailure } from "@/actions/action-result";
import type { ActionResult } from "@/types";

function revalidateOrderPaths(id: string) {
  revalidatePath("/orders");
  revalidatePath(`/orders/${id}`);
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}

export async function placeOrderAction(input: CheckoutInput): Promise<ActionResult<{ orderId: string }>> {
  const user = await getAuthUser();
  if (!user) return failure("Your session expired. Please sign in again.");

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  let orderId = "";
  try {
    const order = await placeOrder(user.id, parsed.data);
    orderId = order.id;
  } catch (error) {
    if (error instanceof OrderError) return failure(error.message);
    return failure("We could not place your order. Please try again.");
  }

  revalidateOrderPaths(orderId);
  redirect(`/orders/${orderId}/success`);
}

export async function cancelOrderAction(input: { orderId: string; reason: string }): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return failure("Your session expired. Please sign in again.");
  const parsed = reasonSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const order = await cancelOrder(user.id, parsed.data.orderId, parsed.data.reason);
    revalidateOrderPaths(order.id);
    return success("Order cancelled. Stock has been restored.");
  } catch (error) {
    if (error instanceof OrderError) return failure(error.message);
    return failure("The order could not be cancelled.");
  }
}

export async function requestReturnAction(input: { orderId: string; reason: string }): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return failure("Your session expired. Please sign in again.");
  const parsed = reasonSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const order = await requestReturn(user.id, parsed.data.orderId, parsed.data.reason);
    revalidateOrderPaths(order.id);
    return success("Return request submitted for review.");
  } catch (error) {
    if (error instanceof OrderError) return failure(error.message);
    return failure("The return request could not be submitted.");
  }
}

export async function updateOrderStatusAction(input: {
  orderId: string;
  status: string;
  reason?: string;
}): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return failure("Your session expired. Please sign in again.");
  if (user.role !== "ADMIN") return failure("Only administrators can update order status.");

  const parsed = orderStatusSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const order = await updateOrderStatus({
      orderId: parsed.data.orderId,
      to: parsed.data.status,
      role: "ADMIN",
      actorId: user.id,
      reason: parsed.data.reason,
    });
    revalidateOrderPaths(order.id);
    return success(`Order marked ${order.status.replaceAll("_", " ").toLowerCase()}.`);
  } catch (error) {
    if (error instanceof OrderError) return failure(error.message);
    return failure("The order status could not be updated.");
  }
}
