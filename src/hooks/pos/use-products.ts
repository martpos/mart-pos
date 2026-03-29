"use client";

import { del, get, set as idbSet } from "idb-keyval";
import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { getProductsAction } from "@/actions/product/get-products";
import { useStore } from "./use-stores";
import { isIgnorableNavigationError } from "@/lib/errors/is-ignorable-navigation-error";
import { normalizePublicStorageUrl } from "@/lib/supabase/normalize-public-storage-url";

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
  lastStoreId: string | null;

  setHasHydrated: (state: boolean) => void;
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
      limit: 20,
      offset: 0,
      lastStoreId: null,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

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

      // Lógica de Sincronización
      setSyncError: (tempId, error) =>
        set((state) => ({
          syncErrors: { ...state.syncErrors, [tempId]: error },
        })),

      addProduct: (product) => {
        const normalized = normalizeProduct(product);
        set((state) => ({
          allProducts: [normalized, ...state.allProducts].slice(0, 2000),
          // Forzamos actualización visual inmediata
          paginatedProducts: [normalized, ...state.paginatedProducts],
        }));
      },

      upsertProduct: (product) => {
        const normalized = normalizeProduct(product);
        set((state) => {
          const existsInAll = state.allProducts.some(
            (p) => p.id === normalized.id,
          );
          const existsInPage = state.paginatedProducts.some(
            (p) => p.id === normalized.id,
          );

          return {
            allProducts: existsInAll
              ? state.allProducts.map((p) =>
                  p.id === normalized.id ? { ...p, ...normalized } : p,
                )
              : [normalized, ...state.allProducts].slice(0, 2000),
            paginatedProducts: existsInPage
              ? state.paginatedProducts.map((p) =>
                  p.id === normalized.id ? { ...p, ...normalized } : p,
                )
              : state.paginatedProducts,
          };
        });
      },

      removeProduct: (id) => {
        set((state) => {
          const { [id]: _, ...remainingErrors } = state.syncErrors;
          return {
            allProducts: state.allProducts.filter((p) => p.id !== id),
            paginatedProducts: state.paginatedProducts.filter(
              (p) => p.id !== id,
            ),
            syncErrors: remainingErrors,
          };
        });
      },

      updateProductAfterSync: (tempId, realProduct) => {
        const normalized = normalizeProduct(realProduct);
        set((state) => {
          const { [tempId]: _, ...remainingErrors } = state.syncErrors;
          const updateFn = (p: Product) => (p.id === tempId ? normalized : p);

          return {
            allProducts: state.allProducts.map(updateFn),
            paginatedProducts: state.paginatedProducts.map(updateFn),
            syncErrors: remainingErrors,
            // Limpiamos caché de paginación para forzar refresco del servidor
            paginationCache: {},
          };
        });
      },

      // Lógica Principal de Carga (Stale-While-Revalidate)
      searchProducts: async () => {
        await get().fetchProducts();
      },

      fetchProducts: async (forceRefresh = false) => {
        const activeStoreId = useStore.getState().activeStore?.id;
        if (!activeStoreId) return;

        const { search, status, limit, offset, paginationCache, lastStoreId } =
          get();
        const page = Math.floor(offset / limit) + 1;
        const queryKey = `${activeStoreId}-${status}-${search}-${page}`;

        if (lastStoreId !== activeStoreId) {
          set({
            allProducts: [],
            paginatedProducts: [],
            paginationCache: {},
            lastStoreId: activeStoreId,
            offset: 0,
          });
        }

        const cached = paginationCache[queryKey];
        if (cached && !forceRefresh) {
          set({
            paginatedProducts: cached.data,
            totalCount: cached.total,
            isLoading: false,
          });
          return;
        }

        set({ isLoading: true });

        try {
          const response = await getProductsAction(
            activeStoreId,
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

          // ... dentro de fetchProducts, después del getProductsAction

          set((state) => {
            // 1. Mantener productos temporales
            const tempProducts = state.allProducts.filter((p) =>
              p.id.startsWith("temp-"),
            );

            const fetchedIds = new Set(fetchedProducts.map((p) => p.id));
            const otherProducts = state.allProducts.filter(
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

            return {
              isLoading: false,
              paginatedProducts: fetchedProducts,
              totalCount: total,
              lastFetched: Date.now(),
              paginationCache: {
                ...state.paginationCache,
                [queryKey]: { data: fetchedProducts, total },
              },
              allProducts: updatedAllProducts,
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
        allProducts: state.allProducts,
        syncErrors: state.syncErrors,
        totalCount: state.totalCount,
        lastStoreId: state.lastStoreId,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
