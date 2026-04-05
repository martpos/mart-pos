import type { CartItem } from "./catalog-cart-store";

/** Extracts a clean phone number from a WhatsApp URL or bare number */
function extractPhone(value: string): string {
  if (value.startsWith("https://wa.me/")) {
    return value.replace("https://wa.me/", "").split("?")[0];
  }
  return value.replace(/\D/g, "");
}

function formatCurrency(amount: number, currencyCode?: string | null): string {
  if (!currencyCode) return amount.toLocaleString("es-419");
  return new Intl.NumberFormat("es-419", {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: 0,
  }).format(amount);
}

function buildOrderMessage(
  items: CartItem[],
  currencyCode?: string | null,
): string {
  const lines = items.map(
    (item) =>
      `• ${item.name} x${item.quantity} — ${formatCurrency(item.price * item.quantity, currencyCode)}`,
  );
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return [
    "Hola, quiero pedir los siguientes productos:",
    "",
    ...lines,
    "",
    `Total aproximado: ${formatCurrency(total, currencyCode)}`,
    "¿Está disponible?",
  ].join("\n");
}

/** Builds the full wa.me URL with a pre-filled message */
export function buildWhatsAppUrl(
  whatsappUrl: string,
  items: CartItem[],
  currencyCode?: string | null,
): string {
  const phone = extractPhone(whatsappUrl);
  const message =
    items.length === 0
      ? "Hola, quisiera consultar sobre sus productos."
      : buildOrderMessage(items, currencyCode);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export { formatCurrency };
