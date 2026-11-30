"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

type CartState = {
  items: CartItemDTO[];
  addItem: (item: CartItemDTO) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: CartItemDTO[]) => void;
};

function clampQuantity(quantity: number, stock: number) {
  const max = Math.max(1, stock);
  return Math.min(Math.max(1, quantity), max);
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (incoming) => {
        if (incoming.stock <= 0) return;
        set((state) => {
          const index = state.items.findIndex(
            (item) =>
              item.productId === incoming.productId && item.variant === incoming.variant,
          );
          if (index >= 0) {
            const next = [...state.items];
            const current = next[index];
            next[index] = {
              ...current,
              slug: incoming.slug || current.slug,
              name: incoming.name || current.name,
              price: incoming.price,
              image: incoming.image || current.image,
              stock: incoming.stock,
              quantity: clampQuantity(current.quantity + incoming.quantity, incoming.stock),
            };
            return { items: next };
          }
          return {
            items: [
              ...state.items,
              {
                ...incoming,
                quantity: clampQuantity(incoming.quantity, incoming.stock),
              },
            ],
          };
        });
      },

      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.productId === productId && item.variant === variant),
          ),
        })),

      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId && item.variant === variant
              ? { ...item, quantity: clampQuantity(item.quantity + 1, item.stock) }
              : item,
          ),
        })),

      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId && item.variant === variant
              ? { ...item, quantity: Math.max(1, item.quantity - 1) }
              : item,
          ),
        })),

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),
    }),
    {
      name: "nextcart-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
