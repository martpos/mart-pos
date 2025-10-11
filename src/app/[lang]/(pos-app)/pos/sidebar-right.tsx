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
import { useClientReady } from "./hooks/useClientReady";
import { CreateSaleModal } from "./components/create-sale-modal";

// 💵 Formateador de moneda dinámico
export const formatCurrency = (
  value: number,
  currency: string = "USD",
  locale?: string // detecta automáticamente si no se pasa
) => {
  try {
    return new Intl.NumberFormat(locale || "es", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
};

export function SidebarRight({
  currency = "COP",
  locale,
  cashRegisterId,
  storeId,
  sessionId,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  currency?: string;
  locale?: string;
  cashRegisterId: string;
  storeId: string;
  sessionId: string;
}) {
  const { items, subtotal, tax, total, updateQuantity, removeItem } =
    useCartStore();
  const isClient = useClientReady(); // ✅ Detectamos cliente

  const [openSaleModal, setOpenSaleModal] = React.useState(false);

  // 🧠 Si aún no está montado el cliente → mostramos un loading placeholder
  if (!isClient) {
    return (
      <Sidebar
        className="sticky top-0 hidden h-svh border-l lg:flex"
        {...props}
      >
        <SidebarHeader className="border-b px-4 py-3">
          <h2 className="text-lg font-semibold">🧾 Facturar</h2>
        </SidebarHeader>
        <SidebarContent className="flex-1 flex items-center justify-center text-muted-foreground">
          <p>Cargando productos...</p>
        </SidebarContent>
        <SidebarFooter className="p-4 space-y-2 border-t text-muted-foreground">
          <SidebarSeparator />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Productos:</span>
              <span className="numeric">0</span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="numeric">$0.00</span>
            </div>
            <div className="flex justify-between">
              <span>IVA:</span>
              <span className="numeric">$0.00</span>
            </div>
            <SidebarSeparator />
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="numeric">$0.00</span>
            </div>
          </div>

          <Button
            variant="default"
            size="lg"
            disabled
            className="w-full opacity-70"
          >
            <CreditCard className="mr-2 h-5 w-5" />
            Procesar Venta — $0.00
          </Button>
        </SidebarFooter>
      </Sidebar>
    );
  }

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
          {items[cashRegisterId]?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No hay productos agregados</p>
              <p className="text-sm">Selecciona productos para facturar</p>
            </div>
          ) : (
            items[cashRegisterId]?.map((item) => (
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
                    onClick={() => removeItem(cashRegisterId, item.id)}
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
                  <span className="numeric font-medium">
                    {formatCurrency(item.price, currency, locale)}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground flex justify-between items-center">
                  <span>IVA ({item.tax?.toFixed(0)}%):</span>
                  <span className="numeric">
                    +{" "}
                    {formatCurrency(
                      item.price * (item.tax / 100),
                      currency,
                      locale
                    )}
                  </span>
                </div>

                {/* ➕ Controles de cantidad */}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updateQuantity(
                          cashRegisterId,
                          item.id,
                          item.quantity - 1
                        )
                      }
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
                      onClick={() =>
                        updateQuantity(
                          cashRegisterId,
                          item.id,
                          item.quantity + 1
                        )
                      }
                      className="h-6 w-6 p-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <span className="numeric font-semibold text-base">
                    {formatCurrency(
                      item.price * item.quantity +
                        item.price * (item.tax / 100) * item.quantity,
                      currency,
                      locale
                    )}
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
            <span>
              {items[cashRegisterId]?.length === 1 ? "Producto" : "Productos"}:
            </span>
            <span className="numeric">{items[cashRegisterId]?.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span className="numeric">
              {formatCurrency(subtotal(cashRegisterId), currency, locale)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>IVA:</span>
            <span className="numeric">
              {formatCurrency(tax(cashRegisterId), currency, locale)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Descuento:</span>
            <span className="numeric">
              {formatCurrency(0, currency, locale)}
            </span>
          </div>
          <SidebarSeparator />
          <div className="flex justify-between text-lg font-bold">
            <span>Total:</span>
            <span className="numeric">
              {formatCurrency(total(cashRegisterId), currency, locale)}
            </span>
          </div>
        </div>

        <Button
          variant="default"
          size="lg"
          disabled={items[cashRegisterId]?.length === 0}
          onClick={() => setOpenSaleModal(true)}
        >
          <CreditCard className="mr-2 h-5 w-5" />
          Procesar Venta —{" "}
          <span className="numeric">
            {formatCurrency(total(cashRegisterId), currency, locale)}
          </span>
        </Button>
        <CreateSaleModal
          open={openSaleModal}
          onClose={() => setOpenSaleModal(false)}
          storeId={storeId}
          cashRegisterId={cashRegisterId}
          sessionId={sessionId}
          currency={currency}
          locale={locale}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
