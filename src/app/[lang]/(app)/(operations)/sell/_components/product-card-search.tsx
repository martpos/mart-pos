"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { IconTag, IconLoader } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { formatMoneyDisplay } from "@/lib/finance/money";
import { CountryCode } from "@/lib/geo/country-config";
import { type SellableProduct } from "@features/inventory";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useProductStock } from "@features/inventory";
import { toast } from "sonner";
import { usePOSSearchStore } from "@features/pos";
import { useStore } from "@features/stores";
import { useActiveStoreEnvironment } from "@features/stores";
import { usePOSStockSync, type PendingStockUpdate } from "@features/inventory";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";

interface ProductCardProps {
  product: SellableProduct;
  onAddToCart: (selectedPrice: number) => void;
  storeCountry: CountryCode;
}

type PriceLevel = "primary" | "secondary" | "tertiary";

function resolvePrice(product: SellableProduct, level: PriceLevel) {
  if (level === "secondary" && product.secondary_price != null)
    return product.secondary_price;
  if (level === "tertiary" && product.tertiary_price != null)
    return product.tertiary_price;
  return product.price;
}

function getPresentationDisplayName(product: SellableProduct) {
  if (product.sellable_type !== "presentation") return product.name;

  const label = product.sale_unit_label?.trim();
  const factor = product.unit_factor > 0 ? product.unit_factor : 1;
  if (!label) return product.name;

  return `${label} x ${factor}`;
}

function getProductMetaLabel(product: SellableProduct, fallback: string) {
  if (product.sellable_type === "presentation") {
    return "";
  }

  return product.sale_unit_label || product.barcode || fallback;
}

