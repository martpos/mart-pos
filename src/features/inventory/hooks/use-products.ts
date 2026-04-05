"use client";

import { del, get, set as idbSet } from "idb-keyval";
import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { getProductsAction } from "@features/inventory";
import { useStore } from "@features/stores";
import { isIgnorableNavigationError } from "@/lib/errors/is-ignorable-navigation-error";
import { normalizePublicStorageUrl } from "@/lib/supabase/normalize-public-storage-url";
import { useStoreEnvironment } from "@features/stores";
import type { ProductTaxType } from "@/lib/product-tax/product-tax";
import { trackRpcCall } from "@/lib/metrics/rpc-metrics";

export interface Product {
  id: string;
  store_id: string;
  environment: "sandbox" | "production";
  name: string;
  sku: string | null;
  barcode: string | null;
  image_url: string;
  price: number;
  secondary_price: number | null;
  tertiary_price: number | null;
  cost_price: number | null;
  tax: number;
  tax_code?: string | null;
  tax_type?: ProductTaxType | null;
  tax_rate?: number | null;
  status: string;
  category_id: string | null;
  category_name: string | null;
  on_hand: number;
  has_expiration: boolean;
  is_deleted: boolean;
  is_visible_public: boolean | null;
  created_at: string;
  updated_at: string;
  total_count: number;
  pendingPayload?: any;
}

type ProductsScopeState = {
  paginatedProducts: Product[];
  allProducts: Product[];
  paginationCache: Record<string, { data: Product[]; total: number; nextCursor: { created_at: string; id: string } | null }>;
  totalCount: number;
  lastFetched: number | null;
  syncErrors: Record<string, string | null>;
};

const DEFAULT_LIMIT = 20;

