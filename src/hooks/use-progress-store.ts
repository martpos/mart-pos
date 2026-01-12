"use client";

import { create } from "zustand";
import { createClient } from "@/lib/supabase/client";

interface ProgressState {
  productsCompleted: number;
  productsTotal: number;
  salesCompleted: number;
  salesTotal: number;
  closedCashRegisterCompleted: number;
  closedCashRegisterTotal: number;
  lastSaleDate: string;
  lastProductDate: string;
  lastCashClosedDate: string;
  loading: boolean;
  fetchProgress: () => Promise<void>;
}

export const useProgressStore = create<ProgressState>((set) => {
  const supabase = createClient();

  return {
    productsCompleted: 0,
    productsTotal: 5,
    salesCompleted: 0,
    salesTotal: 3,
    closedCashRegisterCompleted: 0,
    closedCashRegisterTotal: 1,
    lastSaleDate: "",
    lastProductDate: "",
    lastCashClosedDate: "",
    loading: true,
    fetchProgress: async () => {
      set({ loading: true });
      try {
        const { data, error } = await supabase.rpc("get_user_progress");
        if (error) throw error;
        if (!data) return;

        set({
          productsCompleted: data.products?.completed || 0,
          salesCompleted: data.sales?.completed || 0,
          closedCashRegisterCompleted: data.cash_register?.completed || 0,
          lastSaleDate: data.sales?.last_completed_at || "",
          lastProductDate: data.products?.last_created_at || "",
          lastCashClosedDate: data.cash_register?.last_closed_at || "",
          loading: false,
        });
      } catch (err: any) {
        console.error("Error fetching progress:", err.message || err);
        set({ loading: false });
      }
    },
  };
});
