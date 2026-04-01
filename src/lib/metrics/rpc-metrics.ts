"use client";

type RpcMetricAggregate = {
  count: number;
  errorCount: number;
  samplesMs: number[];
  lastMs: number;
};

export type RpcMetricSnapshot = {
  name: string;
  count: number;
  errorCount: number;
  errorRate: number;
  avgMs: number;
  p95Ms: number;
  lastMs: number;
};

const MAX_SAMPLES_PER_RPC = 200;
const metricsByRpc = new Map<string, RpcMetricAggregate>();

function percentile95(values: number[]) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil(sorted.length * 0.95) - 1),
  );
  return sorted[index] ?? 0;
}

function recordRpcMetric(name: string, durationMs: number, hasError: boolean) {
  const current = metricsByRpc.get(name) ?? {
    count: 0,
    errorCount: 0,
    samplesMs: [],
    lastMs: 0,
  };

  current.count += 1;
  if (hasError) current.errorCount += 1;
  current.lastMs = durationMs;
  current.samplesMs.push(durationMs);
  if (current.samplesMs.length > MAX_SAMPLES_PER_RPC) {
    current.samplesMs.shift();
  }

  metricsByRpc.set(name, current);
}

export async function trackRpcCall<T>(
  name: string,
  operation: () => Promise<T>,
): Promise<T> {
  const start =
    typeof performance !== "undefined" ? performance.now() : Date.now();
  try {
    const result = await operation();
    const end =
      typeof performance !== "undefined" ? performance.now() : Date.now();
    recordRpcMetric(name, Math.max(0, end - start), false);
    return result;
  } catch (error) {
    const end =
      typeof performance !== "undefined" ? performance.now() : Date.now();
    recordRpcMetric(name, Math.max(0, end - start), true);
    throw error;
  }
}

export function getRpcMetricsSnapshot(): RpcMetricSnapshot[] {
  return Array.from(metricsByRpc.entries())
    .map(([name, aggregate]) => {
      const totalDuration = aggregate.samplesMs.reduce((sum, ms) => sum + ms, 0);
      const avgMs =
        aggregate.samplesMs.length > 0
          ? totalDuration / aggregate.samplesMs.length
          : 0;

      return {
        name,
        count: aggregate.count,
        errorCount: aggregate.errorCount,
        errorRate:
          aggregate.count > 0 ? aggregate.errorCount / aggregate.count : 0,
        avgMs,
        p95Ms: percentile95(aggregate.samplesMs),
        lastMs: aggregate.lastMs,
      };
    })
    .sort((a, b) => b.count - a.count);
}

export function printRpcMetricsSummary() {
  const snapshot = getRpcMetricsSnapshot();
  if (snapshot.length === 0) return;
  console.table(
    snapshot.map((item) => ({
      rpc: item.name,
      calls: item.count,
      errors: item.errorCount,
      errorRatePct: Number((item.errorRate * 100).toFixed(2)),
      avgMs: Number(item.avgMs.toFixed(2)),
      p95Ms: Number(item.p95Ms.toFixed(2)),
      lastMs: Number(item.lastMs.toFixed(2)),
    })),
  );
}

declare global {
  interface Window {
    __martposRpcMetrics?: {
      snapshot: () => RpcMetricSnapshot[];
      print: () => void;
    };
  }
}

export function exposeRpcMetricsToWindow() {
  if (typeof window === "undefined") return;
  window.__martposRpcMetrics = {
    snapshot: getRpcMetricsSnapshot,
    print: printRpcMetricsSummary,
  };
}

