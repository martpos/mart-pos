"use client";

import { useQuery } from "@tanstack/react-query";
import { getSalesHistoryAction } from "@/actions/sales";
import { create } from "zustand";
import { usePOSSession } from "@/hooks/pos/use-pos-session";

interface SalesFilters {
  status: string;
  search: string;
  employee_id: string | null;
  sale_id: string | null;
  setFilter: (
    key: "status" | "search" | "employee_id" | "sale_id",
    value: any,
  ) => void;
}

export const useSalesFilters = create<SalesFilters>((set) => ({
  status: "all",
  search: "",
  employee_id: null,
  sale_id: null,
  setFilter: (key, value) => set({ [key]: value }),
}));

interface UseSalesHistoryProps {
  storeId: string;
  status: string;
  search?: string;
  page: number;
  limit: number;
  employee_id?: string | null;
  sale_id?: string | null;
  enabled?: boolean;
}

export function useSalesHistory({
  storeId,
  status,
  search,
  page,
  limit,
  employee_id,
  sale_id,
  enabled = true,
}: UseSalesHistoryProps) {
  const { currentEmployee } = usePOSSession();
  const offset = (page - 1) * limit;
  const actorEmployeeId = currentEmployee?.id ?? null;
  const effectiveEmployeeFilter = employee_id ?? null;

  return useQuery({
    queryKey: [
      "sales-history",
      storeId,
      status,
      search ?? "",
      effectiveEmployeeFilter,
      actorEmployeeId,
      sale_id,
      page,
    ],
    queryFn: async () => {
      if (!storeId) return [];

      const result = await getSalesHistoryAction({
        store_id: storeId,
        status,
        search: search?.trim() || null,
        employee_id: effectiveEmployeeFilter,
        actor_employee_id: actorEmployeeId,
        sale_id,
        limit,
        offset,
        startDate: null,
        endDate: null,
      });

      if (result.error) throw new Error(result.error.message);
      return result.data || [];
    },
    enabled: enabled && !!storeId,
    staleTime: 1000 * 30,
    placeholderData: (previousData) => previousData,
  });
}
