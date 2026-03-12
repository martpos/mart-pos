"use client";
import { usePOSSearchStore } from "@/hooks/pos/use-pos-search-store";
import { useCartStore } from "@/hooks/pos/use-cart-checkout";
import { ProductCardSearch } from "./_components/product-card-search";
import { Product } from "@/hooks/pos/use-products";
import { useStore } from "@/hooks/pos/use-stores";
import { CountryCode } from "@/lib/geo/country-config";
import { useCashRegisterStore } from "@/hooks/pos/use-cash-register-store";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";
import { IconBarcode, IconSearch } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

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

  const toCartItem = (product: Product, selectedPrice: number) => ({
    id: product.id,
    name: product.name,
    sku: product.sku ?? "",
    price: selectedPrice,
    original_price: selectedPrice,
    cost: product.cost_price ?? null,
    tax: product.tax,
    barcode: product.barcode ?? "",
    category: product.category_name ?? "",
    quantity: 1,
    on_hand: product.on_hand,
    secondary_price: product.secondary_price ?? null,
    tertiary_price: product.tertiary_price ?? null,
    image_url: product.image_url ?? null,
    expiration_date: "",
    has_expiration: product.has_expiration ?? false,
    last_updated: new Date().toISOString(),
  });

  const handleAdd = (product: Product, selectedPrice: number) => {
    if (!selectedRegister) return;
    addItem(selectedRegister.id, toCartItem(product, selectedPrice));
  };

  const uniqueResults = Array.from(
    new Map(searchResults.map((p) => [p.id, p])).values(),
  );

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
              {searchMode === "scan"
                ? t("empty.scan")
                : t("empty.search")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  if (!isSearching && !isRemotePending && uniqueResults.length === 0) {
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
      {isRemotePending && uniqueResults.length === 0 && (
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
      <div className="p-4 pt-5 grid grid-cols-1 min-[900px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {uniqueResults.map((product) => (
          <ProductCardSearch
            key={product.id}
            product={product}
            onAddToCart={(selectedPrice) => handleAdd(product, selectedPrice)}
            storeCountry={storeCountry}
          />
        ))}
      </div>
    </>
  );
}
