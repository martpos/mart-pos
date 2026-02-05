"use client";

import { useQuery } from "@tanstack/react-query";
import { getSalesHistoryAction } from "@/pos/actions/get-sales-history";
import { create } from "zustand";

interface SalesFilters {
  status: string;
  employee_id: string | null;
  sale_id: string | null;
  setFilter: (key: "status" | "employee_id" | "sale_id", value: any) => void;
}

export const useSalesFilters = create<SalesFilters>((set) => ({
  status: "all",
  employee_id: null,
  sale_id: null,
  setFilter: (key, value) => set({ [key]: value }),
}));

interface UseSalesHistoryProps {
  storeId: string;
  status: string;
  page: number;
  limit: number;
  employee_id?: string | null;
  sale_id?: string | null;
}

export function useSalesHistory({
  storeId,
  status,
  page,
  limit,
  employee_id,
  sale_id,
}: UseSalesHistoryProps) {
  const offset = (page - 1) * limit;

  return useQuery({
    queryKey: ["sales-history", storeId, status, employee_id, sale_id, page],
    queryFn: async () => {
      if (!storeId) return [];

      const result = await getSalesHistoryAction({
        store_id: storeId,
        status,
        employee_id,
        sale_id,
        limit,
        offset,
        startDate: null,
        endDate: null,
      });

      if (result.error) throw new Error(result.error.message);
      return result.data || [];
    },
    enabled: !!storeId,
    staleTime: 1000 * 30,
    placeholderData: (previousData) => previousData,
  });
}
