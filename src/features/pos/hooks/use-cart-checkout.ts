"use client";

import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useStore, useStoreEnvironment } from "@features/stores";
import type {
  MeasureUnitCode,
  ProductKind,
  SellableType,
  VariantAttributes,
} from "@features/inventory";

export interface CartItem {
  id: string;
  product_id: string;
  sellable_id: string;
  sellable_type: SellableType;
  presentation_id: string | null;
  name: string;
  parent_name?: string | null;
  sku: string;
  price: number;
  original_price?: number;
  cost?: number | null;
  tax: number;
  barcode: string;
  category: string;
  quantity: number;
  on_hand: number;
  product_kind: ProductKind;
  sale_unit_label: string;
  inventory_unit_label: string;
  measure_unit_code?: MeasureUnitCode | null;
  unit_factor: number;
  quantity_step?: number;
  min_quantity?: number;
  variant_attributes: VariantAttributes;
  tracks_inventory: boolean;
  secondary_price: number | null;
  tertiary_price: number | null;
  image_url: string | null;
  image?: string;
  stock?: number;
  expiration_date: string;
  has_expiration: boolean;
  last_updated?: string;
}

interface CartTotalsCache {
  itemsHash: string;
  subtotal: number;
  tax: number;
  total: number;
}

interface CartState {
  items: Record<string, CartItem[]>;
  lastSnapshotByKey: Record<string, CartItem[] | null>;
  _totalsCache: Record<string, CartTotalsCache>;
  addItem: (
    cashRegisterId: string,
    item: CartItem,
    opts?: { allowOverstock?: boolean },
  ) => void;
  removeItem: (cashRegisterId: string, id: string) => void;
  updateQuantity: (
    cashRegisterId: string,
    id: string,
    quantity: number,
    opts?: { allowOverstock?: boolean },
  ) => void;
  updatePrice: (cashRegisterId: string, id: string, price: number) => void;
  clearCart: (cashRegisterId: string) => void;
  undoLastAction: (cashRegisterId: string) => void;
  canUndo: (cashRegisterId: string) => boolean;
  resetUndo: (cashRegisterId: string) => void;
  getItems: (cashRegisterId: string) => CartItem[];
  subtotal: (cashRegisterId: string) => number;
  tax: (cashRegisterId: string) => number;
  total: (cashRegisterId: string) => number;
}

function getLang() {
  if (typeof window === "undefined") return "es";
  return document.documentElement.lang === "en" ? "en" : "es";
}

function resolveCartKey(cashRegisterId: string) {
  const storeId = useStore.getState().activeStore?.id ?? "global";
  const environment = useStoreEnvironment.getState().getEnvironment(storeId);
  return `${storeId}:${environment}:${cashRegisterId}`;
}

function getCartForKey(all: Record<string, CartItem[]>, key: string) {
  const legacyKey = key.split(":").pop() ?? key;
  if (all[key]) return { all, cart: all[key], key };
  if (all[legacyKey]) {
    return {
      all: { ...all, [key]: all[legacyKey] },
      cart: all[legacyKey],
      key,
    };
  }
  return { all, cart: [], key };
}

function computeItemsHash(items: CartItem[]): string {
  if (items.length === 0) return "empty";
  return items
    .map((i) => `${i.id}:${i.quantity}:${i.price}:${i.tax}:${i.unit_factor}`)
    .join("|");
}

function getStockConsumption(item: CartItem, quantity = item.quantity) {
  return quantity * (item.unit_factor > 0 ? item.unit_factor : 1);
}

