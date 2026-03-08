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
    refreshActiveStoreFromServer,
  } = useStore();
  const bootstrapPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (bootstrapPromiseRef.current) return;

    bootstrapPromiseRef.current = (async () => {
      const ok = await hydrateFromCookie();
      if (!ok && !useStore.getState().activeStore) {
        await fetchStores();
      }
      // Optimistic hydration first, then refresh active store snapshot.
      await refreshActiveStoreFromServer();
    })().finally(() => {
      bootstrapPromiseRef.current = null;
    });
  }, [
    _hasHydrated,
    isLoaded,
    fetchStores,
    hydrateFromCookie,
    activeStore,
    refreshActiveStoreFromServer,
  ]);

  return null;
}
