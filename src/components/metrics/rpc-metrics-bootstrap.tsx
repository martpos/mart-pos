"use client";

import { useEffect } from "react";
import {
  exposeRpcMetricsToWindow,
  printRpcMetricsSummary,
} from "@/lib/metrics/rpc-metrics";

const REPORT_INTERVAL_MS = 60_000;

export function RPCMetricsBootstrap() {
  useEffect(() => {
    exposeRpcMetricsToWindow();

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        printRpcMetricsSummary();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    const interval = window.setInterval(() => {
      printRpcMetricsSummary();
    }, REPORT_INTERVAL_MS);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.clearInterval(interval);
    };
  }, []);

  return null;
}

