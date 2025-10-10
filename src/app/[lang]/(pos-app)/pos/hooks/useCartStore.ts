"use client";

import { create } from "zustand";

export interface CartItem {
  id: string; // ✅ UUID
  name: string;
  sku: string;
  price: number;
  tax: number;
  barcode: string;
  category: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void; // ✅ cambiado a string
  updateQuantity: (id: string, quantity: number) => void; // ✅ cambiado a string
  clearCart: () => void;

  subtotal: () => number;
  tax: () => number;
  total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (item) => {
    const existing = get().items.find((i) => i.id === item.id);
    if (existing) {
      set({
        items: get().items.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
        ),
      });
    } else {
      set({ items: [...get().items, item] });
    }
  },

  removeItem: (id) =>
    set({ items: get().items.filter((item) => item.id !== id) }),

  updateQuantity: (id, quantity) => {
    if (quantity <= 0) {
      set({ items: get().items.filter((item) => item.id !== id) });
    } else {
      set({
        items: get().items.map((item) =>
          item.id === id ? { ...item, quantity } : item
        ),
      });
    }
  },

  clearCart: () => set({ items: [] }),

  // ✅ Calcular subtotal sin impuestos
  subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

  // ✅ Calcular impuestos producto por producto
  tax: () =>
    get().items.reduce((sum, i) => sum + i.price * i.quantity * i.tax, 0),

  // ✅ Total = subtotal + impuestos
  total: () => get().subtotal() + get().tax(),
}));
