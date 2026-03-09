"use client";

import { create } from "zustand";

export type ElectronicInvoiceStatusFilter =
  | "all"
  | "draft"
  | "submitted"
  | "validated"
  | "failed";

interface ElectronicInvoicingFiltersState {
  status: ElectronicInvoiceStatusFilter;
  search: string;
  setStatus: (status: ElectronicInvoiceStatusFilter) => void;
  setSearch: (search: string) => void;
}

export const useElectronicInvoicingFilters =
  create<ElectronicInvoicingFiltersState>((set) => ({
    status: "all",
    search: "",
    setStatus: (status) => set({ status }),
    setSearch: (search) => set({ search }),
  }));

