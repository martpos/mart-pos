"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string | null;
};

type CatalogCartState = {
  /** Items keyed by store slug — prevents cross-store contamination */
  carts: Record<string, CartItem[]>;

  addItem: (slug: string, item: Omit<CartItem, "quantity">) => void;
  removeItem: (slug: string, id: string) => void;
  updateQty: (slug: string, id: string, qty: number) => void;
  clearCart: (slug: string) => void;
};

export const useCatalogCartStore = create<CatalogCartState>()(
  persist(
    (set) => ({
      carts: {},

      addItem: (slug, item) =>
        set((state) => {
          const cart = state.carts[slug] ?? [];
          const existing = cart.find((i) => i.id === item.id);
          return {
            carts: {
              ...state.carts,
              [slug]: existing
                ? cart.map((i) =>
                    i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
                  )
                : [...cart, { ...item, quantity: 1 }],
            },
          };
        }),

      removeItem: (slug, id) =>
        set((state) => ({
          carts: {
            ...state.carts,
            [slug]: (state.carts[slug] ?? []).filter((i) => i.id !== id),
          },
        })),

      updateQty: (slug, id, qty) =>
        set((state) => {
          const cart = state.carts[slug] ?? [];
          if (qty <= 0) {
            return {
              carts: { ...state.carts, [slug]: cart.filter((i) => i.id !== id) },
            };
          }
          return {
            carts: {
              ...state.carts,
              [slug]: cart.map((i) => (i.id === id ? { ...i, quantity: qty } : i)),
            },
          };
        }),

      clearCart: (slug) =>
        set((state) => ({ carts: { ...state.carts, [slug]: [] } })),
    }),
    { name: "catalog-cart" },
  ),
);

/** Convenience hook — returns cart state + actions bound to a specific slug */
export function useSlugCart(slug: string) {
  const { carts, addItem, removeItem, updateQty, clearCart } =
    useCatalogCartStore();
  const items = carts[slug] ?? [];
  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return {
    items,
    totalUnits,
    totalPrice,
    isEmpty: items.length === 0,
    addItem: (item: Omit<CartItem, "quantity">) => addItem(slug, item),
    removeItem: (id: string) => removeItem(slug, id),
    updateQty: (id: string, qty: number) => updateQty(slug, id, qty),
    clearCart: () => clearCart(slug),
    getQty: (id: string) => items.find((i) => i.id === id)?.quantity ?? 0,
  };
}
