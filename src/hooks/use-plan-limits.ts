"use client";

import { PlanUsageRpcResult } from "@/lib/billing/types";
import { useBillingUsageStore } from "./use-billing-usage-store";

export type PlanLimitedResource = keyof PlanUsageRpcResult["usage"];

export interface PlanLimitState {
  used: number;
  limit: number | null;
  hasLimit: boolean;
  remaining: number | null;
  reached: boolean;
  overage: boolean;
  isReady: boolean;
}

export function usePlanLimit(resource: PlanLimitedResource): PlanLimitState {
  const usageData = useBillingUsageStore((state) => state.usage);
  if (!usageData) {
    return {
      used: 0,
      limit: null,
      hasLimit: false,
      remaining: null,
      reached: false,
      overage: false,
      isReady: false,
    };
  }

  const usedRaw = usageData.usage[resource];
  const used = typeof usedRaw === "number" ? usedRaw : 0;
  const fallbackLimitKeyMap: Partial<Record<PlanLimitedResource, string>> = {
    registers: "max_cash_registers",
    stores: "max_stores",
    products: "max_products",
    customers: "max_customers",
    employees: "max_employees",
    categories: "max_categories",
    sales_per_month: "max_sales_per_month",
  };
  const limitRaw =
    usageData.limits[resource] ??
    usageData.limits[fallbackLimitKeyMap[resource] ?? resource];
  const limit = typeof limitRaw === "number" ? limitRaw : null;
  const hasLimit = limit !== null;
  const remaining = hasLimit ? Math.max(0, limit - used) : null;
  const reached = hasLimit ? used >= limit : false;
  const overage = Boolean(usageData.overages[resource]);

  return {
    used,
    limit,
    hasLimit,
    remaining,
    reached,
    overage,
    isReady: true,
  };
}
