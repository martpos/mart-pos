"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type SaleMethod = "cash" | "card";
type ReceiptType = "none" | "ticket" | "pdf";

interface SalePreferencesState {
  method: SaleMethod;
  receiptType: ReceiptType;
  issueElectronicInvoice: boolean;
  setMethod: (method: SaleMethod) => void;
  setReceiptType: (type: ReceiptType) => void;
  setIssueElectronicInvoice: (value: boolean) => void;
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
      receiptType: "none",
      issueElectronicInvoice: false,
      setMethod: (method) => set({ method }),
      setReceiptType: (type) => set({ receiptType: type }),
      setIssueElectronicInvoice: (value) => set({ issueElectronicInvoice: value }),
    }),
    {
      name: "pos-sale-preferences",
      storage: safeStorage,
    },
  ),
);
