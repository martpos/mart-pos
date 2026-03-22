"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/hooks/pos/use-stores";

export function StoresHydrator() {
  const {
    fetchStores,
    hydrateFromCookie,
    refreshActiveStoreFromServer,
  } = useStore();
  const bootstrapPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (bootstrapPromiseRef.current) return;

    bootstrapPromiseRef.current = (async () => {
      await hydrateFromCookie();
      // Hydrate optimistically from cookie, then always reconcile against
      // the current server list so a stale store is replaced on reload.
      await fetchStores(true);
      await refreshActiveStoreFromServer();
    })().finally(() => {
      bootstrapPromiseRef.current = null;
    });
  }, [fetchStores, hydrateFromCookie, refreshActiveStoreFromServer]);

  return null;
}
