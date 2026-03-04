"use client";

import { useQuery } from "@tanstack/react-query";
import { getStoreByIdAction } from "@/pos/actions/store/get-store-by-id";

export function useStoreById(storeId: string | undefined) {
  return useQuery({
    queryKey: ["store-by-id", storeId],
    queryFn: async () => {
      if (!storeId) return null;
      const { data, error } = await getStoreByIdAction(storeId);
      if (error) throw new Error(error.message);
      if (Array.isArray(data)) return data[0] ?? null;
      return data;
    },
    placeholderData: (prev) => prev,
    enabled: !!storeId,
    staleTime: 1000 * 60 * 10,
  });
}
