import type { Metadata } from "next";
import { CartPage } from "@/components/store/cart-view";

export const metadata: Metadata = {
  title: "Shopping cart",
  description: "Review your selected items before checkout.",
};

export default function CartRoutePage() {
  return <CartPage />;
}
