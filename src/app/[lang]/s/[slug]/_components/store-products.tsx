"use client";

import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { getPublicStoreProductsAction } from "@features/stores";
import { IconPhoto } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "@/hooks/use-media-query";
import Image from "next/image";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";

type StoreProductsProps = {
  slug: string;
  currencyCode?: string | null;
};

function ProductCard({
  product,
  formatPrice,
}: {
  product: { id: string; name: string; image_url?: string | null; price: number };
  formatPrice: (price: number) => string;
}) {
  return (
    <figure className="w-full">
      <div className="overflow-hidden rounded-xl bg-secondary">
        {product.image_url ? (
          <div className="relative aspect-square w-full">
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover"
              sizes="160px"
              unoptimized={shouldBypassNextImageOptimization(product.image_url)}
            />
          </div>
        ) : (
          <div className="flex aspect-square w-full items-center justify-center bg-muted">
            <IconPhoto className="h-8 w-8 text-muted-foreground/40" />
          </div>
        )}
      </div>
      <figcaption className="pt-2 space-y-0.5 px-0.5">
        <p className="text-sm font-medium line-clamp-2 whitespace-normal">
          {product.name}
        </p>
        <p className="text-sm font-semibold text-primary">
          {formatPrice(product.price)}
        </p>
      </figcaption>
    </figure>
  );
}

export function StoreProducts({ slug, currencyCode }: StoreProductsProps) {
  const { t } = useTranslation("app-public-store");
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const { data, isLoading } = useQuery({
    queryKey: ["public-store-products", slug],
    queryFn: async () => {
      const result = await getPublicStoreProductsAction({
        slug,
        search: null,
        limit: 10,
        offset: 0,
      });
      return result.data ?? [];
    },
  });

  const products = data ?? [];

  const formatPrice = (price: number) => {
    if (!currencyCode) return price.toLocaleString();
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (isLoading) {
    return (
      <div className="flex space-x-4 p-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="shrink-0 w-40 space-y-2">
            <Skeleton className="aspect-square w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <IconPhoto className="mb-3 h-12 w-12 text-muted-foreground/40" />
        <p className="font-medium">{t("products.empty.title")}</p>
        <p className="text-sm text-muted-foreground">
          {t("products.empty.description")}
        </p>
      </div>
    );
  }

  if (isDesktop) {
    return (
      <Carousel
        opts={{ align: "start", dragFree: true, slidesToScroll: 3 }}
        className="w-full"
      >
        <CarouselContent className="-ml-3">
          {products.map((product) => (
            <CarouselItem key={product.id} className="pl-3 basis-40">
              <ProductCard product={product} formatPrice={formatPrice} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-4" />
        <CarouselNext className="-right-4" />
      </Carousel>
    );
  }

  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex w-max space-x-4 p-1">
        {products.map((product) => (
          <div key={product.id} className="shrink-0 w-40">
            <ProductCard product={product} formatPrice={formatPrice} />
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
