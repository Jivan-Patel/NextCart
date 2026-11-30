"use server";

import { getAuthUser } from "@/lib/auth-helpers";
import { clearCart, getCart, mergeCart, setCartItems } from "@/lib/services/cart.service";
import { cartSchema } from "@/lib/validations";
import { failure, success, validationFailure } from "@/actions/action-result";
import type { CartItemInput } from "@/lib/validations";
import type { ActionResult, CartDTO, CartItemDTO } from "@/types";

function parseItems(items: CartItemDTO[]) {
  return cartSchema.safeParse({ items });
}

function normalizeItems(items: CartItemInput[]) {
  return items.map((item) => ({ ...item, slug: item.slug ?? "", stock: item.stock ?? 0 }));
}

export async function syncCartAction(items: CartItemDTO[]): Promise<ActionResult<CartDTO>> {
  const user = await getAuthUser();
  if (!user) return failure("Sign in to sync your cart.");
  const parsed = parseItems(items);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const cart = await mergeCart(user.id, normalizeItems(parsed.data.items));
    return success("Cart synced.", cart);
  } catch {
    return failure("Your cart could not be synced right now.");
  }
}

export async function saveCartAction(items: CartItemDTO[]): Promise<ActionResult<CartDTO>> {
  const user = await getAuthUser();
  if (!user) return failure("Sign in to save your cart.");
  const parsed = parseItems(items);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const cart = await setCartItems(user.id, normalizeItems(parsed.data.items));
    return success("Cart saved.", cart);
  } catch {
    return failure("Your cart could not be saved right now.");
  }
}

export async function getSavedCartAction(): Promise<ActionResult<CartDTO>> {
  const user = await getAuthUser();
  if (!user) return failure("Sign in to view your saved cart.");
  try {
    return success("Cart loaded.", await getCart(user.id));
  } catch {
    return failure("Your cart could not be loaded right now.");
  }
}

export async function clearCartAction(): Promise<ActionResult> {
  const user = await getAuthUser();
  if (!user) return failure("Sign in to clear your saved cart.");
  try {
    await clearCart(user.id);
    return success("Cart cleared.");
  } catch {
    return failure("Your cart could not be cleared.");
  }
}
