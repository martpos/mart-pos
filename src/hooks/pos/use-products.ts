"use client";

import { del, get, set as idbSet } from "idb-keyval";
import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { getProductsAction } from "@/actions/product/get-products";
import { useStore } from "./use-stores";
import { isIgnorableNavigationError } from "@/lib/errors/is-ignorable-navigation-error";
import { normalizePublicStorageUrl } from "@/lib/supabase/normalize-public-storage-url";
import { useStoreEnvironment } from "./use-store-environment";

export interface Product {
  id: string;
  store_id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  image_url: string;
  price: number;
  secondary_price: number | null;
  tertiary_price: number | null;
  cost_price: number | null;
  tax: number;
  status: string;
  category_id: string | null;
  category_name: string | null;
  on_hand: number;
  has_expiration: boolean;
  created_at: string;
  updated_at: string;
  total_count: number;
  pendingPayload?: any;
}

type ProductsScopeState = {
  paginatedProducts: Product[];
  allProducts: Product[];
  paginationCache: Record<string, { data: Product[]; total: number }>;
  totalCount: number;
  lastFetched: number | null;
  syncErrors: Record<string, string | null>;
};

const DEFAULT_LIMIT = 20;

const normalizeProduct = (product: any): Product => ({
  ...product,
  image_url: normalizePublicStorageUrl(product?.image_url ?? ""),
  sku:
    product?.sku !== null && product?.sku !== undefined
      ? String(product.sku)
      : null,
  barcode:
    product?.barcode !== null && product?.barcode !== undefined
      ? String(product.barcode)
      : null,
  on_hand: typeof product?.on_hand === "number" ? product.on_hand : 0,
});

function createEmptyScope(): ProductsScopeState {
  return {
    paginatedProducts: [],
    allProducts: [],
    paginationCache: {},
    totalCount: 0,
    lastFetched: null,
    syncErrors: {},
  };
}

function getProductsScopeKey(storeId?: string | null) {
  const normalizedStoreId = storeId ?? "global";
  const environment = useStoreEnvironment.getState().getEnvironment(storeId);
  return `${normalizedStoreId}:${environment}`;
}

function getPaginationKey(
  storeId: string,
  environment: "sandbox" | "production",
  status: string,
  search: string,
  page: number,
) {
  return `${storeId}-${environment}-${status}-${search}-${page}`;
}

interface ProductsState {
  paginatedProducts: Product[];
  allProducts: Product[];
  paginationCache: Record<string, { data: Product[]; total: number }>;
  isLoading: boolean;
  syncErrors: Record<string, string | null>;
  lastFetched: number | null;
  _hasHydrated: boolean;
  totalCount: number;
  search: string;
  status: string;
  limit: number;
  offset: number;
  activeScopeKey: string | null;
  scopes: Record<string, ProductsScopeState>;

  setHasHydrated: (state: boolean) => void;
  syncScope: (storeId?: string | null) => void;
  setSearch: (search: string) => void;
  setStatus: (status: string) => void;
  setPage: (page: number) => void;
  fetchProducts: (forceRefresh?: boolean) => Promise<void>;
  searchProducts: () => Promise<void>;
  clearCache: () => Promise<void>;
  addProduct: (product: Product) => void;
  upsertProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
  setSyncError: (tempId: string, error: string | null) => void;
  updateProductAfterSync: (tempId: string, realProduct: Product) => void;
}

function readScopeState(
  state: ProductsState,
  scopeKey: string,
): ProductsScopeState {
  return state.scopes[scopeKey] ?? createEmptyScope();
}

function applyScopeState(
  state: ProductsState,
  scopeKey: string,
  scopeState: ProductsScopeState,
) {
  return {
    activeScopeKey: scopeKey,
    scopes: {
      ...state.scopes,
      [scopeKey]: scopeState,
    },
    paginatedProducts: scopeState.paginatedProducts,
    allProducts: scopeState.allProducts,
    paginationCache: scopeState.paginationCache,
    syncErrors: scopeState.syncErrors,
    lastFetched: scopeState.lastFetched,
    totalCount: scopeState.totalCount,
  };
}

