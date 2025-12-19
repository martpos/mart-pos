"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  IconPlus,
  IconPackage,
  IconHash,
  IconBarcode,
  IconPackages,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { AddStockModal } from "./add-stock-modal";
import { useTranslation } from "react-i18next";

interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  price: number;
  tax: number;
  stock?: number;
  category?: string;
  expiration_date: string;
  has_expiration: boolean;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: () => void;
  storeId: string;
  cashRegisterId: string;
  requirePin: boolean;
}

export const formatCurrency = (
  value: number,
  currency: string = "USD",
  locale?: string
) => {
  try {
    return new Intl.NumberFormat(locale || "es", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${value.toFixed(2)}`;
  }
};

export function ProductCard({
  product,
  onAddToCart,
  storeId,
  cashRegisterId,
  requirePin,
}: ProductCardProps) {
  const { t } = useTranslation("checkout", { keyPrefix: "productCard" });

  const [currentStock, setCurrentStock] = useState<number | undefined>(
    product.stock
  );
  const isOutOfStock = currentStock !== undefined && Number(currentStock) === 0;
  const isLowStock =
    currentStock !== undefined &&
    Number(currentStock) > 0 &&
    Number(currentStock) < 10;

  const [openStockModal, setOpenStockModal] = useState(false);

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border/80 bg-card transition-all duration-300",
        "hover:border-primary/20",
        isOutOfStock && "opacity-70"
      )}
    >
      {typeof currentStock === "number" && (
        <div className="absolute top-3 right-3 z-10">
          {isOutOfStock ? (
            <Badge variant="destructive" className="text-xs font-medium">
              {t("labels.outOfStock")}
            </Badge>
          ) : isLowStock ? (
            <Badge
              variant="secondary"
              className="text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400"
            >
              {t("labels.lowStock")}
            </Badge>
          ) : null}
        </div>
      )}

      <div className="p-5">
        <div className="mb-4">
          <div className="flex items-start gap-3 mb-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <IconPackage className="w-5 h-5 text-primary" />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base text-foreground leading-tight mb-1 line-clamp-2">
                {product.name}
              </h3>

              {product.category && (
                <span className="text-xs text-muted-foreground">
                  {product.category ?? t("labels.noCategory")}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-4 pb-4 border-b border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <IconHash className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="font-mono">
              {product.sku ?? t("labels.noSku")}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <IconBarcode className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="font-mono">
              {product.barcode ?? t("labels.noBarcode")}
            </span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-foreground">
              ${product.price}
            </span>

            <span className="text-xs text-muted-foreground mt-0.5">
              {t("labels.taxIncluded", {
                tax: product.tax,
              })}
            </span>
          </div>

          {isOutOfStock ? (
            <Button
              size="default"
              variant="secondary"
              onClick={() => setOpenStockModal(true)}
            >
              <IconPackages className="w-4 h-4" />
              {t("buttons.addStock")}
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
              <IconPlus className="w-4 h-4" />
              {t("buttons.addToCart")}
            </Button>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {t("labels.available")}
            </span>
            <span
              className={cn(
                "font-medium",
                isLowStock
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-foreground"
              )}
            >
              {t("labels.units", { count: currentStock })}
            </span>
          </div>
        </div>
      </div>

      {isOutOfStock && (
        <AddStockModal
          open={openStockModal}
          onOpenChange={setOpenStockModal}
          product={{
            id: product.id,
            name: product.name,
            has_expiration: product.has_expiration,
            stock: product.stock!,
          }}
          requiredUnits={1}
          storeId={storeId}
          cashRegisterId={cashRegisterId}
          requirePin={requirePin}
          onStockUpdated={(newStock) => setCurrentStock(Number(newStock))}
        />
      )}
    </div>
  );
}
