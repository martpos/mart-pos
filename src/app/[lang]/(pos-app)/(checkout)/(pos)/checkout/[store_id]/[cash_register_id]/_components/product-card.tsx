"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  IconPlus,
  IconHash,
  IconBarcode,
  IconPackages,
  IconTag,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { AddStockModal } from "./add-stock-modal";
import { useTranslation } from "react-i18next";
import { formatMoneyDisplay } from "@/lib/money";
import { CountryCode } from "@/lib/country-config";
import Image from "next/image";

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
  secondary_price: number | null;
  tertiary_price: number | null;
  image_url: string | null;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: () => void;
  storeId: string;
  cashRegisterId: string;
  requirePin: boolean;
  storeCountry: CountryCode;
}

export function ProductCard({
  product,
  onAddToCart,
  storeId,
  cashRegisterId,
  requirePin,
  storeCountry,
}: ProductCardProps) {
  const { t } = useTranslation("checkout", { keyPrefix: "productCard" });

  const [currentStock, setCurrentStock] = useState<number | undefined>(
    product.stock
  );

  const isOutOfStock = currentStock !== undefined && currentStock === 0;
  const isLowStock =
    currentStock !== undefined && currentStock > 0 && currentStock < 10;

  const [openStockModal, setOpenStockModal] = useState(false);

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border/80 bg-card transition-all duration-300",
        "hover:border-primary/20",
        isOutOfStock && "opacity-70"
      )}
    >
      {/* Stock badge */}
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
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-start gap-3 mb-3">
            {product.image_url ? (
              <Image
                height={48}
                width={48}
                src={product.image_url}
                alt={product.image_url}
                className="h-10 w-10 rounded-md border object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-11 w-11 bg-muted rounded-md size-12">
                <IconTag className="h-5 w-5 stroke-[1.5px] text-muted-foreground" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base leading-tight mb-1 line-clamp-2">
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

        {/* SKU / Barcode */}
        <div className="space-y-2 mb-4 pb-4 border-b border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <IconHash className="w-3.5 h-3.5" />
            <span className="font-mono">
              {product.sku ?? t("labels.noSku")}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <IconBarcode className="w-3.5 h-3.5" />
            <span className="font-mono">
              {product.barcode ?? t("labels.noBarcode")}
            </span>
          </div>
        </div>

        {/* Price */}
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-2xl font-bold">
              {formatMoneyDisplay(product.price, storeCountry)}
            </span>

            <span className="text-xs text-muted-foreground mt-0.5">
              {t("labels.taxIncluded", { tax: product.tax })}
            </span>
          </div>

          {isOutOfStock ? (
            <Button variant="secondary" onClick={() => setOpenStockModal(true)}>
              <IconPackages className="w-4 h-4" />
              {t("buttons.addStock")}
            </Button>
          ) : (
            <Button
              className={cn(
                "gap-2 font-medium shadow-sm transition-all",
                "group-hover:shadow-md"
              )}
              onClick={onAddToCart}
            >
              <IconPlus className="w-4 h-4" />
              {t("buttons.addToCart")}
            </Button>
          )}
        </div>

        {/* Available */}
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

      {/* Add stock modal */}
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
