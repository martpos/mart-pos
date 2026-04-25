"use client";
import { usePOSSearchStore } from "@features/pos";
import { useCartStore } from "@features/pos";
import { ProductCardSearch } from "./_components/product-card-search";
import { buildSellableKey, type SellableProduct } from "@features/inventory";
import { useStore } from "@features/stores";
import { CountryCode } from "@/lib/geo/country-config";
import { useCashRegisterStore } from "@features/cash-registers";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";
import { IconBarcode, IconSearch } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useMemo, useState } from "react";
import {
  buildSellCartItem,
  BulkCartQuantityDialog,
} from "./_components/bulk-cart-quantity-dialog";

function expandSellPageProducts(products: SellableProduct[]): SellableProduct[] {
  const expanded = products.flatMap((product) => {
    const items: SellableProduct[] = [product];

    if (
      (product.product_kind === "unit" ||
        product.product_kind === "presentation") &&
      product.presentations.length > 0
    ) {
      items.push(
        ...product.presentations
          .filter((presentation) => presentation.is_active !== false)
          .map((presentation) => ({
            ...product,
            sellable_id: presentation.id,
            sellable_type: "presentation" as const,
            presentation_id: presentation.id,
            sale_unit_label: "unit",
            unit_factor: presentation.unit_factor,
            image_url: presentation.image_url ?? product.image_url,
            price: presentation.price ?? product.price,
            secondary_price:
              presentation.secondary_price ?? product.secondary_price,
            tertiary_price:
              presentation.tertiary_price ?? product.tertiary_price,
            sku: presentation.sku ?? product.sku,
            barcode: presentation.barcode ?? product.barcode,
            sellable_key: buildSellableKey({
              sellable_id: presentation.id,
              sellable_type: "presentation",
              presentation_id: presentation.id,
            }),
          })),
      );
    }

    if (product.product_kind === "variant" && product.variant_children.length > 0) {
      items.push(
        ...product.variant_children
          .filter(
            (child) =>
              !child.is_deleted &&
              child.is_sellable &&
              child.status === "active",
          )
          .map((child) => ({
            ...child,
            sellable_id: child.id,
            sellable_type: "product" as const,
            presentation_id: null,
            sale_unit_label: "unit",
            unit_factor: 1,
            sellable_key: buildSellableKey({
              sellable_id: child.id,
              sellable_type: "product",
              presentation_id: null,
            }),
          })),
      );
    }

    return items;
  });

  return Array.from(
    new Map(expanded.map((product) => [product.sellable_key, product])).values(),
  );
}

export default function POSPage() {
  const { t } = useTranslation("app-sell");
  const {
    searchQuery,
    searchResults,
    isSearching,
    searchMode,
    isRemotePending,
  } = usePOSSearchStore();
  const { addItem } = useCartStore();
  const { selectedRegister } = useCashRegisterStore();
  const { activeStore } = useStore();
  const [pendingBulkSelection, setPendingBulkSelection] = useState<{
    product: SellableProduct;
    selectedPrice: number;
  } | null>(null);
  const visibleResults = useMemo(
    () => expandSellPageProducts(searchResults),
    [searchResults],
  );

  const handleAdd = (product: SellableProduct, selectedPrice: number) => {
    if (!selectedRegister) return;
    if (product.product_kind === "bulk") {
      setPendingBulkSelection({ product, selectedPrice });
      return;
    }
    addItem(selectedRegister.id, buildSellCartItem(product, selectedPrice));
  };

  if (!searchQuery.trim() && !isSearching && !isRemotePending) {
    return (
      <div className="flex-1 h-full flex justify-center items-center px-6">
        <Empty className="max-w-md mx-auto text-center">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {searchMode === "scan" ? (
                <IconBarcode className="text-muted-foreground/50" />
              ) : (
                <IconSearch className="text-muted-foreground/50" />
              )}
            </EmptyMedia>
            <EmptyDescription>
              {searchMode === "scan" ? t("empty.scan") : t("empty.search")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  if (!isSearching && !isRemotePending && visibleResults.length === 0) {
    return (
      <div className="flex-1 h-full flex justify-center items-center px-6">
        <Empty className="max-w-md mx-auto text-center">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconSearch className="text-muted-foreground/50" />
            </EmptyMedia>
            <EmptyDescription>
              {t("empty.noResults", { query: searchQuery })}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  const storeCountry =
    ((activeStore as any)?.country as CountryCode) ?? ("US" as CountryCode);

  return (
    <>
      {isRemotePending && visibleResults.length === 0 && (
        <div className="p-4 pt-5 grid grid-cols-1 min-[900px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-md border border-border/60 bg-card p-4 animate-pulse"
            >
              <div className="aspect-square w-full rounded-lg bg-muted/60" />
              <div className="mt-3 h-3 w-3/4 rounded bg-muted/60" />
              <div className="mt-2 h-2 w-1/2 rounded bg-muted/60" />
              <div className="mt-4 h-4 w-1/3 rounded bg-muted/60" />
            </div>
          ))}
        </div>
      )}
      <div className="p-4 pt-5 grid grid-cols-2 min-[900px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {visibleResults.map((product) => (
          <ProductCardSearch
            key={product.sellable_key}
            product={product}
            onAddToCart={(selectedPrice) => handleAdd(product, selectedPrice)}
            storeCountry={storeCountry}
          />
        ))}
      </div>
      <BulkCartQuantityDialog
        open={pendingBulkSelection !== null}
        product={pendingBulkSelection?.product ?? null}
        selectedPrice={pendingBulkSelection?.selectedPrice ?? null}
        storeCountry={storeCountry}
        onOpenChange={(open) => {
          if (!open) setPendingBulkSelection(null);
        }}
        onConfirm={({ product, selectedPrice, quantity }) => {
          if (!selectedRegister) return;
          addItem(
            selectedRegister.id,
            buildSellCartItem(product, selectedPrice, quantity),
          );
          setPendingBulkSelection(null);
        }}
      />
    </>
  );
}
