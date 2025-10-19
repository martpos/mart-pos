"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Package, Hash, Barcode, Boxes } from "lucide-react";
import { cn } from "@/lib/utils";
import { AddStockModal } from "./AddStockModal"; // 👈 asegúrate de tener este modal (ver más abajo)

interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  price: number;
  tax: number;
  stock?: number;
  category?: string;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: () => void;
  // 🧩 Props necesarias para agregar stock
  storeId: string;
  cashRegisterId: string;
  requirePin: boolean; // v_self.requieres_pin_cash_register (desde el contexto de usuario)
}

export function ProductCard({
  product,
  onAddToCart,
  storeId,
  cashRegisterId,
  requirePin,
}: ProductCardProps) {
  // Estado local para reflejar el cambio de stock tras el ajuste
  const [currentStock, setCurrentStock] = useState<number | undefined>(
    product.stock
  );
  const isOutOfStock = currentStock !== undefined && Number(currentStock) === 0;
  const isLowStock =
    currentStock !== undefined &&
    Number(currentStock) > 0 &&
    Number(currentStock) < 10;

  // Control del modal de stock
  const [openStockModal, setOpenStockModal] = useState(false);

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border/80 bg-card transition-all duration-300",
        "hover:border-primary/20",
        isOutOfStock && "opacity-70"
      )}
    >
      {/* Stock Badge */}
      {typeof currentStock === "number" && (
        <div className="absolute top-3 right-3 z-10">
          {isOutOfStock ? (
            <Badge variant="destructive" className="text-xs font-medium">
              Agotado
            </Badge>
          ) : isLowStock ? (
            <Badge
              variant="secondary"
              className="text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400"
            >
              Stock bajo
            </Badge>
          ) : null}
        </div>
      )}

      <div className="p-5">
        {/* Header Section */}
        <div className="mb-4">
          <div className="flex items-start gap-3 mb-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base text-foreground leading-tight mb-1 line-clamp-2">
                {product.name}
              </h3>
              {product.category && (
                <span className="text-xs text-muted-foreground">
                  {product.category ?? "No category"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="space-y-2 mb-4 pb-4 border-b border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Hash className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="font-mono">{product.sku ?? "No sku"}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Barcode className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="font-mono">{product.barcode ?? "No barcode"}</span>
          </div>
        </div>

        {/* Price and Action Section */}
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-foreground">
                ${product.price.toFixed(2)}
              </span>
            </div>
            <span className="text-xs text-muted-foreground mt-0.5">
              IVA {(product.tax * 100).toFixed(0)}% incluido
            </span>
          </div>

          {/* Acción: Agregar al carrito o Agregar stock */}
          {isOutOfStock ? (
            <Button
              size="default"
              variant={"secondary"}
              onClick={() => setOpenStockModal(true)}
            >
              <Boxes className="w-4 h-4" />
              Agregar stock
            </Button>
          ) : (
            <Button
              size="default"
              className={cn(
                "gap-2 font-medium shadow-sm transition-all",
                "group-hover:shadow-md"
              )}
              onClick={() => onAddToCart()}
            >
              <Plus className="w-4 h-4" />
              Agregar
            </Button>
          )}
        </div>

        {/* Stock Indicator */}
        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Disponible</span>
            <span
              className={cn(
                "font-medium",
                isLowStock
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-foreground"
              )}
            >
              {currentStock} unidades
            </span>
          </div>
        </div>
      </div>

      {/* Modal para agregar stock (solo cuando está agotado) */}
      {isOutOfStock && (
        <AddStockModal
          open={openStockModal}
          onOpenChange={setOpenStockModal}
          product={{ id: product.id, name: product.name }}
          storeId={storeId}
          cashRegisterId={cashRegisterId}
          requirePin={requirePin}
          onStockUpdated={(newStock) => setCurrentStock(Number(newStock))}
        />
      )}
    </div>
  );
}
