"use client";

import { del, keys } from "idb-keyval";
import { useBillingPlansStore } from "@/hooks/use-billing-plans-store";
import { useBillingUsageStore } from "@/hooks/use-billing-usage-store";
import { useCheckoutStore } from "@/hooks/use-checkout-store";
import { useCashRegisterStore } from "@/pos/hooks/use-cash-register-store";
import { useCartStore } from "@/pos/hooks/use-cart-checkout";
import { useDashboard } from "@/pos/hooks/use-dashboard";
import { usePOSSales } from "@/pos/hooks/use-pos-sales";
import { usePOSSearchStore } from "@/pos/hooks/use-pos-search-store";
import { usePOSSessionStore } from "@/pos/hooks/use-pos-session-store";
import { usePOSSalePreferences } from "@/pos/hooks/use-pos-sale-preferences";
import { usePOSStockSync } from "@/pos/hooks/use-pos-stock-sync";
import { useProductsStore } from "@/pos/hooks/use-products";
import { useStore } from "@/pos/hooks/use-stores";
import { useUserBusinessStatus } from "@/pos/hooks/use-user-business-status";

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
];

export async function clearClientPOSData() {
  useStore.setState({ stores: [], activeStore: null, isLoaded: false });
  useCashRegisterStore.setState({ selectedRegister: null, sessionsByKey: {} });
  useCartStore.setState({ items: {}, lastSnapshotByKey: {} });
  usePOSSessionStore.setState({ sessionsByKey: {}, statusByKey: {} });
  usePOSSearchStore.setState({
    searchQuery: "",
    searchResults: [],
    isSearching: false,
    isRemotePending: false,
    searchMode: "search",
  });
  usePOSSalePreferences.setState({ method: "cash", receiptType: "ticket" });

  useDashboard.getState().reset();
  useUserBusinessStatus.getState().reset();
  useBillingPlansStore.getState().clear();
  useBillingUsageStore.getState().clear();
  useCheckoutStore.getState().reset();

  await Promise.allSettled([
    useStore.persist.clearStorage?.() ?? Promise.resolve(),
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
      (key) => IDB_EXACT_KEYS.has(key) || key.startsWith("pos-employees:"),
    )
    .map((key) => del(key));

  await Promise.allSettled(keyDeletes);

  if (typeof window !== "undefined") {
    for (const key of LOCAL_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  }
}

