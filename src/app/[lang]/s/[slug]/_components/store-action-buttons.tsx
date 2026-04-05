"use client";

import { Button } from "@/components/ui/button";
import {
  IconBrandWhatsappFilled,
  IconLocationFilled,
  IconMailFilled,
  IconPhoneFilled,
  IconWorld,
} from "@tabler/icons-react";

type StoreActionButtonsProps = {
  address?: string | null;
  whatsappUrl?: string | null;
  websiteUrl?: string | null;
  phone?: string | null;
  email?: string | null;
};

function toWhatsAppUrl(value: string): string {
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  const digits = value.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

function toAbsoluteUrl(value: string): string {
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  return `https://${value}`;
}

export function StoreActionButtons({
  address,
  whatsappUrl,
  websiteUrl,
  phone,
  email,
}: StoreActionButtonsProps) {
  const handleLocation = () => {
    if (!address) return;
    const query = encodeURIComponent(address);
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${query}`,
      "_blank",
    );
  };

  const visibleCount = [address, whatsappUrl, websiteUrl, phone, email].filter(
    Boolean,
  ).length;
  const cols = Math.min(visibleCount, 5);

  return (
    <div
      className="mx-auto max-w-4xl px-4"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gap: "1rem",
      }}
    >
      {address && (
        <Button
          size="lg"
          className="w-full"
          variant="secondary"
          onClick={handleLocation}
        >
          <IconLocationFilled />

          <span className="max-md:hidden">Cómo llegar</span>
        </Button>
      )}
      {whatsappUrl && (
        <Button
          size="lg"
          className="w-full"
          variant="secondary"
          onClick={() => window.open(toWhatsAppUrl(whatsappUrl), "_blank")}
        >
          <IconBrandWhatsappFilled />
          <span className="max-md:hidden">WhatsApp</span>
        </Button>
      )}
      {websiteUrl && (
        <Button
          size="lg"
          className="w-full"
          variant="secondary"
          onClick={() => window.open(toAbsoluteUrl(websiteUrl), "_blank")}
        >
          <IconWorld />
          <span className="max-md:hidden">Sitio web</span>
        </Button>
      )}
      {phone && (
        <Button
          size="lg"
          className="w-full"
          variant="secondary"
          onClick={() => window.open(`tel:${phone}`, "_self")}
        >
          <IconPhoneFilled />
          <span className="max-md:hidden">Llamar</span>
        </Button>
      )}
      {email && (
        <Button
          size="lg"
          className="w-full"
          variant="secondary"
          onClick={() => window.open(`mailto:${email}`, "_self")}
        >
          <IconMailFilled />
          <span className="max-md:hidden">Email</span>
        </Button>
      )}
    </div>
  );
}
