// @/pos/hooks/use-pos-search-store.ts
import { create } from "zustand";

interface POSSearchState {
  searchQuery: string;
  searchResults: any[];
  isSearching: boolean;
  searchMode: "search" | "scan";
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: any[]) => void;
  setIsSearching: (loading: boolean) => void;
  setSearchMode: (mode: "search" | "scan") => void;
  updateSearchProduct: (productId: string, patch: Record<string, any>) => void;
}

export const usePOSSearchStore = create<POSSearchState>((set) => ({
  searchQuery: "",
  searchResults: [],
  isSearching: false,
  searchMode: "search",
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => {
    const unique = Array.from(new Map(results.map((p) => [p.id, p])).values());
    unique.sort((a, b) => {
      const nameA = (a.name ?? "").toLowerCase();
      const nameB = (b.name ?? "").toLowerCase();
      if (nameA < nameB) return -1;
      if (nameA > nameB) return 1;
      return String(a.id).localeCompare(String(b.id));
    });
    set({ searchResults: unique });
  },
  setIsSearching: (loading) => set({ isSearching: loading }),
  setSearchMode: (mode) => set({ searchMode: mode }),
  updateSearchProduct: (productId, patch) =>
    set((state) => ({
      searchResults: state.searchResults.map((p) =>
        p.id === productId ? { ...p, ...patch } : p,
      ),
    })),
}));
