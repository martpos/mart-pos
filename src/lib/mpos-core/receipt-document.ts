import type { CartItem } from "@features/pos";
import type { LocalSale } from "@features/pos";
import { formatDateTime } from "@/lib/format/date-time";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import type { MposCoreReceiptPreferences } from "./receipt-preferences";
import type { ReceiptContentNode, ReceiptDocumentPayload } from "./types.ts";

interface BuildBridgeReceiptDocumentInput {
  sale: LocalSale;
  cartItems: CartItem[];
  storeName: string;
  storeLogoDataUrl?: string | null;
  storeAddress?: string | null;
  storePhone?: string | null;
  storeCountry?: string | null;
  cashierName?: string | null;
  cashRegisterName?: string | null;
  customerName?: string | null;
  printerId?: string | null;
  paperWidthMm?: number;
  currencyCode?: string | null;
  language?: string | null;
  timeZone?: string | null;
  labels?: {
    saleNumber: string;
    date: string;
    customer: string;
    cashier: string;
    register: string;
    address: string;
    phone: string;
    subtotal: string;
    tax: string;
    total: string;
    thankYou: string;
    poweredBy: string;
  };
  receiptPreferences?: MposCoreReceiptPreferences;
}

function formatLocalDate(
  value: string | null | undefined,
  locale: string,
  timeZone?: string | null,
) {
  return formatDateTime(value ?? new Date().toISOString(), {
    locale,
    timeZone,
  });
}

function getCurrencyDigits(countryCode: string, currencyCode: string) {
  const countryConfig = POS_COUNTRY_CONFIG[countryCode];
  if (countryConfig && countryConfig.currency === currencyCode) {
    return countryConfig.decimals;
  }

  return ["CLP", "PYG"].includes(currencyCode) ? 0 : 2;
}

function getReceiptBarcodeValue(input: BuildBridgeReceiptDocumentInput) {
  if (Number.isFinite(input.sale.invoiceId)) {
    return String(input.sale.invoiceId);
  }

  const saleIdDigits = String(input.sale.id || "").replace(/\D/g, "");
  if (saleIdDigits) {
    return saleIdDigits.slice(0, 24);
  }

  return String(input.sale.id || "");
}

function shouldIncludeCashDrawer(openOnEverySale: boolean | undefined) {
  return openOnEverySale === true;
}

function getLogoMaxWidth(
  size: MposCoreReceiptPreferences["logoSize"] | undefined,
  paperWidthMm?: number,
) {
  const isSmallPaper = Boolean(paperWidthMm && paperWidthMm <= 58);

  if (size === "small") {
    return isSmallPaper ? 120 : 180;
  }

  if (size === "large") {
    return isSmallPaper ? 180 : 320;
  }

  return isSmallPaper ? 150 : 240;
}

function formatMoneyValue(
  amount: number,
  locale: string,
  currencyCode: string,
  currencyDigits: number,
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: currencyDigits,
    maximumFractionDigits: currencyDigits,
  }).format(amount);
}

