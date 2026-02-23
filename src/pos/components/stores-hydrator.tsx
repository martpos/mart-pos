"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/pos/hooks/use-stores";

export function StoresHydrator() {
  const {
    fetchStores,
    isLoaded,
    _hasHydrated,
    hydrateFromCookie,
    activeStore,
  } = useStore();
  const bootstrapPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (bootstrapPromiseRef.current) return;

    bootstrapPromiseRef.current = (async () => {
      const ok = await hydrateFromCookie();
      if (!ok && !useStore.getState().activeStore) {
        await fetchStores();
        console.log("first");
      }
    })().finally(() => {
      bootstrapPromiseRef.current = null;
    });
  }, [_hasHydrated, isLoaded, fetchStores, hydrateFromCookie, activeStore]);

  return null;
}
