"use client";

import { useQuery } from "@tanstack/react-query";
import { getCashRegistersAction } from "@/pos/actions/cash_register/get-cash-registers";

export function useCashRegisters(storeId: string | undefined) {
  return useQuery({
    queryKey: ["cash-registers", storeId],
    queryFn: async () => {
      if (!storeId) return [];
      const { data, error } = await getCashRegistersAction(storeId);
      if (error) throw new Error(error.message);
      return data || [];
    },
    placeholderData: (prev) => prev,
    enabled: !!storeId,
    staleTime: 1000 * 60 * 60,
  });
}
