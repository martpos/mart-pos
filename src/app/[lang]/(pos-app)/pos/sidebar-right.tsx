"use client";

import {
  CreditCard,
  Minus,
  Plus,
  Trash2,
  Barcode as BarcodeIcon,
  Tag,
  Info,
} from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { useCartStore } from "./hooks/useCartStore";

export function SidebarRight({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { items, subtotal, tax, total, updateQuantity, removeItem } =
    useCartStore();

  return (
    <Sidebar className="sticky top-0 hidden h-svh border-l lg:flex" {...props}>
      <SidebarHeader className="h-(--header-height) border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">🧾 Facturar</h2>
        </div>
      </SidebarHeader>

      {/* 🛒 Lista de productos */}
      <SidebarContent className="flex-1 overflow-auto">
        <div className="p-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No hay productos agregados</p>
              <p className="text-sm">Selecciona productos para facturar</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="border rounded-lg bg-background p-4 space-y-3 shadow-sm hover:shadow-md transition-all"
              >
                {/* 🧠 Encabezado */}
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-sm truncate">
                      {item.name}
                    </h4>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Tag size={12} /> {item.category}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item.id)}
                    className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>

                {/* 📦 Datos del producto */}
                <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <BarcodeIcon size={12} /> <span>SKU:</span>
                    <span className="font-medium text-foreground">
                      {item.sku}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Info size={12} /> <span>Código:</span>
                    <span className="font-medium text-foreground">
                      {item.barcode}
                    </span>
                  </div>
                </div>

                {/* 💵 Precio + IVA */}
                <div className="text-sm flex justify-between items-center mt-2">
                  <span>Precio:</span>
                  <span className="font-medium">${item.price.toFixed(2)}</span>
                </div>
                <div className="text-xs text-muted-foreground flex justify-between items-center">
                  <span>IVA ({(item.tax * 100).toFixed(0)}%):</span>
                  <span>+ ${(item.price * item.tax).toFixed(2)}</span>
                </div>

                {/* ➕ Controles de cantidad */}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="h-6 w-6 p-0"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="text-sm font-medium w-8 text-center">
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="h-6 w-6 p-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <span className="font-semibold text-base">
                    $
                    {(
                      item.price * item.quantity +
                      item.price * item.tax * item.quantity
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </SidebarContent>

      {/* 🧮 Totales */}
      <SidebarFooter className="p-4 space-y-2 border-t">
        <SidebarSeparator />
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>{items.length === 1 ? "Producto" : "Productos"}:</span>
            <span>{items.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>${subtotal().toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>IVA:</span>
            <span>${tax().toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Descuento:</span>
            <span>$0.00</span>
          </div>
          <SidebarSeparator />
          <div className="flex justify-between text-lg font-bold">
            <span>Total:</span>
            <span>${total().toFixed(2)}</span>
          </div>
        </div>

        <Button variant="default" size="lg" disabled={items.length === 0}>
          <CreditCard className="mr-2 h-5 w-5" />
          Procesar Venta — ${total().toFixed(2)}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
