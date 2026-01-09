"use client";

import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { tCart } from "../libs/cart-translation";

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
}

interface CartState {
  items: Record<string, CartItem[]>;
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

function getLang() {
  if (typeof window === "undefined") return "es";
  return document.documentElement.lang === "en" ? "en" : "es";
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},

      getItems: (cashRegisterId) => get().items[cashRegisterId] || [],

      addItem: (cashRegisterId, item) => {
        const lang = getLang();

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
            toast.warning(tCart(lang, "insufficientStock"), {
              description: tCart(lang, "onlyAvailable", {
                units: updatedItem.on_hand,
                name: updatedItem.name,
              }),
            });
            return;
          }

          updatedCart = cart.map((i) =>
            i.id === item.id ? { ...updatedItem, quantity: newQty } : i
          );
        } else {
          if (item.quantity > item.on_hand) {
            toast.warning(tCart(lang, "insufficientStock"), {
              description: tCart(lang, "onlyAvailable", {
                units: item.on_hand,
                name: item.name,
              }),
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
        const lang = getLang();
        const all = get().items;
        const cart = all[cashRegisterId] || [];
        const item = cart.find((i) => i.id === id);
        if (!item) return;

        if (quantity > item.on_hand) {
          toast.warning(tCart(lang, "insufficientStock"), {
            description: tCart(lang, "onlyAvailable", {
              units: item.on_hand,
              name: item.name,
            }),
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
      name: "mart-pos-carts",
    }
  )
);
