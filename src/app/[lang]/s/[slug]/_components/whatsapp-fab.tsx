"use client";

import { IconBrandWhatsapp } from "@tabler/icons-react";

type WhatsAppFabProps = {
  whatsappUrl: string;
};

const GENERIC_MESSAGE = "Hola, quisiera consultar sobre sus productos.";

function toWhatsAppUrl(value: string): string {
  const phone =
    value.startsWith("http://") || value.startsWith("https://")
      ? value.replace("https://wa.me/", "").split("?")[0]
      : value.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(GENERIC_MESSAGE)}`;
}

export function WhatsAppFab({ whatsappUrl }: WhatsAppFabProps) {
  return (
    <div className="fixed bottom-6 left-0 right-0 z-40 pointer-events-none">
      <div className="mx-auto max-w-4xl px-4 flex justify-end">
        <a
          href={toWhatsAppUrl(whatsappUrl)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribir por WhatsApp"
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/25 transition-transform hover:scale-110 active:scale-95"
        >
          <IconBrandWhatsapp className="size-7" />
        </a>
      </div>
    </div>
  );
}
