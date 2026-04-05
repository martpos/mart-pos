"use client";

import Image from "next/image";
import { IconMinus, IconPhoto, IconPlus } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { formatCurrency } from "./catalog-whatsapp-util";
import type { useSlugCart } from "./catalog-cart-store";

type CatalogProductCardProps = {
  product: {
    id: string;
    name: string;
    price: number;
    image_url?: string | null;
  };
  currencyCode?: string | null;
  cart: ReturnType<typeof useSlugCart>;
};

export function CatalogProductCard({
  product,
  currencyCode,
  cart,
}: CatalogProductCardProps) {
  const qty = cart.getQty(product.id);
  const inCart = qty > 0;

  const handleAdd = () =>
    cart.addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });

  return (
    <figure className="flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden rounded-xl bg-muted aspect-square w-full">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
            unoptimized={shouldBypassNextImageOptimization(product.image_url)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <IconPhoto className="h-8 w-8 text-muted-foreground/40" />
          </div>
        )}
      </div>

      {/* Info */}
      <figcaption className="flex flex-col gap-2 pt-2 px-0.5">
        <div className="flex-1 space-y-0.5">
          <p className="text-sm font-medium line-clamp-2 leading-snug">
            {product.name}
          </p>
          <p className="text-sm font-semibold text-primary">
            {formatCurrency(product.price, currencyCode)}
          </p>
        </div>

        {/* Add / Qty controls */}
        {inCart ? (
          <div className="flex items-center justify-between rounded-lg border bg-background px-1 py-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              onClick={() => cart.updateQty(product.id, qty - 1)}
              aria-label="Quitar uno"
            >
              <IconMinus className="h-3.5 w-3.5" />
            </Button>
            <span className="min-w-[1.5rem] text-center text-sm font-semibold tabular-nums">
              {qty}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              onClick={handleAdd}
              aria-label="Agregar uno más"
            >
              <IconPlus className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="w-full h-8 text-xs"
            onClick={handleAdd}
          >
            Agregar
          </Button>
        )}
      </figcaption>
    </figure>
  );
}
