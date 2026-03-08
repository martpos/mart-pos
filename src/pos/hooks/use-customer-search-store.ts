"use client";

import { create } from "zustand";

interface CustomerSearchState {
  search: string;
  setSearch: (value: string) => void;
  clearSearch: () => void;
}

export const useCustomerSearchStore = create<CustomerSearchState>((set) => ({
  search: "",
  setSearch: (value) => set({ search: value }),
  clearSearch: () => set({ search: "" }),
}));
