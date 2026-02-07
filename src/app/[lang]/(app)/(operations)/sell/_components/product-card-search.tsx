"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  IconPlus,
  IconBarcode,
  IconPackages,
  IconTag,
  IconLoader,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { formatMoneyDisplay } from "@/lib/money";
import { CountryCode } from "@/lib/country-config";
import { Separator } from "@/components/ui/separator";
import { Product } from "@/pos/hooks/use-products";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useProductStock } from "@/pos/hooks/use-product-stock";
import { toast } from "sonner";
import { usePOSSearchStore } from "@/pos/hooks/use-pos-search-store";

interface ProductCardProps {
  product: Product;
  onAddToCart: (selectedPrice: number) => void;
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

export function ProductCardSearch({
  product,
  onAddToCart,
  storeCountry,
}: ProductCardProps) {
  const { t } = useTranslation("checkout", { keyPrefix: "productCard" });
  const { addStock, isPending } = useProductStock();
  const { updateSearchProduct } = usePOSSearchStore();

  const [currentStock, setCurrentStock] = useState<number | undefined>(
    product.on_hand,
  );
  const [priceLevel, setPriceLevel] = useState<PriceLevel>("primary");
  const [openStockModal, setOpenStockModal] = useState(false);
  const [qtyValue, setQtyValue] = useState("1");

  const activePrice = resolvePrice(product, priceLevel);
  const isNegativeStock = currentStock !== undefined && currentStock < 0;
  const isOutOfStock =
    currentStock !== undefined && (currentStock === 0 || currentStock < 0);
  const isLowStock =
    currentStock !== undefined && currentStock > 0 && currentStock < 10;

  const hasAltPrices =
    product.secondary_price != null || product.tertiary_price != null;

  useEffect(() => {
    setCurrentStock(product.on_hand);
  }, [product.id, product.on_hand]);

  useEffect(() => {
    if (openStockModal) {
      setQtyValue("1");
    }
  }, [openStockModal]);

  const handleAddStock = async () => {
    const qty = Number(qtyValue);

    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error("La cantidad debe ser mayor a 0");
      return;
    }

    if (qty > 10) {
      toast.error("La cantidad máxima es 10");
      return;
    }

    const cost =
      product.cost_price != null && Number.isFinite(product.cost_price)
        ? product.cost_price
        : 0;
    const expirationDate = product.has_expiration
      ? new Date().toISOString()
      : null;

    const prevStock = currentStock ?? product.on_hand;
    const nextStock = prevStock + qty;

    setCurrentStock(nextStock);
    updateSearchProduct(product.id, { on_hand: nextStock });

    const result = await addStock({
      productId: product.id,
      qty,
      cost,
      expirationDate,
    });

    if (result.success) {
      setOpenStockModal(false);
      return;
    }

    setCurrentStock(prevStock);
    updateSearchProduct(product.id, { on_hand: prevStock });
  };

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl border bg-card transition",
        isOutOfStock && "opacity-70",
      )}
    >
      <div className="p-4 flex flex-col gap-4 flex-1">
        <div className="flex gap-3">
          <div className="relative h-20 w-20 shrink-0 rounded-xl border bg-muted/40 overflow-hidden">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <IconTag className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="leading-tight line-clamp-2">{product.name}</h3>
              {typeof currentStock === "number" && (
                <div className="shrink-0">
                  {isNegativeStock && (
                    <Badge variant="destructive">
                      Stock negativo ({currentStock.toLocaleString()})
                    </Badge>
                  )}
                  {!isNegativeStock && isOutOfStock && (
                    <Badge variant="destructive">
                      {t("labels.outOfStock")}
                    </Badge>
                  )}
                  {isLowStock && !isOutOfStock && !isNegativeStock && (
                    <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400">
                      {t("labels.lowStock")} {currentStock.toLocaleString()}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground">
              <IconBarcode className="h-3 w-3" />
              <span className="font-mono truncate max-w-[180px]">
                {product.barcode ?? t("labels.noBarcode")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-2xl font-bold leading-none tracking-tight">
              {formatMoneyDisplay(activePrice, storeCountry)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {t("labels.taxIncluded", { tax: product.tax })}
            </div>
          </div>

          {hasAltPrices ? (
            <div className="inline-flex rounded-xl border bg-background p-1 gap-1">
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
                      "px-2.5 py-1 text-[11px] rounded-lg transition",
                      priceLevel === level
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted",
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

        {isOutOfStock ? (
          <Button
            variant="secondary"
            className="w-full gap-2"
            onClick={() => setOpenStockModal(true)}
          >
            <IconPackages className="h-4 w-4" />
            Agregar stock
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

      <Dialog open={openStockModal} onOpenChange={setOpenStockModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Agregar Stock</DialogTitle>
            <DialogDescription>
              Incrementar inventario para:{" "}
              <span className="text-foreground">{product.name}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Cantidad</div>
              <Input
                type="number"
                min="1"
                max="10"
                value={qtyValue}
                onChange={(e) => setQtyValue(e.target.value)}
              />
              <div className="text-[11px] text-muted-foreground">
                Máximo 10 unidades
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setOpenStockModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddStock} disabled={isPending}>
              {isPending ? (
                <>
                  <IconLoader className="h-4 w-4 animate-spin mr-2" />
                  Guardando...
                </>
              ) : (
                "Confirmar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