function computeTotals(items: CartItem[]) {
  let subtotal = 0;
  let tax = 0;
  for (const item of items) {
    const lineSubtotal = item.price * item.quantity;
    subtotal += lineSubtotal;
    tax += lineSubtotal * (item.tax / 100);
  }
  return { subtotal, tax, total: subtotal + tax };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},
      lastSnapshotByKey: {},
      _totalsCache: {},

      getItems: (cashRegisterId) => {
        const key = resolveCartKey(cashRegisterId);
        return get().items[key] || get().items[cashRegisterId] || [];
      },

      addItem: (cashRegisterId, item, opts) => {
        const lang = getLang();
        const now = new Date().toISOString();

        const key = resolveCartKey(cashRegisterId);
        const { all, cart } = getCartForKey(get().items, key);
        const existing = cart.find((i) => i.id === item.id);

        let updatedCart: CartItem[];

        if (existing) {
          const updatedItem = {
            ...existing,
            price: item.price,
            original_price:
              existing.original_price ?? item.original_price ?? item.price,
            tax: item.tax,
            on_hand: item.on_hand,
            last_updated: now,
          };

          const newQty = existing.quantity + item.quantity;

          if (
            updatedItem.tracks_inventory &&
            getStockConsumption(updatedItem, newQty) > updatedItem.on_hand &&
            !opts?.allowOverstock
          ) {
            toast.warning("insufficientStock", {
              description: "onlyAvailable",
              action: {
                label: "Agregar de todos modos",
                onClick: () =>
                  get().addItem(cashRegisterId, item, {
                    allowOverstock: true,
                  }),
              },
            });
            return;
          }

          updatedCart = cart.map((i) =>
            i.id === item.id ? { ...updatedItem, quantity: newQty } : i,
          );
        } else {
          if (
            item.tracks_inventory &&
            getStockConsumption(item) > item.on_hand &&
            !opts?.allowOverstock
          ) {
            toast.warning("insufficientStock", {
              description: "onlyAvailable",
              action: {
                label: "Agregar de todos modos",
                onClick: () =>
                  get().addItem(cashRegisterId, item, {
                    allowOverstock: true,
                  }),
              },
            });
            return;
          }

          updatedCart = [
            {
              ...item,
              original_price: item.original_price ?? item.price,
              last_updated: now,
            },
            ...cart,
          ];
        }

        set({
          items: {
            ...all,
            [key]: updatedCart,
          },
          lastSnapshotByKey: {
            ...get().lastSnapshotByKey,
            [key]: cart.map((i) => ({ ...i })),
          },
        });
      },

      removeItem: (cashRegisterId, id) => {
        const key = resolveCartKey(cashRegisterId);
        const { all, cart } = getCartForKey(get().items, key);
        set({
          items: {
            ...all,
            [key]: cart.filter((i) => i.id !== id),
          },
          lastSnapshotByKey: {
            ...get().lastSnapshotByKey,
            [key]: cart.map((i) => ({ ...i })),
          },
        });
      },

      updateQuantity: (cashRegisterId, id, quantity, opts) => {
        const lang = getLang();
        const now = new Date().toISOString();
        const key = resolveCartKey(cashRegisterId);
        const { all, cart } = getCartForKey(get().items, key);
        const item = cart.find((i) => i.id === id);
        if (!item) return;

        const isIncreasing = quantity > item.quantity;
        if (
          isIncreasing &&
          item.tracks_inventory &&
          getStockConsumption(item, quantity) > item.on_hand &&
          !opts?.allowOverstock
        ) {
          toast.warning("insufficientStock", {
            description: "onlyAvailable",
            action: {
              label: "Agregar de todos modos",
              onClick: () =>
                get().updateQuantity(cashRegisterId, id, quantity, {
                  allowOverstock: true,
                }),
            },
          });
          return;
        }

        const updated =
          quantity <= 0
            ? cart.filter((i) => i.id !== id)
            : cart.map((i) =>
                i.id === id ? { ...i, quantity, last_updated: now } : i,
              );

        set({
          items: {
            ...all,
            [key]: updated,
          },
          lastSnapshotByKey: {
            ...get().lastSnapshotByKey,
            [key]: cart.map((i) => ({ ...i })),
          },
        });
      },

      updatePrice: (cashRegisterId, id, price) => {
        const now = new Date().toISOString();
        const key = resolveCartKey(cashRegisterId);
        const { all, cart } = getCartForKey(get().items, key);
        set({
          items: {
            ...all,
            [key]: cart.map((i) =>
              i.id === id ? { ...i, price, last_updated: now } : i,
            ),
          },
          lastSnapshotByKey: {
            ...get().lastSnapshotByKey,
            [key]: cart.map((i) => ({ ...i })),
          },
        });
      },

      clearCart: (cashRegisterId) => {
        const key = resolveCartKey(cashRegisterId);
        const all = get().items;
        const newItems = Object.fromEntries(
          Object.entries(all).filter(
            ([k]) => k !== key && k !== cashRegisterId,
          ),
        );
        const { cart } = getCartForKey(get().items, key);
        set({
          items: newItems,
          lastSnapshotByKey: {
            ...get().lastSnapshotByKey,
            [key]: cart.map((i) => ({ ...i })),
          },
        });
      },
      undoLastAction: (cashRegisterId) => {
        const key = resolveCartKey(cashRegisterId);
        const snapshot = get().lastSnapshotByKey[key];
        if (!snapshot) return;
        const { all } = getCartForKey(get().items, key);
        set({
          items: {
            ...all,
            [key]: snapshot,
          },
          lastSnapshotByKey: {
            ...get().lastSnapshotByKey,
            [key]: null,
          },
        });
      },
      canUndo: (cashRegisterId) => {
        const key = resolveCartKey(cashRegisterId);
        const snapshot = get().lastSnapshotByKey[key];
        return snapshot !== undefined && snapshot !== null;
      },
      resetUndo: (cashRegisterId) => {
        const key = resolveCartKey(cashRegisterId);
        set({
          lastSnapshotByKey: {
            ...get().lastSnapshotByKey,
            [key]: null,
          },
        });
      },

      subtotal: (cashRegisterId) => {
        const key = resolveCartKey(cashRegisterId);
        const items = get().items[key] || get().items[cashRegisterId] || [];
        const hash = computeItemsHash(items);
        const cached = get()._totalsCache[key];
        if (cached && cached.itemsHash === hash) {
          return cached.subtotal;
        }
        return computeTotals(items).subtotal;
      },

      tax: (cashRegisterId) => {
        const key = resolveCartKey(cashRegisterId);
        const items = get().items[key] || get().items[cashRegisterId] || [];
        const hash = computeItemsHash(items);
        const cached = get()._totalsCache[key];
        if (cached && cached.itemsHash === hash) {
          return cached.tax;
        }
        return computeTotals(items).tax;
      },

      total: (cashRegisterId) => {
        const key = resolveCartKey(cashRegisterId);
        const items = get().items[key] || get().items[cashRegisterId] || [];
        const hash = computeItemsHash(items);
        const cached = get()._totalsCache[key];
        if (cached && cached.itemsHash === hash) {
          return cached.total;
        }
        return computeTotals(items).total;
      },
    }),
    {
      name: "mart-pos-carts",
      partialize: (state) => ({
        items: state.items,
        lastSnapshotByKey: state.lastSnapshotByKey,
      }),
    },
  ),
);
