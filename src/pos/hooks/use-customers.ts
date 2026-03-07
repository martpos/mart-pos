"use client";

import { getCustomersAction } from "@/pos/actions/customers";
import { Customer } from "@/pos/types/customer";
import { useQuery } from "@tanstack/react-query";

export function useCustomers({
  storeId,
  actorEmployeeId,
  search,
  isActive,
  limit = 50,
  offset = 0,
  enabled = true,
}: {
  storeId: string | undefined;
  actorEmployeeId: string | undefined;
  search?: string;
  isActive?: boolean | null;
  limit?: number;
  offset?: number;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: [
      "store-customers",
      storeId,
      actorEmployeeId,
      search ?? "",
      isActive ?? "all",
      limit,
      offset,
    ],
    queryFn: async () => {
      if (!storeId || !actorEmployeeId) return [] as Customer[];
      const { data, error } = await getCustomersAction({
        storeId,
        actorEmployeeId,
        search: search?.trim() || null,
        isActive,
        limit,
        offset,
      });

      if (error) throw error;
      return data || [];
    },
    enabled: enabled && !!storeId && !!actorEmployeeId,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}