export function buildBridgeReceiptDocument(
  input: BuildBridgeReceiptDocumentInput,
): ReceiptDocumentPayload {
  const invoiceLabel = String(input.sale.invoiceId ?? input.sale.id);
  const cartByProductId = new Map(
    input.cartItems.map((item) => [item.id, item]),
  );
  const storeCountry = String(input.storeCountry || "US").toUpperCase();
  const language = input.language || "es";
  const countryConfig =
    POS_COUNTRY_CONFIG[storeCountry] ?? POS_COUNTRY_CONFIG.US;
  const locale = countryConfig.locale || language;
  const currencyCode = input.currencyCode || countryConfig.currency;
  const currencyDigits = getCurrencyDigits(storeCountry, currencyCode);
  const issuedAt = formatLocalDate(
    input.sale.saleDate ?? input.sale.createdAt,
    language,
    input.timeZone,
  );
  const labels = input.labels ?? {
    saleNumber: "Venta #",
    date: "Fecha",
    customer: "Cliente",
    cashier: "Cajero",
    register: "Caja",
    address: "Dirección",
    phone: "Teléfono",
    subtotal: "Subtotal",
    tax: "Impuesto",
    total: "Total",
    thankYou: "Gracias por tu compra",
    poweredBy: "Hecho con martpos.app",
  };
  const receiptPreferences = input.receiptPreferences;
  const isElectronic = Boolean(input.sale.issueElectronicInvoice);
  const textRule = isElectronic
    ? receiptPreferences?.documentRules.electronicInvoice
    : receiptPreferences?.documentRules.standardSale;
  const barcodeValue = getReceiptBarcodeValue(input);
  const content: ReceiptContentNode[] = [];

  if (receiptPreferences?.showLogo !== false && input.storeLogoDataUrl?.trim()) {
    content.push({
      type: "image",
      data: input.storeLogoDataUrl.trim(),
      align: "center",
      maxWidth: getLogoMaxWidth(
        receiptPreferences?.logoSize,
        input.paperWidthMm,
      ),
    });
  }

  content.push({
    type: "text",
    value: input.storeName,
    align: "center",
    bold: true,
  });

  if (input.storeAddress) {
    content.push({
      type: "text",
      value: input.storeAddress,
      align: "center",
      bold: false,
    });
  }

  if (input.storePhone) {
    content.push({
      type: "text",
      value: input.storePhone,
      align: "center",
      bold: false,
    });
  }

  content.push({
    type: "text",
    value: `${labels.saleNumber}${invoiceLabel}`,
    align: "center",
    bold: false,
  });

  if (receiptPreferences?.showBarcode !== false && barcodeValue) {
    content.push({
      type: "barcode",
      value: barcodeValue,
      symbology: "code128",
      height: 80,
      align: "center",
      showText: false,
      fullWidth: false,
    });
  }

  content.push({
    type: "text",
    value: `${labels.date}: ${issuedAt}`,
    align: "left",
    bold: false,
  });

  if (input.customerName) {
    content.push({
      type: "text",
      value: `${labels.customer}: ${input.customerName}`,
      align: "left",
      bold: false,
    });
  }

  if (input.cashierName) {
    content.push({
      type: "text",
      value: `${labels.cashier}: ${input.cashierName}`,
      align: "left",
      bold: false,
    });
  }

  if (input.cashRegisterName) {
    content.push({
      type: "text",
      value: `${labels.register}: ${input.cashRegisterName}`,
      align: "left",
      bold: false,
    });
  }

  if (
    textRule?.includeCommercialText &&
    receiptPreferences?.commercialText.trim()
  ) {
    content.push({
      type: "text",
      value: receiptPreferences.commercialText.trim(),
      align: "left",
      bold: false,
    });
  }

  if (textRule?.includeFiscalText && receiptPreferences?.fiscalText.trim()) {
    content.push({
      type: "text",
      value: receiptPreferences.fiscalText.trim(),
      align: "left",
      bold: false,
    });
  }

  content.push({ type: "divider" });

  for (const item of input.sale.items) {
    const cartItem = cartByProductId.get(item.product_id);
    const itemName = cartItem?.name || item.name;
    const lineTotal = item.unit_price * item.qty;
    content.push({
      type: "item",
      name: itemName,
      qty: item.qty,
      unitPrice: formatMoneyValue(
        item.unit_price,
        locale,
        currencyCode,
        currencyDigits,
      ),
      total: formatMoneyValue(lineTotal, locale, currencyCode, currencyDigits),
    });
  }

  content.push({
    type: "totals",
    subtotal_label: labels.subtotal,
    subtotal: formatMoneyValue(
      input.sale.subtotal,
      locale,
      currencyCode,
      currencyDigits,
    ),
    tax_label: labels.tax,
    tax: formatMoneyValue(input.sale.tax, locale, currencyCode, currencyDigits),
    grand_total_label: labels.total,
    grand_total: formatMoneyValue(
      input.sale.total,
      locale,
      currencyCode,
      currencyDigits,
    ),
  });

  if (receiptPreferences?.showQr !== false) {
    content.push({
      type: "qr",
      value: `https://martpos.app/sale/${invoiceLabel}`,
      align: "center",
    });
  }

  content.push({
    type: "text",
    value: receiptPreferences?.finalMessage.trim() || labels.thankYou,
    align: "center",
    bold: false,
  });

  content.push({
    type: "text",
    value: labels.poweredBy,
    align: "center",
    bold: false,
  });

  if ((receiptPreferences?.includeCut ?? "always") !== "never") {
    content.push({
      type: "cut",
    });
  }

  if (shouldIncludeCashDrawer(receiptPreferences?.openCashDrawerOnEverySale)) {
    content.push({
      type: "cash_drawer",
    });
  }

  return {
    printerId: input.printerId ?? null,
    document: {
      type: "receipt",
      paperWidthMm: input.paperWidthMm ?? 80,
      contentBlocks: content,
    },
  };
}
