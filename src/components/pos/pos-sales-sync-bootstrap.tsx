"use client";

import { useEffect, useRef } from "react";
import { usePOSSales } from "@/hooks/pos/use-pos-sales";

const SYNC_INTERVAL_MS = 10_000;

export function POSSalesSyncBootstrap() {
  const syncAllPending = usePOSSales((state) => state.syncAllPending);
  const runningRef = useRef(false);

  useEffect(() => {
    const run = async () => {
      if (runningRef.current) return;
      runningRef.current = true;
      try {
        await syncAllPending();
      } finally {
        runningRef.current = false;
      }
    };

    const onOnline = () => {
      void run();
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void run();
      }
    };

    void run();
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisibility);
    const interval = window.setInterval(() => {
      void run();
    }, SYNC_INTERVAL_MS);

    return () => {
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(interval);
    };
  }, [syncAllPending]);

  return null;
}

