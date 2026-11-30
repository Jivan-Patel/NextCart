"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { saveCartAction, syncCartAction } from "@/actions/cart.actions";
import { useCartStore } from "@/lib/stores/cart.store";

const subscribe = () => () => {};

export function useClientHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function CartSync() {
  const { status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useClientHydrated();
  const items = useCartStore((state) => state.items);
  const setItems = useCartStore((state) => state.setItems);
  const clearCart = useCartStore((state) => state.clearCart);
  const previousStatus = useRef(status);
  const syncedSession = useRef(false);
  const lastSyncedJson = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!hydrated) return;

    if (status === "unauthenticated") {
      if (previousStatus.current === "authenticated") {
        syncedSession.current = false;
        lastSyncedJson.current = null;
        clearCart();
      }
      previousStatus.current = status;
      return;
    }

    if (status !== "authenticated") {
      previousStatus.current = status;
      return;
    }

    if (!syncedSession.current) {
      syncedSession.current = true;
      const snapshot = items;
      void syncCartAction(snapshot).then((result) => {
        if (result.success && result.data) {
          lastSyncedJson.current = JSON.stringify(result.data.items);
          setItems(result.data.items);
          if (pathname === "/checkout" || pathname === "/cart") {
            router.refresh();
          }
        }
      });
      previousStatus.current = status;
      return;
    }

    const serialized = JSON.stringify(items);
    if (lastSyncedJson.current === serialized) {
      previousStatus.current = status;
      return;
    }

    if (timer.current) clearTimeout(timer.current);
    const snapshot = items;
    timer.current = setTimeout(() => {
      void saveCartAction(snapshot).then((result) => {
        if (result.success && result.data) {
          lastSyncedJson.current = JSON.stringify(result.data.items);
        }
      });
    }, 150);

    previousStatus.current = status;
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [status, items, hydrated, pathname, router, setItems, clearCart]);

  return null;
}
