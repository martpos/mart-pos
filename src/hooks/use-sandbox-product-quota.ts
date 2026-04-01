"use client";

import { useQuery } from "@tanstack/react-query";
import { getProductsAction } from "@/actions/product/get-products";
import { useBillingSubscriptionQuery } from "./use-billing-data";
import { useBillingUsageStore } from "./use-billing-usage-store";
import { trackRpcCall } from "@/lib/metrics/rpc-metrics";

const SANDBOX_ACTIVE_LIMIT = 500;
const SANDBOX_FALLBACK_LIMIT = 100;

export function getSandboxProductLimitByStatus(status: string | null | undefined) {
  if (status === "active") return SANDBOX_ACTIVE_LIMIT;
  if (typeof status === "string" && status.length > 0) {
    return SANDBOX_FALLBACK_LIMIT;
  }
  return null;
}

export function useSandboxProductQuota(
  employeeId: string | null | undefined,
  storeId: string | null | undefined,
) {
  const { data: subscriptionData } = useBillingSubscriptionQuery(employeeId);
  const subscriptionStatus = subscriptionData?.subscription?.status ?? null;
  const quotaQuery = useSandboxProductsCount(storeId);

  const usage = useBillingUsageStore((state) => state.usage);
  const usageCount = usage?.usage.products;
  const used =
    typeof usageCount === "number"
      ? usageCount
      : Number(quotaQuery.data ?? 0);

  const limit = getSandboxProductLimitByStatus(subscriptionStatus);

  return {
    limit,
    used,
    status: subscriptionStatus,
    isReady: limit !== null || quotaQuery.isSuccess,
  } as const;
}

export function useSandboxProductsCount(storeId: string | null | undefined) {
  return useQuery({
    queryKey: ["sandbox-products-count", storeId],
    queryFn: async () => {
      if (!storeId) return 0;
      const response = await trackRpcCall("get_store_products", () =>
        getProductsAction(
          storeId,
          "sandbox",
          "",
          null,
          null,
          1,
          0,
        ),
      );
      return Number(response.data?.[0]?.total_count ?? 0);
    },
    enabled: Boolean(storeId),
    staleTime: 30_000,
  });
}
