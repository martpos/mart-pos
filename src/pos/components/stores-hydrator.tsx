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
  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    if (!_hasHydrated || isLoaded) return;
    (async () => {
      const ok = await hydrateFromCookie();
      if (!ok && !activeStore) {
        fetchStores();
      }
    })();
    didRun.current = true;
  }, [_hasHydrated, isLoaded, fetchStores, hydrateFromCookie, activeStore]);

  return null;
}
