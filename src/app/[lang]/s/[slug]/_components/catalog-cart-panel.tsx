"use client";

import Image from "next/image";
import { IconMinus, IconPhoto, IconPlus, IconTrash, IconX } from "@tabler/icons-react";
import { IconBrandWhatsappFilled, IconShoppingBag } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { buildWhatsAppUrl, formatCurrency } from "./catalog-whatsapp-util";
import type { useSlugCart } from "./catalog-cart-store";

type CatalogCartPanelProps = {
  open: boolean;
  onClose: () => void;
  cart: ReturnType<typeof useSlugCart>;
  whatsappUrl: string;
  currencyCode?: string | null;
  storeName?: string;
};

function CartContent({
  cart,
  whatsappUrl,
  currencyCode,
  onClose,
}: Omit<CatalogCartPanelProps, "open">) {
  const handleSendOrder = () => {
    const url = buildWhatsAppUrl(whatsappUrl, cart.items, currencyCode);
    window.open(url, "_blank");
  };

  if (cart.isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
          <IconShoppingBag className="h-7 w-7 text-muted-foreground/60" />
        </div>
        <div className="space-y-1">
          <p className="font-medium text-sm">Tu pedido está vacío</p>
          <p className="text-xs text-muted-foreground">
            Agrega productos para hacer tu pedido por WhatsApp
          </p>
        </div>
        <Button
          className="mt-2 gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white"
          onClick={handleSendOrder}
        >
          <IconBrandWhatsappFilled className="h-4 w-4" />
          Escribir por WhatsApp
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Items list */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
        {cart.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            {/* Thumbnail */}
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
              {item.image_url ? (
                <Image
                  src={item.image_url}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="48px"
                  unoptimized={shouldBypassNextImageOptimization(item.image_url)}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <IconPhoto className="h-4 w-4 text-muted-foreground/40" />
                </div>
              )}
            </div>

            {/* Name + price */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium line-clamp-1">{item.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(item.price, currencyCode)} c/u
              </p>
            </div>

            {/* Qty controls */}
            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => cart.updateQty(item.id, item.quantity - 1)}
                aria-label="Quitar uno"
              >
                {item.quantity === 1 ? (
                  <IconTrash className="h-3 w-3 text-muted-foreground" />
                ) : (
                  <IconMinus className="h-3 w-3" />
                )}
              </Button>
              <span className="min-w-[1.5rem] text-center text-sm font-semibold tabular-nums">
                {item.quantity}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => cart.updateQty(item.id, item.quantity + 1)}
                aria-label="Agregar uno más"
              >
                <IconPlus className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t bg-background px-4 pb-6 pt-4 space-y-4">
        {/* Total */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Total aproximado</span>
          <span className="font-semibold text-base">
            {formatCurrency(cart.totalPrice, currencyCode)}
          </span>
        </div>

        {/* CTA */}
        <Button
          className="w-full gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white h-11"
          onClick={handleSendOrder}
        >
          <IconBrandWhatsappFilled className="h-4 w-4" />
          Enviar pedido por WhatsApp
        </Button>

        {/* Clear cart */}
        <button
          type="button"
          className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => { cart.clearCart(); onClose(); }}
        >
          Limpiar pedido
        </button>
      </div>
    </div>
  );
}

export function CatalogCartPanel({
  open,
  onClose,
  cart,
  whatsappUrl,
  currencyCode,
  storeName,
}: CatalogCartPanelProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const title = cart.isEmpty ? "Tu pedido" : `Tu pedido · ${cart.totalUnits} ${cart.totalUnits === 1 ? "item" : "items"}`;

  if (isDesktop) {
    return (
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent
          side="right"
          className="flex flex-col gap-0 p-0 w-full sm:max-w-sm"
        >
          <SheetHeader className="px-4 py-4 border-b shrink-0">
            <SheetTitle className="text-base">{title}</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col flex-1 overflow-hidden">
            <CartContent
              cart={cart}
              whatsappUrl={whatsappUrl}
              currencyCode={currencyCode}
              storeName={storeName}
              onClose={onClose}
            />
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onClose}>
      <DrawerContent className="flex flex-col max-h-[90svh]">
        <DrawerHeader className="px-4 pb-2 shrink-0">
          <DrawerTitle className="text-base">{title}</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col flex-1 overflow-hidden">
          <CartContent
            cart={cart}
            whatsappUrl={whatsappUrl}
            currencyCode={currencyCode}
            storeName={storeName}
            onClose={onClose}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
