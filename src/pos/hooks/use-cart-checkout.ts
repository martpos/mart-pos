"use client";

import { tCart } from "@/app/[lang]/(pos-app)/(checkout)/libs/cart-translation";
import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useStore } from "@/pos/hooks/use-stores";

export interface CartItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  tax: number;
  barcode: string;
  category: string;
  quantity: number;
  on_hand: number;
  secondary_price: number | null;
  tertiary_price: number | null;
  image_url: string | null;
  image?: string;
  stock?: number;
  expiration_date: string;
  has_expiration: boolean;
  last_updated?: string;
}

interface CartState {
  items: Record<string, CartItem[]>;
  lastSnapshotByKey: Record<string, CartItem[] | null>;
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
  return `${storeId}:${cashRegisterId}`;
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

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},
      lastSnapshotByKey: {},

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
            tax: item.tax,
            on_hand: item.on_hand,
            last_updated: now,
          };

          const newQty = existing.quantity + item.quantity;

          if (newQty > updatedItem.on_hand && !opts?.allowOverstock) {
            toast.warning(tCart(lang, "insufficientStock"), {
              description: tCart(lang, "onlyAvailable", {
                units: updatedItem.on_hand,
                name: updatedItem.name,
              }),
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
          if (item.quantity > item.on_hand && !opts?.allowOverstock) {
            toast.warning(tCart(lang, "insufficientStock"), {
              description: tCart(lang, "onlyAvailable", {
                units: item.on_hand,
                name: item.name,
              }),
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

          updatedCart = [...cart, { ...item, last_updated: now }];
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
        if (isIncreasing && quantity > item.on_hand && !opts?.allowOverstock) {
          toast.warning(tCart(lang, "insufficientStock"), {
            description: tCart(lang, "onlyAvailable", {
              units: item.on_hand,
              name: item.name,
            }),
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

      subtotal: (cashRegisterId) =>
        (get().items[resolveCartKey(cashRegisterId)] ||
          get().items[cashRegisterId] ||
          []).reduce(
          (sum, i) => sum + i.price * i.quantity,
          0,
        ),

      tax: (cashRegisterId) =>
        (get().items[resolveCartKey(cashRegisterId)] ||
          get().items[cashRegisterId] ||
          []).reduce(
          (sum, i) => sum + i.price * i.quantity * (i.tax / 100),
          0,
        ),

      total: (cashRegisterId) =>
        get().subtotal(cashRegisterId) + get().tax(cashRegisterId),
    }),
    {
      name: "mart-pos-carts",
    },
  ),
);
