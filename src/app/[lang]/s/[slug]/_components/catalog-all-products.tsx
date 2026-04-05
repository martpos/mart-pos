"use client";

import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { IconPhoto, IconSearch, IconX } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useDebounce } from "@/hooks/use-debounce";
import { getPublicStoreProductsAction } from "@features/stores";
import { useSlugCart } from "./catalog-cart-store";
import { CatalogProductCard } from "./catalog-product-card";
import { CatalogCartPanel } from "./catalog-cart-panel";
import { CatalogStickyBar } from "./catalog-sticky-bar";

const PAGE_SIZE = 20;

type CatalogAllProductsProps = {
  slug: string;
  currencyCode?: string | null;
  whatsappUrl?: string | null;
  storeName?: string;
};

export function CatalogAllProducts({
  slug,
  currencyCode,
  whatsappUrl,
  storeName,
}: CatalogAllProductsProps) {
  const { t } = useTranslation("app-public-store");
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [accumulated, setAccumulated] = useState<
    Awaited<ReturnType<typeof getPublicStoreProductsAction>>["data"]
  >([]);
  const [cartOpen, setCartOpen] = useState(false);

  const cart = useSlugCart(slug);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["public-store-all-products", slug, debouncedSearch, offset],
    queryFn: async () => {
      const result = await getPublicStoreProductsAction({
        slug,
        search: debouncedSearch || null,
        limit: PAGE_SIZE,
        offset,
      });
      return result.data ?? [];
    },
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setOffset(0);
    setAccumulated([]);
  }, []);

  const products = data ?? [];
  const totalCount = products.length ?? 0;
  const hasMore = offset + PAGE_SIZE < totalCount;

  const handleLoadMore = () => {
    setAccumulated((prev) => [...(prev ?? []), ...products]);
    setOffset((prev) => prev + PAGE_SIZE);
  };

  const displayedProducts =
    offset === 0 ? products : [...(accumulated ?? []), ...products];

  return (
    <>
      <div className="space-y-4 pb-28">
        {/* Search */}
        <InputGroup>
          <InputGroupAddon>
            <IconSearch className="size-4" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder={t("products.searchPlaceholder")}
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          {/* Right side: result count + clear button — only when there's a query */}
          {debouncedSearch && !isLoading && (
            <InputGroupAddon align="inline-end">
              <span className="text-xs text-muted-foreground tabular-nums">
                {t("products.resultsCount", { count: totalCount })}
              </span>
              <InputGroupButton
                size="icon-xs"
                onClick={() => handleSearchChange("")}
                aria-label="Limpiar búsqueda"
              >
                <IconX className="size-3.5" />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-square w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <IconPhoto className="mb-3 h-12 w-12 text-muted-foreground/40" />
            <p className="font-medium">{t("products.empty.title")}</p>
            <p className="text-sm text-muted-foreground">
              {t("products.empty.description")}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {displayedProducts.map((product) => (
                <CatalogProductCard
                  key={product.id}
                  product={product}
                  currencyCode={currencyCode}
                  cart={cart}
                />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  onClick={handleLoadMore}
                  disabled={isFetching}
                >
                  {t("products.loadMore")}
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Cart panel (Sheet on desktop, Drawer on mobile) */}
      <CatalogCartPanel
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        whatsappUrl={whatsappUrl ?? ""}
        currencyCode={currencyCode}
        storeName={storeName}
      />

      {/* Sticky bottom CTA — hidden automatically when no whatsappUrl */}
      <CatalogStickyBar
        whatsappUrl={whatsappUrl}
        cart={cart}
        currencyCode={currencyCode}
        onOpenCart={() => setCartOpen(true)}
      />
    </>
  );
}
