"use client";

import { del, get, set } from "idb-keyval";
import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { getProductsAction } from "../actions/get-products";
import { useStore } from "./use-stores";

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

interface ProductsState {
  paginatedProducts: Product[];
  allProducts: Product[];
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
  lastParams: { page: number; search: string; status: string } | null;
  setHasHydrated: (state: boolean) => void;
  setSearch: (search: string) => void;
  setStatus: (status: string) => void;
  setPage: (page: number) => void;
  fetchProducts: (forceRefresh?: boolean) => Promise<void>;
  clearCache: () => Promise<void>;
  searchProducts: () => Promise<void>;
  addProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
  setSyncError: (tempId: string, error: string | null) => void;
  updateProductAfterSync: (tempId: string, realProduct: Product) => void;
}

export const useProductsStore = create<ProductsState>()(
  persist(
    (set, get) => ({
      paginatedProducts: [],
      allProducts: [],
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
      lastParams: null,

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

      setSyncError: (tempId, error) =>
        set((state) => ({
          syncErrors: { ...state.syncErrors, [tempId]: error },
        })),

      addProduct: (product) => {
        const currentAll = get().allProducts;
        set({
          allProducts: [product, ...currentAll].slice(0, 1000),
        });
        get().searchProducts();
      },

      removeProduct: (id) => {
        const updatedAll = get().allProducts.filter((p) => p.id !== id);
        const { [id]: _, ...remainingErrors } = get().syncErrors;
        set({
          allProducts: updatedAll,
          syncErrors: remainingErrors,
        });
        get().searchProducts();
      },

      updateProductAfterSync: (id, realProduct) => {
        set((state) => {
          const { [id]: _, ...remainingErrors } = state.syncErrors || {};

          const updatedAll = state.allProducts.map((p) =>
            p.id === id ? { ...p, ...realProduct } : p,
          );

          const updatedPaginated = state.paginatedProducts.map((p) =>
            p.id === id ? { ...p, ...realProduct } : p,
          );

          return {
            allProducts: updatedAll,
            paginatedProducts: updatedPaginated,
            syncErrors: remainingErrors,
          };
        });
      },

      searchProducts: async () => {
        const { allProducts, search, status, limit } = get();
        const activeStoreId = useStore.getState().activeStore?.id;

        console.log(allProducts.length);

        const localResults = allProducts.filter((p) => {
          const matchesSearch =
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.barcode?.includes(search) ||
            p.sku?.toLowerCase().includes(search.toLowerCase());

          const matchesStatus = status === "all" || p.status === status;
          const matchesStore = p.store_id === activeStoreId;

          return matchesSearch && matchesStatus && matchesStore;
        });

        set({
          paginatedProducts: localResults.slice(0, limit),
          totalCount:
            localResults.length > 0 ? localResults.length : get().totalCount,
        });
      },

      fetchProducts: async () => {
        const activeStoreId = useStore.getState().activeStore?.id;
        if (!activeStoreId) return;

        const {
          lastStoreId,
          allProducts,
          offset,
          limit,
          search,
          status,
          lastParams,
        } = get();
        const currentPage = Math.floor(offset / limit) + 1;

        const isNavigating =
          !lastParams ||
          lastParams.page !== currentPage ||
          lastParams.search !== search ||
          lastParams.status !== status;

        if (
          isNavigating ||
          lastStoreId !== activeStoreId ||
          allProducts.length === 0
        ) {
          set({ isLoading: true });
        }

        if (lastStoreId !== activeStoreId) {
          set({
            allProducts: [],
            paginatedProducts: [],
            totalCount: 0,
            lastStoreId: activeStoreId,
          });
        }

        try {
          const response = await getProductsAction(
            activeStoreId,
            search,
            status === "all" ? null : status,
            limit,
            offset,
          );

          if (response.error) throw response.error;
          const fetchedProducts: Product[] = response.data || [];

          set((state) => {
            const allProductsMap = new Map(
              state.allProducts.map((p) => [p.id, p]),
            );

            fetchedProducts.forEach((p) => allProductsMap.set(p.id, p));

            state.allProducts
              .filter((p) => p.id.startsWith("temp-"))
              .forEach((p) => allProductsMap.set(p.id, p));

            const updatedAll = Array.from(allProductsMap.values())
              .sort(
                (a, b) =>
                  new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime(),
              )
              .slice(0, 2000);

            return {
              allProducts: updatedAll,
              paginatedProducts:
                fetchedProducts.length > 0
                  ? fetchedProducts
                  : state.paginatedProducts,
              totalCount: fetchedProducts[0]?.total_count || state.totalCount,
              isLoading: false,
              lastFetched: Date.now(),
              lastStoreId: activeStoreId,
              lastParams: { page: currentPage, search, status },
            };
          });
        } catch (error) {
          console.error("Error fetching products:", error);
          set({ isLoading: false });
        }
      },

      clearCache: async () => {
        set({
          allProducts: [],
          paginatedProducts: [],
          totalCount: 0,
          syncErrors: {},
        });
        await del("products-database");
      },
    }),
    {
      name: "products-database",
      version: 1,
      storage: {
        getItem: async (name) =>
          (await get<StorageValue<ProductsState>>(name)) || null,
        setItem: async (name, value) => await set(name, value),
        removeItem: async (name) => await del(name),
      },
      partialize: (state: ProductsState) => ({
        allProducts: state.allProducts,
        syncErrors: state.syncErrors,
        lastStoreId: state.lastStoreId,
        search: state.search,
        status: state.status,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
