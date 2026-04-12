"use client";

import { del, keys } from "idb-keyval";
import { useBillingPlansStore } from "@features/billing";
import { useBillingUsageStore } from "@features/billing";
import { useCheckoutStore } from "@features/billing";
import { useCashRegisterStore } from "@features/cash-registers";
import { useCartStore } from "@features/pos";
import { useDashboard } from "@features/dashboard";
import { usePOSSales } from "@features/pos";
import { usePOSSearchStore } from "@features/pos";
import { usePOSSessionStore } from "@features/pos";
import { usePOSSalePreferences } from "@features/pos";
import { usePOSStockSync } from "@features/inventory";
import { useProductsStore } from "@features/inventory";
import { useStoreEnvironment } from "@features/stores";
import { useStore } from "@features/stores";
import { useUserBusinessStatus } from "@features/stores";

const IDB_EXACT_KEYS = new Set([
  "stores-database",
  "cash-register-session",
  "products-database",
  "pos-stock-sync",
  "pos-sales-database",
  "pos-sessions",
  "pos_employee_session_token",
  "pos_device_pin_usage",
  "pos_focus_mode",
  "billing-plans-store",
  "billing-usage-store",
  "user-business-status",
]);

const LOCAL_STORAGE_KEYS = [
  "mart-pos-carts",
  "martpos-checkout",
  "pos-search-store",
  "pos-sale-preferences",
  "martpos_pos_device_config_v1",
  "martpos_device_id",
  "martpos_device_registered",
];

const LOCAL_STORAGE_PREFIXES = [
  "store-access-summary:",
  "store-business-overview:",
  "martpos_",
  "mart-pos-",
];

const SESSION_STORAGE_PREFIXES = [
  "pos-sidebar-onboarding:",
];

export async function clearClientPOSData() {
  useStore.setState({ stores: [], activeStore: null, isLoaded: false });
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

  useDashboard.getState().reset();
  useUserBusinessStatus.getState().reset();
  useBillingPlansStore.getState().clear();
  useBillingUsageStore.getState().clear();
  useCheckoutStore.getState().reset();

  await Promise.allSettled([
    useStore.persist.clearStorage?.() ?? Promise.resolve(),
    useStoreEnvironment.persist.clearStorage?.() ?? Promise.resolve(),
    useCashRegisterStore.persist.clearStorage?.() ?? Promise.resolve(),
    useCartStore.persist.clearStorage?.() ?? Promise.resolve(),
    usePOSSessionStore.persist.clearStorage?.() ?? Promise.resolve(),
    usePOSSearchStore.persist.clearStorage?.() ?? Promise.resolve(),
    usePOSSalePreferences.persist.clearStorage?.() ?? Promise.resolve(),
    useUserBusinessStatus.persist.clearStorage?.() ?? Promise.resolve(),
    useBillingPlansStore.persist.clearStorage?.() ?? Promise.resolve(),
    useBillingUsageStore.persist.clearStorage?.() ?? Promise.resolve(),
    useCheckoutStore.persist.clearStorage?.() ?? Promise.resolve(),
    useProductsStore.getState().clearCache(),
    usePOSStockSync.getState().clearAll(),
    usePOSSales.getState().clearAll(),
  ]);

  const idbKeys = await keys();
  const keyDeletes = idbKeys
    .filter((key): key is string => typeof key === "string")
    .filter(
      (key) =>
        IDB_EXACT_KEYS.has(key) ||
        key.startsWith("pos-employees:") ||
        key.startsWith("pos-customers:"),
    )
    .map((key) => del(key));

  await Promise.allSettled(keyDeletes);

  if (typeof window !== "undefined") {
    for (const key of LOCAL_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }

    Object.keys(window.localStorage)
      .filter((key) =>
        LOCAL_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix)),
      )
      .forEach((key) => {
        window.localStorage.removeItem(key);
      });

    Object.keys(window.sessionStorage)
      .filter((key) =>
        SESSION_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix)),
      )
      .forEach((key) => {
        window.sessionStorage.removeItem(key);
      });
  }
}
