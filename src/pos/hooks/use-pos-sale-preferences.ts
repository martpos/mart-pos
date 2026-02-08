"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type SaleMethod = "cash" | "card";
type ReceiptType = "ticket" | "pdf";

interface SalePreferencesState {
  method: SaleMethod;
  receiptType: ReceiptType;
  setMethod: (method: SaleMethod) => void;
  setReceiptType: (type: ReceiptType) => void;
}

const safeStorage = createJSONStorage(() =>
  typeof window !== "undefined"
    ? localStorage
    : {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      },
);

export const usePOSSalePreferences = create<SalePreferencesState>()(
  persist(
    (set) => ({
      method: "cash",
      receiptType: "ticket",
      setMethod: (method) => set({ method }),
      setReceiptType: (type) => set({ receiptType: type }),
    }),
    {
      name: "pos-sale-preferences",
      storage: safeStorage,
    },
  ),
);
