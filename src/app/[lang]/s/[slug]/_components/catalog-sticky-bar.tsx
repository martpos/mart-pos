"use client";

import { IconBrandWhatsappFilled, IconShoppingBag } from "@tabler/icons-react";
import { buildWhatsAppUrl } from "./catalog-whatsapp-util";
import type { useSlugCart } from "./catalog-cart-store";

type CatalogStickyBarProps = {
  /** If null/undefined the bar is not rendered — no WhatsApp, no CTA */
  whatsappUrl: string | null | undefined;
  cart: ReturnType<typeof useSlugCart>;
  currencyCode?: string | null;
  onOpenCart: () => void;
};

export function CatalogStickyBar({
  whatsappUrl,
  cart,
  currencyCode,
  onOpenCart,
}: CatalogStickyBarProps) {
  // No WhatsApp configured → hide entirely
  if (!whatsappUrl) return null;

  const handleWhatsApp = () => {
    const url = buildWhatsAppUrl(whatsappUrl, cart.items, currencyCode);
    window.open(url, "_blank");
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-safe-or-4 pb-4 pointer-events-none">
      <div className="mx-auto max-w-4xl pointer-events-auto">
        {cart.isEmpty ? (
          /* Empty cart — single full-width WhatsApp button */
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-opacity active:opacity-80"
          >
            <IconBrandWhatsappFilled className="h-5 w-5 shrink-0" />
            Escribir por WhatsApp
          </button>
        ) : (
          /* Has items — split bar: left opens cart, right sends to WhatsApp */
          <div className="flex overflow-hidden rounded-2xl shadow-lg shadow-black/20">
            {/* Cart side — opens the panel */}
            <button
              type="button"
              onClick={onOpenCart}
              className="flex items-center gap-2 bg-foreground px-5 py-4 text-background transition-opacity active:opacity-80"
              aria-label="Ver pedido"
            >
              <IconShoppingBag className="h-5 w-5 shrink-0" />
              <span className="text-sm font-bold tabular-nums">
                {cart.totalUnits}
              </span>
            </button>

            {/* Divider */}
            <div className="w-px bg-white/20 shrink-0" />

            {/* WhatsApp side — direct shortcut */}
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex flex-1 items-center justify-center gap-2 bg-[#25D366] px-5 py-4 text-sm font-semibold text-white transition-opacity active:opacity-80"
            >
              <IconBrandWhatsappFilled className="h-5 w-5 shrink-0" />
              <span>Ordenar por WhatsApp</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
