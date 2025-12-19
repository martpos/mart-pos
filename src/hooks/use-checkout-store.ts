"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type CheckoutState = {
  storeId: string | null;
  cashRegisterId: string | null;
  setStoreId: (id: string) => void;
  setRegisterId: (id: string) => void;
  clearRegisterId: () => void;
  reset: () => void;
};

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set, get) => ({
      storeId: null,
      cashRegisterId: null,

      // 👉 Si cambia la tienda, limpiamos la caja
      setStoreId: (id) => {
        const currentStoreId = get().storeId;

        if (currentStoreId !== id) {
          set({
            storeId: id,
            cashRegisterId: null,
          });
        }
      },

      setRegisterId: (id) =>
        set({
          cashRegisterId: id,
        }),

      clearRegisterId: () =>
        set({
          cashRegisterId: null,
        }),

      reset: () =>
        set({
          storeId: null,
          cashRegisterId: null,
        }),
    }),
    {
      name: "martpos-checkout", // localStorage key
    }
  )
);
