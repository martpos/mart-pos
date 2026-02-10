// @/pos/hooks/use-pos-search-store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface POSSearchState {
  searchQuery: string;
  searchResults: any[];
  isSearching: boolean;
  isRemotePending: boolean;
  searchMode: "search" | "scan";
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: any[]) => void;
  setIsSearching: (loading: boolean) => void;
  setIsRemotePending: (pending: boolean) => void;
  setSearchMode: (mode: "search" | "scan") => void;
  updateSearchProduct: (productId: string, patch: Record<string, any>) => void;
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

export const usePOSSearchStore = create<POSSearchState>()(
  persist(
    (set) => ({
      searchQuery: "",
      searchResults: [],
      isSearching: false,
      isRemotePending: false,
      searchMode: "search",
      setSearchQuery: (query) => set({ searchQuery: query }),
      setSearchResults: (results) => {
        const unique = Array.from(
          new Map(results.map((p) => [p.id, p])).values(),
        );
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
      setIsRemotePending: (pending) => set({ isRemotePending: pending }),
      setSearchMode: (mode) => set({ searchMode: mode }),
      updateSearchProduct: (productId, patch) =>
        set((state) => ({
          searchResults: state.searchResults.map((p) =>
            p.id === productId ? { ...p, ...patch } : p,
          ),
        })),
    }),
    {
      name: "pos-search-store",
      storage: safeStorage,
      partialize: (state) => ({
        searchMode: state.searchMode,
      }),
    },
  ),
);