function toNumericTaxRate(value: unknown) {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

const normalizeProduct = (product: any): Product => ({
  ...product,
  environment:
    product?.environment === "production" || product?.environment === "sandbox"
      ? product.environment
      : useStoreEnvironment.getState().getEnvironment(product?.store_id ?? null),
  image_url: normalizePublicStorageUrl(product?.image_url ?? ""),
  sku:
    product?.sku !== null && product?.sku !== undefined
      ? String(product.sku)
      : null,
  barcode:
    product?.barcode !== null && product?.barcode !== undefined
      ? String(product.barcode)
      : null,
  tax: toNumericTaxRate(product?.tax_rate ?? product?.tax ?? 0),
  tax_code:
    product?.tax_code !== null && product?.tax_code !== undefined
      ? String(product.tax_code)
      : null,
  tax_type:
    product?.tax_type === "vat" ||
    product?.tax_type === "exempt" ||
    product?.tax_type === "excluded"
      ? product.tax_type
      : null,
  tax_rate: toNumericTaxRate(product?.tax_rate ?? product?.tax ?? 0),
  on_hand: typeof product?.on_hand === "number" ? product.on_hand : 0,
  is_deleted: Boolean(product?.is_deleted),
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

function getProductsScopeKey(
  storeId?: string | null,
  environment?: "sandbox" | "production",
) {
  const normalizedStoreId = storeId ?? "global";
  const resolvedEnvironment =
    environment ?? useStoreEnvironment.getState().getEnvironment(storeId);
  return `${normalizedStoreId}:${resolvedEnvironment}`;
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
  paginationCache: Record<string, { data: Product[]; total: number; nextCursor: { created_at: string; id: string } | null }>;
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
  setProductDeletedState: (id: string, isDeleted: boolean) => void;
  setProductPublicVisibilityState: (id: string, isVisible: boolean) => void;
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

function updateScopeWithoutSwitch(
  state: ProductsState,
  scopeKey: string,
  scopeState: ProductsScopeState,
) {
  const nextState = {
    ...state,
    scopes: {
      ...state.scopes,
      [scopeKey]: scopeState,
    },
  };

  if (state.activeScopeKey !== scopeKey) {
    return nextState;
  }

  return {
    ...nextState,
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

          return updateScopeWithoutSwitch(state, scopeKey, nextScopeState);
        }),

      addProduct: (product) => {
        const normalized = normalizeProduct(product);
        set((state) => {
          const scopeKey = getProductsScopeKey(
            normalized.store_id,
            normalized.environment,
          );
          const scopeState = readScopeState(state, scopeKey);
          const nextScopeState = {
            ...scopeState,
            allProducts: [normalized, ...scopeState.allProducts].slice(0, 2000),
            paginatedProducts: [normalized, ...scopeState.paginatedProducts],
            totalCount: scopeState.totalCount + (normalized.is_deleted ? 0 : 1),
          };

          return updateScopeWithoutSwitch(state, scopeKey, nextScopeState);
        });
      },

      upsertProduct: (product) => {
        const normalized = normalizeProduct(product);
        set((state) => {
          const scopeKey = getProductsScopeKey(
            normalized.store_id,
            normalized.environment,
          );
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
              : normalized.is_deleted
                ? scopeState.paginatedProducts
                : scopeState.paginatedProducts,
          };

          return updateScopeWithoutSwitch(state, scopeKey, nextScopeState);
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

          return updateScopeWithoutSwitch(state, scopeKey, nextScopeState);
        });
      },

      setProductDeletedState: (id, isDeleted) => {
        set((state) => {
          const nextScopes = Object.fromEntries(
            Object.entries(state.scopes).map(([scopeKey, scopeState]) => {
              const existing = scopeState.allProducts.find((product) => product.id === id);
              if (!existing) {
                return [scopeKey, scopeState];
              }

              const nextAllProducts = scopeState.allProducts.map((product) =>
                product.id === id
                  ? {
                      ...product,
                      is_deleted: isDeleted,
                      updated_at: new Date().toISOString(),
                    }
                  : product,
              );
              const nextPaginatedProducts = isDeleted
                ? scopeState.paginatedProducts.filter((product) => product.id !== id)
                : scopeState.paginatedProducts;
              const nextPaginationCache = Object.fromEntries(
                Object.entries(scopeState.paginationCache).map(([key, cache]) => [
                  key,
                  {
                    ...cache,
                    data: isDeleted
                      ? cache.data.filter((product) => product.id !== id)
                      : cache.data,
                  },
                ]),
              );

              return [
                scopeKey,
                {
                  ...scopeState,
                  allProducts: nextAllProducts,
                  paginatedProducts: nextPaginatedProducts,
                  paginationCache: nextPaginationCache,
                  totalCount: Math.max(
                    0,
                    scopeState.totalCount +
                      (isDeleted && !existing.is_deleted
                        ? -1
                        : !isDeleted && existing.is_deleted
                          ? 1
                          : 0),
                  ),
                },
              ];
            }),
          ) as ProductsState["scopes"];

          const activeScopeKey =
            state.activeScopeKey &&
            nextScopes[state.activeScopeKey]
              ? state.activeScopeKey
              : state.activeScopeKey;

          const activeScopeState = activeScopeKey
            ? nextScopes[activeScopeKey] ?? createEmptyScope()
            : createEmptyScope();

          return {
            ...state,
            scopes: nextScopes,
            paginatedProducts: activeScopeState.paginatedProducts,
            allProducts: activeScopeState.allProducts,
            paginationCache: activeScopeState.paginationCache,
            syncErrors: activeScopeState.syncErrors,
            lastFetched: activeScopeState.lastFetched,
            totalCount: activeScopeState.totalCount,
          };
        });
      },

      setProductPublicVisibilityState: (id, isVisible) => {
        set((state) => {
          const nextScopes = Object.fromEntries(
            Object.entries(state.scopes).map(([scopeKey, scopeState]) => {
              const existing = scopeState.allProducts.find((p) => p.id === id);
              if (!existing) return [scopeKey, scopeState];
              return [
                scopeKey,
                {
                  ...scopeState,
                  allProducts: scopeState.allProducts.map((p) =>
                    p.id === id
                      ? { ...p, is_visible_public: isVisible, updated_at: new Date().toISOString() }
                      : p,
                  ),
                  paginatedProducts: scopeState.paginatedProducts.map((p) =>
                    p.id === id
                      ? { ...p, is_visible_public: isVisible, updated_at: new Date().toISOString() }
                      : p,
                  ),
                },
              ];
            }),
          ) as ProductsState["scopes"];

          const activeScopeState = state.activeScopeKey
            ? nextScopes[state.activeScopeKey] ?? createEmptyScope()
            : createEmptyScope();

          return {
            ...state,
            scopes: nextScopes,
            paginatedProducts: activeScopeState.paginatedProducts,
            allProducts: activeScopeState.allProducts,
          };
        });
      },

      updateProductAfterSync: (tempId, realProduct) => {
        const normalized = normalizeProduct(realProduct);
        set((state) => {
          const scopeKey = getProductsScopeKey(
            normalized.store_id,
            normalized.environment,
          );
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

          return updateScopeWithoutSwitch(state, scopeKey, nextScopeState);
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
          // Resolve cursor from the previous page's cache entry
          let cursor: { created_at: string; id: string } | null = null;
          if (page > 1) {
            const prevPageKey = getPaginationKey(activeStoreId, environment, status, search, page - 1);
            cursor = currentScopeState.paginationCache[prevPageKey]?.nextCursor ?? null;
          }

          const response = await trackRpcCall("get_store_products", () =>
            getProductsAction(
              activeStoreId,
              environment,
              search,
              status === "all" || status === "deleted" ? null : status,
              status === "deleted" ? true : false,
              limit,
              cursor,
            ),
          );

          if (response.error) throw response.error;

          const fetchedProducts: Product[] = (response.data || []).map(
            (p: any) => normalizeProduct(p),
          );
          const total = fetchedProducts[0]?.total_count || 0;
          const lastItem = fetchedProducts[fetchedProducts.length - 1];
          const nextCursor = lastItem
            ? { created_at: lastItem.created_at, id: lastItem.id }
            : null;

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
                [paginationKey]: { data: fetchedProducts, total, nextCursor },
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