export const useProductsStore = create<ProductsState>()(
  persist(
    (set, get) => ({
      paginatedProducts: [],
      allProducts: [],
      paginationCache: {},
      isLoading: false,
      syncErrors: {},
      lastFetched: null,
      _hasHydrated: false,
      totalCount: 0,
      search: "",
      status: "all",
      limit: DEFAULT_LIMIT,
      offset: 0,
      activeScopeKey: null,
      scopes: {},

      setHasHydrated: (state) => set({ _hasHydrated: state }),
      syncScope: (storeId) =>
        set((state) => {
          const scopeKey = getProductsScopeKey(
            storeId ?? useStore.getState().activeStore?.id ?? null,
          );

          return applyScopeState(state, scopeKey, readScopeState(state, scopeKey));
        }),

      setSearch: (search) => {
        set({ search, offset: 0 });
        get().searchProducts();
      },

      setStatus: (status) => {
        set({ status, offset: 0 });
        get().searchProducts();
      },

      setPage: (page) => {
        set({ offset: (page - 1) * get().limit });
        get().searchProducts();
      },

      setSyncError: (tempId, error) =>
        set((state) => {
          const scopeKey = getProductsScopeKey(
            useStore.getState().activeStore?.id ?? null,
          );
          const scopeState = readScopeState(state, scopeKey);
          const nextScopeState = {
            ...scopeState,
            syncErrors: { ...scopeState.syncErrors, [tempId]: error },
          };

          return applyScopeState(state, scopeKey, nextScopeState);
        }),

      addProduct: (product) => {
        const normalized = normalizeProduct(product);
        set((state) => {
          const scopeKey = getProductsScopeKey(normalized.store_id);
          const scopeState = readScopeState(state, scopeKey);
          const nextScopeState = {
            ...scopeState,
            allProducts: [normalized, ...scopeState.allProducts].slice(0, 2000),
            paginatedProducts: [normalized, ...scopeState.paginatedProducts],
          };

          return applyScopeState(state, scopeKey, nextScopeState);
        });
      },

      upsertProduct: (product) => {
        const normalized = normalizeProduct(product);
        set((state) => {
          const scopeKey = getProductsScopeKey(normalized.store_id);
          const scopeState = readScopeState(state, scopeKey);
          const existsInAll = scopeState.allProducts.some(
            (p) => p.id === normalized.id,
          );
          const existsInPage = scopeState.paginatedProducts.some(
            (p) => p.id === normalized.id,
          );

          const nextScopeState = {
            ...scopeState,
            allProducts: existsInAll
              ? scopeState.allProducts.map((p) =>
                  p.id === normalized.id ? { ...p, ...normalized } : p,
                )
              : [normalized, ...scopeState.allProducts].slice(0, 2000),
            paginatedProducts: existsInPage
              ? scopeState.paginatedProducts.map((p) =>
                  p.id === normalized.id ? { ...p, ...normalized } : p,
                )
              : scopeState.paginatedProducts,
          };

          return applyScopeState(state, scopeKey, nextScopeState);
        });
      },

      removeProduct: (id) => {
        set((state) => {
          const scopeKey = getProductsScopeKey(
            useStore.getState().activeStore?.id ?? null,
          );
          const scopeState = readScopeState(state, scopeKey);
          const { [id]: _removed, ...remainingErrors } = scopeState.syncErrors;
          const nextScopeState = {
            ...scopeState,
            allProducts: scopeState.allProducts.filter((p) => p.id !== id),
            paginatedProducts: scopeState.paginatedProducts.filter(
              (p) => p.id !== id,
            ),
            syncErrors: remainingErrors,
          };

          return applyScopeState(state, scopeKey, nextScopeState);
        });
      },

      updateProductAfterSync: (tempId, realProduct) => {
        const normalized = normalizeProduct(realProduct);
        set((state) => {
          const scopeKey = getProductsScopeKey(normalized.store_id);
          const scopeState = readScopeState(state, scopeKey);
          const { [tempId]: _removed, ...remainingErrors } =
            scopeState.syncErrors;
          const updateFn = (p: Product) => (p.id === tempId ? normalized : p);
          const nextScopeState = {
            ...scopeState,
            allProducts: scopeState.allProducts.map(updateFn),
            paginatedProducts: scopeState.paginatedProducts.map(updateFn),
            syncErrors: remainingErrors,
            paginationCache: {},
          };

          return applyScopeState(state, scopeKey, nextScopeState);
        });
      },

      searchProducts: async () => {
        await get().fetchProducts();
      },

      fetchProducts: async (forceRefresh = false) => {
        const activeStoreId = useStore.getState().activeStore?.id;
        if (!activeStoreId) return;

        const { search, status, limit, offset } = get();
        const environment = useStoreEnvironment.getState().getEnvironment(
          activeStoreId,
        );
        const scopeKey = `${activeStoreId}:${environment}`;
        const page = Math.floor(offset / limit) + 1;
        const paginationKey = getPaginationKey(
          activeStoreId,
          environment,
          status,
          search,
          page,
        );

        const currentState = get();
        const currentScopeState = readScopeState(currentState, scopeKey);

        if (currentState.activeScopeKey !== scopeKey) {
          set((state) => applyScopeState(state, scopeKey, currentScopeState));
        }

        const cached = currentScopeState.paginationCache[paginationKey];
        if (cached && !forceRefresh) {
          set((state) =>
            applyScopeState(state, scopeKey, {
              ...readScopeState(state, scopeKey),
              paginatedProducts: cached.data,
              totalCount: cached.total,
            }),
          );
          set({ isLoading: false });
          return;
        }

        set({ isLoading: true });

        try {
          const response = await getProductsAction(
            activeStoreId,
            environment,
            search,
            status === "all" ? null : status,
            limit,
            offset,
          );

          if (response.error) throw response.error;

          const fetchedProducts: Product[] = (response.data || []).map(
            (p: any) => normalizeProduct(p),
          );
          const total = fetchedProducts[0]?.total_count || 0;

          set((state) => {
            const scopeState = readScopeState(state, scopeKey);
            const tempProducts = scopeState.allProducts.filter((p) =>
              p.id.startsWith("temp-"),
            );
            const fetchedIds = new Set(fetchedProducts.map((p) => p.id));
            const otherProducts = scopeState.allProducts.filter(
              (p) => !fetchedIds.has(p.id) && !p.id.startsWith("temp-"),
            );
            const updatedAllProducts = [
              ...tempProducts,
              ...otherProducts,
              ...fetchedProducts,
            ]
              .sort(
                (a, b) =>
                  new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime(),
              )
              .slice(0, 2000);

            const nextScopeState = {
              ...scopeState,
              paginatedProducts: fetchedProducts,
              totalCount: total,
              lastFetched: Date.now(),
              paginationCache: {
                ...scopeState.paginationCache,
                [paginationKey]: { data: fetchedProducts, total },
              },
              allProducts: updatedAllProducts,
            };

            return {
              ...applyScopeState(state, scopeKey, nextScopeState),
              isLoading: false,
            };
          });
        } catch (error) {
          if (!isIgnorableNavigationError(error)) {
            console.error("Fetch Products Error:", error);
          }
          set({ isLoading: false });
        }
      },

      clearCache: async () => {
        set({
          allProducts: [],
          paginatedProducts: [],
          totalCount: 0,
          paginationCache: {},
          syncErrors: {},
          lastFetched: null,
          activeScopeKey: null,
          scopes: {},
        });
        await del("products-database");
      },
    }),
    {
      name: "products-database",
      storage: {
        getItem: async (name) =>
          (await get<StorageValue<ProductsState>>(name)) || null,
        setItem: async (name, value) => await idbSet(name, value),
        removeItem: async (name) => await del(name),
      },
      partialize: (state: ProductsState) => ({
        scopes: state.scopes,
        activeScopeKey: state.activeScopeKey,
        search: state.search,
        status: state.status,
        limit: state.limit,
        offset: state.offset,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