export const ProductCardSearch = memo(function ProductCardSearch({
  product,
  onAddToCart,
  storeCountry,
}: ProductCardProps) {
  const { t } = useTranslation("app-sell");
  const { activeStore } = useStore();
  const { environment } = useActiveStoreEnvironment(activeStore?.id);
  const { addStock, isPending } = useProductStock();
  const { updateSearchProduct } = usePOSSearchStore();
  const pendingList = usePOSStockSync(
    (state) => state.pending,
  ) as PendingStockUpdate[];
  const pendingForProduct = useMemo(
    () =>
      pendingList.filter(
        (p) => p.productId === product.id && p.environment === environment,
      ),
    [environment, pendingList, product.id],
  );
  const retryPending = usePOSStockSync((state) => state.syncPending);

  const [currentStock, setCurrentStock] = useState<number | undefined>(
    product.on_hand,
  );
  const [priceLevel, setPriceLevel] = useState<PriceLevel>("primary");
  const [openStockModal, setOpenStockModal] = useState(false);
  const [qtyValue, setQtyValue] = useState("");
  const lastModalCloseAt = useRef(0);

  const activePrice = resolvePrice(product, priceLevel);
  const hasInventory = product.tracks_inventory;
  const displayName = getPresentationDisplayName(product);
  const isNegativeStock =
    hasInventory && currentStock !== undefined && currentStock < 0;
  const isOutOfStock =
    hasInventory &&
    currentStock !== undefined &&
    (currentStock === 0 || currentStock < 0);

  const hasAltPrices =
    product.secondary_price != null || product.tertiary_price != null;
  const isPresentation = product.sellable_type === "presentation";
  const isVariantChild = product.product_kind === "variant_child";

  useEffect(() => {
    setCurrentStock(product.on_hand);
  }, [product.id, product.on_hand]);

  useEffect(() => {
    if (openStockModal) {
      setQtyValue("");
    }
  }, [openStockModal]);

  const handleAddStock = async () => {
    const qty = Number(qtyValue);

    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error(t("productCard.errors.qtyGreaterThanZero"));
      return;
    }

    if (qty > 10) {
      toast.error(t("productCard.errors.maxQty"));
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
      product,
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

  const handleCardClick = () => {
    if (openStockModal) {
      return;
    }

    if (Date.now() - lastModalCloseAt.current < 250) {
      return;
    }

    if (hasInventory && isOutOfStock) {
      setOpenStockModal(true);
      return;
    }

    onAddToCart(activePrice);
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col rounded-xl border border-border/60 bg-card cursor-pointer transition-colors duration-200",
        "hover:border-border/90 hover:bg-muted/20",
        "active:bg-muted/30",
        "focus-visible:outline-none select-none focus-visible:ring-2 focus-visible:ring-primary/40",
        openStockModal && "pointer-events-none",
      )}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleCardClick();
        }
      }}
    >
      <div className="px-2 pt-2 pb-1 flex flex-col gap-0 flex-1">
        <div className="flex flex-col items-center text-center gap-3">
          <div
            className={cn(
              "relative aspect-square w-full rounded-lg overflow-hidden",
              "bg-linear-to-br from-muted/50 to-background",
              {
                "bg-muted": !product.image_url,
              },
            )}
          >
            {product.image_url ? (
              <>
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-cover transition-all overflow-hidden rounded-xl group-hover:"
                  unoptimized={shouldBypassNextImageOptimization(
                    product.image_url,
                  )}
                />
              </>
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <IconTag className="size-6! text-muted-foreground/10" />
              </div>
            )}

            {typeof currentStock === "number" && (
              <div className="absolute inset-x-0 top-0 p-2 flex flex-wrap gap-1.5">
                {isNegativeStock && (
                  <Badge
                    variant="destructive"
                    className="bg-destructive text-[10px] px-2 py-0.5"
                  >
                    {t("productCard.badges.negativeStock", {
                      count: currentStock,
                    })}
                  </Badge>
                )}
                {!isNegativeStock && isOutOfStock && (
                  <Badge
                    variant="destructive"
                    className="bg-destructive text-[10px] px-2 py-0.5"
                  >
                    {t("productCard.badges.outOfStock")}
                  </Badge>
                )}

                {pendingForProduct.length > 0 && (
                  <Badge className="bg-blue-600 text-white text-[10px] px-2 py-0.5">
                    {t("productCard.badges.stockInQueue", {
                      count: pendingForProduct.length,
                    })}
                  </Badge>
                )}
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0">
              {product.image_url ? (
                <div className="absolute rounded-lg w-full inset-x-0 bottom-0 h-full bg-linear-to-t from-card from-40% dark:via-card/95 via-55% via-card/50 to-transparent" />
              ) : (
                <div className="absolute w-full inset-x-0 bottom-0 h-full bg-linear-to-t from-card dark:via-card/80 via-card group-hover:via-card/60 to-transparent" />
              )}
              <div className="relative h-28 md:h-32 flex flex-col justify-end p-3 text-left text-foreground">
                {(isPresentation || isVariantChild) && (
                  <div className="mb-1 flex flex-wrap gap-1">
                    {isPresentation ? (
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-2 py-0.5"
                      >
                        Presentación
                      </Badge>
                    ) : null}
                    {isVariantChild ? (
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-2 py-0.5"
                      >
                        Variante
                      </Badge>
                    ) : null}
                  </div>
                )}
                <h3 className="text-sm font-medium leading-tight line-clamp-2">
                  {displayName}
                </h3>
                {product.parent_product_name || isPresentation ? (
                  <span className="mt-1 text-[11px] text-muted-foreground truncate">
                    {product.parent_product_name ?? product.name}
                  </span>
                ) : null}
                <div className="mt-1 flex items-center justify-between gap-2">
                  {getProductMetaLabel(product, t("productCard.noCode")) ? (
                    <span className="text-[11px] text-muted-foreground truncate">
                      {getProductMetaLabel(product, t("productCard.noCode"))}
                    </span>
                  ) : null}
                  {hasAltPrices ? (
                    <div className="inline-flex rounded-md border border-border/50 bg-background/80 p-0.5 gap-1">
                      {["primary", "secondary", "tertiary"].map((level) => {
                        if (
                          level === "secondary" &&
                          product.secondary_price == null
                        )
                          return null;
                        if (
                          level === "tertiary" &&
                          product.tertiary_price == null
                        )
                          return null;

                        return (
                          <Button
                            key={level}
                            onClick={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                              setPriceLevel(level as PriceLevel);
                            }}
                            size={"xs"}
                            variant={
                              priceLevel === level ? "default" : "secondary"
                            }
                            className={cn("cursor-pointer transition-colors")}
                            onPointerDown={(event) => event.stopPropagation()}
                            aria-pressed={priceLevel === level}
                          >
                            {level === "primary"
                              ? "P1"
                              : level === "secondary"
                                ? "P2"
                                : "P3"}
                          </Button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3 px-2">
          <div className="flex select-text items-end justify-between gap-3">
            <div className="text-md font-bold  leading-none tracking-tight">
              {formatMoneyDisplay(activePrice, storeCountry)}
            </div>
          </div>

          {isOutOfStock ? (
            <div className="space-y-2">
              {pendingForProduct.length > 0 && (
                <Button
                  variant="default"
                  className="w-full"
                  size="lg"
                  onClick={(event) => {
                    event.stopPropagation();
                    retryPending(product.id);
                  }}
                >
                  {t("productCard.actions.retrySync")}
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {pendingForProduct.length > 0 && (
                <Button
                  variant="default"
                  className="w-full"
                  size="lg"
                  onClick={(event) => {
                    event.stopPropagation();
                    retryPending(product.id);
                  }}
                >
                  {t("productCard.actions.retrySync")}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <Dialog open={openStockModal} onOpenChange={setOpenStockModal}>
        <DialogContent
          className="sm:max-w-md"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
          onPointerDownOutside={(event) => {
            event.preventDefault();
            event.stopPropagation();
            lastModalCloseAt.current = Date.now();
            setOpenStockModal(false);
          }}
          onInteractOutside={(event) => {
            event.preventDefault();
            event.stopPropagation();
            lastModalCloseAt.current = Date.now();
            setOpenStockModal(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("productCard.stockModal.title")}</DialogTitle>
            <DialogDescription>
              {t("productCard.stockModal.description")}{" "}
              <span className="text-foreground">{product.name}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("productCard.stockModal.quantity")}
              </div>
              <Input
                type="number"
                min="1"
                max="10"
                value={qtyValue}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  if (raw.length <= 2) setQtyValue(raw);
                }}
              />
              <div className="text-[11px] text-muted-foreground">
                {t("productCard.stockModal.maxUnits")}
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button
              variant="outline"
              onClick={(event) => {
                event.stopPropagation();
                lastModalCloseAt.current = Date.now();
                setOpenStockModal(false);
              }}
            >
              {t("actions.cancel")}
            </Button>
            <Button onClick={handleAddStock} disabled={isPending}>
              {isPending ? (
                <>
                  <IconLoader className="h-4 w-4 animate-spin mr-2" />
                  {t("productCard.stockModal.saving")}
                </>
              ) : (
                t("actions.confirm")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
});
