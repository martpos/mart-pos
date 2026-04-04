"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicStoreProductsAction } from "@features/stores";
import { IconPhoto, IconSearch } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import Image from "next/image";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";

const PAGE_LIMIT = 20;

type StoreProductsProps = {
  slug: string;
  currencyCode?: string | null;
};

export function StoreProducts({ slug, currencyCode }: StoreProductsProps) {
  const { t } = useTranslation("app-public-store");
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ["public-store-products", slug, search, offset],
    queryFn: async () => {
      const result = await getPublicStoreProductsAction({
        slug,
        search: search || null,
        limit: PAGE_LIMIT,
        offset,
      });
      return result.data ?? [];
    },
  });

  const products = data ?? [];
  const totalCount = products[0]?.total_count ?? 0;
  const hasPrev = offset > 0;
  const hasNext = offset + PAGE_LIMIT < totalCount;

  const formatPrice = (price: number) => {
    if (!currencyCode) return price.toLocaleString();
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder={t("products.searchPlaceholder")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setOffset(0);
          }}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2 rounded-xl border p-3">
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <IconPhoto className="mb-3 h-12 w-12 text-muted-foreground/40" />
          <p className="font-medium">{t("products.empty.title")}</p>
          <p className="text-sm text-muted-foreground">
            {t("products.empty.description")}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md"
              >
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
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-medium">
                    {product.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-primary">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {(hasPrev || hasNext) && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!hasPrev}
                onClick={() => setOffset(Math.max(0, offset - PAGE_LIMIT))}
              >
                {t("products.previous")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!hasNext}
                onClick={() => setOffset(offset + PAGE_LIMIT)}
              >
                {t("products.next")}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
