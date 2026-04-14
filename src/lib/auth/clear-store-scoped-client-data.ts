"use client";

import { del, keys } from "idb-keyval";
import { useCashRegisterStore } from "@features/cash-registers";
import {
  resetPOSCurrentEmployeeState,
  useCartStore,
  usePOSSales,
  usePOSSearchStore,
  usePOSSessionStore,
  usePOSSalePreferences,
} from "@features/pos";
import { usePOSStockSync } from "@features/inventory";
import { useProductsStore } from "@features/inventory";
import { useStoreEnvironment } from "@features/stores";
import { useStore } from "@features/stores";

const STORE_SCOPED_IDB_EXACT_KEYS = new Set([
  "cash-register-session",
  "products-database",
  "pos-stock-sync",
  "pos-sales-database",
  "pos-sessions",
  "pos_employee_session_token",
  "pos_focus_mode",
]);

const STORE_SCOPED_LOCAL_STORAGE_KEYS = [
  "mart-pos-carts",
  "pos-search-store",
  "pos-sale-preferences",
];

const STORE_SCOPED_LOCAL_STORAGE_PREFIXES = [
  "store-access-summary:",
  "store-business-overview:",
];

const STORE_SCOPED_SESSION_STORAGE_PREFIXES = ["pos-sidebar-onboarding:"];

export async function clearStoreScopedClientData() {
  useStore.setState((state) => ({
    stores: state.stores,
    activeStore: null,
    isLoaded: state.isLoaded,
  }));
  useStoreEnvironment.setState({ environmentByStore: {} });
  useCashRegisterStore.setState({ selectedRegister: null, sessionsByKey: {} });
  useCartStore.setState({ items: {}, lastSnapshotByKey: {} });
  usePOSSessionStore.setState({ sessionsByKey: {}, statusByKey: {} });
  usePOSSearchStore.setState({
    searchQuery: "",
    searchResults: [],
    isSearching: false,
    isRemotePending: false,
    searchMode: "search",
    activeScopeKey: null,
    scopes: {},
  });
  usePOSSalePreferences.setState({ method: "cash", receiptType: "ticket" });
  resetPOSCurrentEmployeeState();

  await Promise.allSettled([
    useCashRegisterStore.persist.clearStorage?.() ?? Promise.resolve(),
    useCartStore.persist.clearStorage?.() ?? Promise.resolve(),
    usePOSSessionStore.persist.clearStorage?.() ?? Promise.resolve(),
    usePOSSearchStore.persist.clearStorage?.() ?? Promise.resolve(),
    usePOSSalePreferences.persist.clearStorage?.() ?? Promise.resolve(),
    useProductsStore.getState().clearCache(),
    usePOSStockSync.getState().clearAll(),
    usePOSSales.getState().clearAll(),
  ]);

  const idbKeys = await keys();
  const keyDeletes = idbKeys
    .filter((key): key is string => typeof key === "string")
    .filter(
      (key) =>
        STORE_SCOPED_IDB_EXACT_KEYS.has(key) ||
        key.startsWith("pos-employees:") ||
        key.startsWith("pos-customers:"),
    )
    .map((key) => del(key));

  await Promise.allSettled(keyDeletes);

  if (typeof window !== "undefined") {
    for (const key of STORE_SCOPED_LOCAL_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }

    Object.keys(window.localStorage)
      .filter((key) =>
        STORE_SCOPED_LOCAL_STORAGE_PREFIXES.some((prefix) =>
          key.startsWith(prefix),
        ),
      )
      .forEach((key) => {
        window.localStorage.removeItem(key);
      });

    Object.keys(window.sessionStorage)
      .filter((key) =>
        STORE_SCOPED_SESSION_STORAGE_PREFIXES.some((prefix) =>
          key.startsWith(prefix),
        ),
      )
      .forEach((key) => {
        window.sessionStorage.removeItem(key);
      });
  }
}
