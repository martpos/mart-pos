"use client";

import {
  getBillingTiersAction,
  getMySubscriptionAction,
  getPlanUsageByEmployeeAction,
} from "@/server-actions/billing-rpc";
import { useQuery } from "@tanstack/react-query";
import { useBillingPlansStore } from "./use-billing-plans-store";
import { useBillingUsageStore } from "./use-billing-usage-store";

export const billingQueryKeys = {
  subscription: (employeeId: string | null | undefined) =>
    ["billing", "subscription", employeeId] as const,
  usage: (employeeId: string | null | undefined) =>
    ["billing", "usage", employeeId] as const,
  plans: (countryCode: string) => ["billing", "plans", countryCode] as const,
};

export function useBillingSubscriptionQuery(employeeId: string | null | undefined) {
  return useQuery({
    queryKey: billingQueryKeys.subscription(employeeId),
    enabled: !!employeeId,
    queryFn: async () => {
      const { data, error } = await getMySubscriptionAction(employeeId!);
      if (error) throw new Error(error);
      return data;
    },
    staleTime: 1000 * 60,
  });
}

export function useBillingUsageQuery(
  employeeId: string | null | undefined,
  options?: {
    enabled?: boolean;
    refetchOnMount?: boolean | "always";
  },
) {
  const cachedUsage = useBillingUsageStore((state) => state.usage);
  const setUsage = useBillingUsageStore((state) => state.setUsage);

  return useQuery({
    queryKey: billingQueryKeys.usage(employeeId),
    enabled: options?.enabled ?? !!employeeId,
    queryFn: async () => {
      const { data, error } = await getPlanUsageByEmployeeAction(employeeId!);
      if (error) throw new Error(error);
      setUsage(data);
      return data;
    },
    placeholderData: cachedUsage,
    staleTime: Infinity,
    refetchOnMount: options?.refetchOnMount ?? "always",
  });
}

export function useBillingTiersQuery(countryCode: string) {
  const normalizedCountry = (countryCode || "US").toUpperCase();
  const cachedCountry = useBillingPlansStore((state) => state.countryCode);
  const cachedTiers = useBillingPlansStore((state) => state.tiers);
  const setPlans = useBillingPlansStore((state) => state.setPlans);

  return useQuery({
    queryKey: billingQueryKeys.plans(normalizedCountry),
    queryFn: async () => {
      const { data, error } = await getBillingTiersAction(normalizedCountry);
      if (error) throw new Error(error);
      setPlans(normalizedCountry, data);
      return data;
    },
    placeholderData:
      cachedCountry === normalizedCountry && cachedTiers.length > 0
        ? cachedTiers
        : undefined,
    staleTime: 0,
    refetchOnMount: "always",
  });
}
