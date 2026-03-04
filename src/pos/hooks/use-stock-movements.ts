"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getStockMovementsAction,
  StockMovements,
} from "@/pos/actions/product/get-stock-movements";

interface UseStockMovementsProps {
  storeId: string;
  type: "all" | "in" | "out" | "adjust";
  productId?: string | null;
  page: number;
  limit: number;
}

import { create } from "zustand";

interface StockFilters {
  type: "all" | "in" | "out" | "adjust";
  search: string;
  setFilter: (key: "type" | "search", value: string) => void;
}

export const useStockFilters = create<StockFilters>((set) => ({
  type: "all",
  search: "",
  setFilter: (key, value) => set({ [key]: value }),
}));

export function useStockMovements({
  storeId,
  type,
  productId,
  page,
  limit,
}: UseStockMovementsProps) {
  const offset = (page - 1) * limit;

  return useQuery({
    queryKey: ["stock-movements", storeId, type, productId, page],
    queryFn: async () => {
      if (!storeId) return [] as StockMovements[];

      const result = await getStockMovementsAction({
        store_id: storeId,
        type,
        product_id: productId === "all" ? null : productId || null,
        limit,
        offset,
        min_qty: null,
        max_qty: null,
      });

      if (result.error) throw new Error(result.error.message);

      return result.data || [];
    },
    enabled: !!storeId,
    staleTime: 1000 * 60,
    placeholderData: (previousData) => previousData,
  });
}
