"use client";

import { useQuery } from "@tanstack/react-query";
import { getStoreEmployeesAction } from "@/pos/actions/get-store-employees";

export function useEmployees(storeId: string | undefined) {
  return useQuery({
    queryKey: ["store-employees", storeId],
    queryFn: async () => {
      if (!storeId) return [];
      const { data, error } = await getStoreEmployeesAction(storeId);
      if (error) throw new Error(error.message);
      return data || [];
    },
    placeholderData: (prev) => prev,
    enabled: !!storeId,
    staleTime: 1000 * 60 * 60,
  });
}
