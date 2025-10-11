"use client";

import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";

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
}

interface CartState {
  items: Record<string, CartItem[]>; // 🔹 agrupado por caja
  addItem: (cashRegisterId: string, item: CartItem) => void;
  removeItem: (cashRegisterId: string, id: string) => void;
  updateQuantity: (
    cashRegisterId: string,
    id: string,
    quantity: number
  ) => void;
  clearCart: (cashRegisterId: string) => void;
  getItems: (cashRegisterId: string) => CartItem[];
  subtotal: (cashRegisterId: string) => number;
  tax: (cashRegisterId: string) => number;
  total: (cashRegisterId: string) => number;
}

/**
 * ✅ Un solo store global con persistencia de todos los carritos (por caja)
 */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: {}, // { [cashRegisterId]: CartItem[] }

      getItems: (cashRegisterId) => get().items[cashRegisterId] || [],

      addItem: (cashRegisterId, item) => {
        const all = get().items;
        const cart = all[cashRegisterId] || [];
        const existing = cart.find((i) => i.id === item.id);

        let updatedCart: CartItem[];

        if (existing) {
          const updatedItem = {
            ...existing,
            price: item.price,
            tax: item.tax,
            on_hand: item.on_hand,
          };

          const newQty = existing.quantity + item.quantity;

          if (newQty > updatedItem.on_hand) {
            toast.warning("Stock insuficiente", {
              description: `Solo hay ${updatedItem.on_hand} unidades disponibles de ${updatedItem.name}.`,
            });
            return;
          }

          updatedCart = cart.map((i) =>
            i.id === item.id ? { ...updatedItem, quantity: newQty } : i
          );
        } else {
          if (item.quantity > item.on_hand) {
            toast.warning("Stock insuficiente", {
              description: `Solo hay ${item.on_hand} unidades disponibles de ${item.name}.`,
            });
            return;
          }
          updatedCart = [...cart, item];
        }

        set({
          items: {
            ...all,
            [cashRegisterId]: updatedCart,
          },
        });
      },

      removeItem: (cashRegisterId, id) => {
        const all = get().items;
        const cart = all[cashRegisterId] || [];
        set({
          items: {
            ...all,
            [cashRegisterId]: cart.filter((i) => i.id !== id),
          },
        });
      },

      updateQuantity: (cashRegisterId, id, quantity) => {
        const all = get().items;
        const cart = all[cashRegisterId] || [];
        const item = cart.find((i) => i.id === id);
        if (!item) return;

        if (quantity > item.on_hand) {
          toast.warning("Stock insuficiente", {
            description: `Solo hay ${item.on_hand} unidades disponibles de ${item.name}.`,
          });
          return;
        }

        const updated =
          quantity <= 0
            ? cart.filter((i) => i.id !== id)
            : cart.map((i) => (i.id === id ? { ...i, quantity } : i));

        set({
          items: {
            ...all,
            [cashRegisterId]: updated,
          },
        });
      },

      clearCart: (cashRegisterId) => {
        const all = get().items;
        const newItems = Object.fromEntries(
          Object.entries(all).filter(([key]) => key !== cashRegisterId)
        );
        set({ items: newItems });
      },

      subtotal: (cashRegisterId) =>
        (get().items[cashRegisterId] || []).reduce(
          (sum, i) => sum + i.price * i.quantity,
          0
        ),

      tax: (cashRegisterId) =>
        (get().items[cashRegisterId] || []).reduce(
          (sum, i) => sum + i.price * i.quantity * (i.tax / 100),
          0
        ),

      total: (cashRegisterId) =>
        get().subtotal(cashRegisterId) + get().tax(cashRegisterId),
    }),
    {
      name: "mart-pos-carts", // 💾 un solo objeto persistente
    }
  )
);
