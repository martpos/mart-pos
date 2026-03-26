import type { CartItem } from "@/hooks/pos/use-cart-checkout";
import type { LocalSale } from "@/hooks/pos/use-pos-sales";
import type { ReceiptContentNode, ReceiptDocumentPayload } from "./types.ts";

interface BuildBridgeReceiptDocumentInput {
  sale: LocalSale;
  cartItems: CartItem[];
  storeName: string;
  cashierName?: string | null;
  cashRegisterName?: string | null;
  customerName?: string | null;
  printerId?: string | null;
  paperWidthMm?: number;
  currencyCode?: string | null;
}

function formatLocalDate(value: string | null | undefined) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleString();
  }

  return date.toLocaleString();
}

export function buildBridgeReceiptDocument(
  input: BuildBridgeReceiptDocumentInput,
): ReceiptDocumentPayload {
  const invoiceLabel = String(input.sale.invoiceId ?? input.sale.id);
  const cartByProductId = new Map(
    input.cartItems.map((item) => [item.id, item]),
  );
  const issuedAt = formatLocalDate(input.sale.saleDate ?? input.sale.createdAt);
  const content: ReceiptContentNode[] = [
    {
      type: "text",
      value: input.storeName,
      align: "center",
      bold: true,
    },
    {
      type: "text",
      value: `Venta #${invoiceLabel}`,
      align: "left",
      bold: false,
    },
    {
      type: "text",
      value: `Fecha: ${issuedAt}`,
      align: "left",
      bold: false,
    },
  ];

  if (input.customerName) {
    content.push({
      type: "text",
      value: `Cliente: ${input.customerName}`,
      align: "left",
      bold: false,
    });
  }

  if (input.cashierName) {
    content.push({
      type: "text",
      value: `Cajero: ${input.cashierName}`,
      align: "left",
      bold: false,
    });
  }

  if (input.cashRegisterName) {
    content.push({
      type: "text",
      value: `Caja: ${input.cashRegisterName}`,
      align: "left",
      bold: false,
    });
  }

  content.push({ type: "divider" });

  for (const item of input.sale.items) {
    const cartItem = cartByProductId.get(item.product_id);
    content.push({
      type: "item",
      name: cartItem?.name || item.name,
      qty: item.qty,
      unitPrice: item.unit_price,
      total: item.unit_price * item.qty,
    });
  }

  content.push(
    { type: "divider" },
    {
      type: "totals",
      subtotal: input.sale.subtotal,
      tax: input.sale.tax,
      grandTotal: input.sale.total,
    },
    {
      type: "qr",
      value: `https://martpos.app/receipt/${invoiceLabel}`,
    },
    {
      type: "barcode",
      value: invoiceLabel,
      symbology: "code128",
      height: 80,
    },
    {
      type: "cut",
    },
  );

  return {
    printerId: input.printerId ?? null,
    document: {
      type: "receipt",
      paperWidthMm: input.paperWidthMm ?? 80,
      content,
    },
  };
}
