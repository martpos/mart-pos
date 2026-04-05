"use client";

import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicStoreProductsAction } from "@features/stores";
import { IconPhoto, IconSearch } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import Image from "next/image";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { useDebounce } from "@/hooks/use-debounce";

const PAGE_SIZE = 20;

type AllProductsProps = {
  slug: string;
  currencyCode?: string | null;
};

export function AllProducts({ slug, currencyCode }: AllProductsProps) {
  const { t } = useTranslation("app-public-store");
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [allProducts, setAllProducts] = useState<
    Awaited<ReturnType<typeof getPublicStoreProductsAction>>["data"]
  >([]);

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

  const formatPrice = useCallback(
    (price: number) => {
      if (!currencyCode) return price.toLocaleString();
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: currencyCode,
        minimumFractionDigits: 0,
      }).format(price);
    },
    [currencyCode],
  );

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setOffset(0);
    setAllProducts([]);
  };

  const products = data ?? [];
  const totalCount = products[0]?.total_count ?? 0;
  const hasMore = offset + PAGE_SIZE < totalCount;

  const handleLoadMore = () => {
    setAllProducts((prev) => [...(prev ?? []), ...products]);
    setOffset((prev) => prev + PAGE_SIZE);
  };

  const displayedProducts =
    offset === 0 ? products : [...(allProducts ?? []), ...products];

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9 h-10 shadow-none"
          placeholder={t("products.searchPlaceholder")}
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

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
              <figure key={product.id} className="space-y-2">
                <div className="overflow-hidden rounded-xl bg-secondary">
                  {product.image_url ? (
                    <div className="relative aspect-square w-full">
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                        unoptimized={shouldBypassNextImageOptimization(
                          product.image_url,
                        )}
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center bg-muted">
                      <IconPhoto className="h-8 w-8 text-muted-foreground/40" />
                    </div>
                  )}
                </div>
                <figcaption className="space-y-0.5 px-0.5">
                  <p className="text-sm font-medium line-clamp-2">
                    {product.name}
                  </p>
                  <p className="text-sm font-semibold text-primary">
                    {formatPrice(product.price)}
                  </p>
                </figcaption>
              </figure>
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
  );
}
