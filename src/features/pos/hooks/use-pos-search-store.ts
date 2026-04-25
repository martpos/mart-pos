// @/hooks/pos/use-pos-search-store.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useStore } from "@features/stores";
import { useStoreEnvironment } from "@features/stores";
import type { SellableProduct } from "@features/inventory";

type SearchMode = "search" | "scan";

interface POSSearchScopeState {
  searchQuery: string;
  searchResults: SellableProduct[];
  isSearching: boolean;
  isRemotePending: boolean;
  searchMode: SearchMode;
}

interface POSSearchState {
  searchQuery: string;
  searchResults: SellableProduct[];
  isSearching: boolean;
  isRemotePending: boolean;
  searchMode: SearchMode;
  activeScopeKey: string | null;
  scopes: Record<string, POSSearchScopeState>;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: SellableProduct[]) => void;
  setIsSearching: (loading: boolean) => void;
  setIsRemotePending: (pending: boolean) => void;
  setSearchMode: (mode: SearchMode) => void;
  updateSearchProduct: (
    productId: string,
    patch: Partial<SellableProduct>,
  ) => void;
  syncScope: (storeId?: string | null) => void;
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

function createEmptyScope(): POSSearchScopeState {
  return {
    searchQuery: "",
    searchResults: [],
    isSearching: false,
    isRemotePending: false,
    searchMode: "search",
  };
}

function getSearchScopeKey(storeId?: string | null) {
  const normalizedStoreId = storeId ?? "global";
  const environment = useStoreEnvironment.getState().getEnvironment(storeId);
  return `${normalizedStoreId}:${environment}`;
}

function readScopeState(
  state: POSSearchState,
  scopeKey: string,
): POSSearchScopeState {
  return state.scopes[scopeKey] ?? createEmptyScope();
}

function applyScopeState(
  state: POSSearchState,
  scopeKey: string,
  scopeState: POSSearchScopeState,
) {
  return {
    activeScopeKey: scopeKey,
    scopes: {
      ...state.scopes,
      [scopeKey]: scopeState,
    },
    searchQuery: scopeState.searchQuery,
    searchResults: scopeState.searchResults,
    isSearching: scopeState.isSearching,
    isRemotePending: scopeState.isRemotePending,
    searchMode: scopeState.searchMode,
  };
}

export const usePOSSearchStore = create<POSSearchState>()(
  persist(
    (set) => ({
      searchQuery: "",
      searchResults: [],
      isSearching: false,
      isRemotePending: false,
      searchMode: "search",
      activeScopeKey: null,
      scopes: {},
      syncScope: (storeId) =>
        set((state) => {
          const scopeKey = getSearchScopeKey(
            storeId ?? useStore.getState().activeStore?.id ?? null,
          );

          return applyScopeState(state, scopeKey, readScopeState(state, scopeKey));
        }),
      setSearchQuery: (query) =>
        set((state) => {
          const scopeKey = getSearchScopeKey(
            useStore.getState().activeStore?.id ?? null,
          );
          const scopeState = readScopeState(state, scopeKey);

          return applyScopeState(state, scopeKey, {
            ...scopeState,
            searchQuery: query,
          });
        }),
      setSearchResults: (results) => {
        const unique = Array.from(
          new Map(
            results.map((p) => [p.sellable_key ?? p.sellable_id ?? p.id, p]),
          ).values(),
        );
        unique.sort((a, b) => {
          const nameA = (a.name ?? "").toLowerCase();
          const nameB = (b.name ?? "").toLowerCase();
          if (nameA < nameB) return -1;
          if (nameA > nameB) return 1;
          return String(a.id).localeCompare(String(b.id));
        });
        set((state) => {
          const scopeKey = getSearchScopeKey(
            useStore.getState().activeStore?.id ?? null,
          );
          const scopeState = readScopeState(state, scopeKey);

          return applyScopeState(state, scopeKey, {
            ...scopeState,
            searchResults: unique,
          });
        });
      },
      setIsSearching: (loading) =>
        set((state) => {
          const scopeKey = getSearchScopeKey(
            useStore.getState().activeStore?.id ?? null,
          );
          const scopeState = readScopeState(state, scopeKey);

          return applyScopeState(state, scopeKey, {
            ...scopeState,
            isSearching: loading,
          });
        }),
      setIsRemotePending: (pending) =>
        set((state) => {
          const scopeKey = getSearchScopeKey(
            useStore.getState().activeStore?.id ?? null,
          );
          const scopeState = readScopeState(state, scopeKey);

          return applyScopeState(state, scopeKey, {
            ...scopeState,
            isRemotePending: pending,
          });
        }),
      setSearchMode: (mode) =>
        set((state) => {
          const scopeKey = getSearchScopeKey(
            useStore.getState().activeStore?.id ?? null,
          );
          const scopeState = readScopeState(state, scopeKey);

          return applyScopeState(state, scopeKey, {
            ...scopeState,
            searchMode: mode,
          });
        }),
      updateSearchProduct: (productId, patch) =>
        set((state) => {
          const scopeKey = getSearchScopeKey(
            useStore.getState().activeStore?.id ?? null,
          );
          const scopeState = readScopeState(state, scopeKey);

          return applyScopeState(state, scopeKey, {
            ...scopeState,
            searchResults: scopeState.searchResults.map((p) =>
              p.id === productId || p.sellable_id === productId
                ? { ...p, ...patch }
                : p,
            ),
          });
        }),
    }),
    {
      name: "pos-search-store",
      storage: safeStorage,
      partialize: (state) => ({
        scopes: state.scopes,
      }),
    },
  ),
);
