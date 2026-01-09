"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  IconPlus,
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
import { Separator } from "@/components/ui/separator";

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
  onAddToCart: (selectedPrice: number) => void;
  storeId: string;
  cashRegisterId: string;
  requirePin: boolean;
  storeCountry: CountryCode;
}

type PriceLevel = "primary" | "secondary" | "tertiary";

function resolvePrice(product: Product, level: PriceLevel) {
  if (level === "secondary" && product.secondary_price != null)
    return product.secondary_price;
  if (level === "tertiary" && product.tertiary_price != null)
    return product.tertiary_price;
  return product.price;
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
  const [priceLevel, setPriceLevel] = useState<PriceLevel>("primary");
  const [openStockModal, setOpenStockModal] = useState(false);

  const activePrice = resolvePrice(product, priceLevel);
  const isOutOfStock = currentStock !== undefined && currentStock === 0;
  const isLowStock =
    currentStock !== undefined && currentStock > 0 && currentStock < 10;

  const hasAltPrices =
    product.secondary_price != null || product.tertiary_price != null;

  return (
    <div
      className={cn(
        "relative flex p-3 flex-col rounded-xl border bg-card",
        isOutOfStock && "opacity-70"
      )}
    >
      {/* Content */}
      <div className="p-4 flex overflow-hidden flex-col gap-4 flex-1">
        {/* Header */}
        <div className="flex gap-3">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              width={85}
              height={85}
              className="rounded-lg border object-cover"
            />
          ) : (
            <div className="h-[85px] w-[85px] rounded-lg bg-muted flex items-center justify-center">
              <IconTag className="h-6 w-6 text-muted-foreground" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 className="font-medium leading-tight line-clamp-2">
              {product.name}
            </h3>

            <div className="mt-1  inline-flex truncate items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              <IconBarcode className="h-3 w-3" />
              <span className="font-mono w-full overflow-hidden truncate line-clamp-1">
                {product.barcode ?? t("labels.noBarcode")}
              </span>
            </div>
            {typeof currentStock === "number" && (
              <div className=" right-3 top-3 z-10">
                {isOutOfStock && (
                  <Badge variant="destructive">{t("labels.outOfStock")}</Badge>
                )}
                {isLowStock && !isOutOfStock && (
                  <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400">
                    {t("labels.lowStock")} {currentStock}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Price */}
        <div className="h-full">
          <div className="text-2xl font-bold text-start w-full flex items-start justify-start numeric leading-none">
            {formatMoneyDisplay(activePrice, storeCountry)}
          </div>
          <div className="text-xs text-muted-foreground">
            {t("labels.taxIncluded", { tax: product.tax })}
          </div>

          {/* Price levels */}
          {hasAltPrices ? (
            <div className="mt-2 inline-flex rounded-lg border p-1 gap-1">
              {["primary", "secondary", "tertiary"].map((level) => {
                if (level === "secondary" && product.secondary_price == null)
                  return null;
                if (level === "tertiary" && product.tertiary_price == null)
                  return null;

                return (
                  <button
                    key={level}
                    onClick={() => setPriceLevel(level as PriceLevel)}
                    className={cn(
                      "px-3 py-1 text-xs rounded-md transition",
                      priceLevel === level
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {level === "primary"
                      ? "P1"
                      : level === "secondary"
                        ? "P2"
                        : "P3"}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
        <Separator />
      </div>

      {/* Action */}
      <div className="p-4 pt-0">
        {isOutOfStock ? (
          <Button
            variant="secondary"
            className="w-full gap-2"
            onClick={() => setOpenStockModal(true)}
          >
            <IconPackages className="h-4 w-4" />
            {t("buttons.addStock")}
          </Button>
        ) : (
          <Button
            size="lg"
            className="w-full gap-2 font-semibold"
            onClick={() => onAddToCart(activePrice)}
          >
            <IconPlus className="h-4 w-4" />
            {t("buttons.addToCart")}
          </Button>
        )}
      </div>

      {/* Stock modal */}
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
