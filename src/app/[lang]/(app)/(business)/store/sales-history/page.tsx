"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime as formatDateTimeValue } from "@/lib/format/date-time";
import { cn } from "@/lib/utils";
import { supportsElectronicInvoicingByCountry } from "@features/fiscal";
import {
  downloadElectronicInvoiceDocumentAction,
  getElectronicInvoiceDetailAction,
  getElectronicInvoicesAction,
  sendInvoiceByEmailAction,
  type ElectronicInvoiceRow,
} from "@features/fiscal";
import { getStoreFiscalProfileAction } from "@features/stores";
import {
  countSaleItemsQuantity,
  formatSaleItemQuantity,
  getSaleItemQuantityTooltip,
  getSaleByIdOrNumberAction,
  updateSaleStatusSecureAction,
} from "@features/pos";
import { ExpandableList as GenericExpandableList, ExpandableListSkeleton as GenericListSkeleton, PaginationTable } from "@features/pos";
import { SectionTitle, Text } from "@/components/common/typography";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSalesFilters, useSalesHistory } from "@features/pos";
import { useStore, useStoreDateFormatter } from "@features/stores";
import {
  IconCopy,
  IconExternalLink,
  IconFileDescription,
  IconFileTypePdf,
  IconFilterOff,
  IconHistoryOff,
  IconMail,
  IconReceipt,
  IconRotateClockwise,
  IconSearchOff,
  IconUserCircle,
  IconX,
} from "@tabler/icons-react";
import { PDFDocument, StandardFonts, type PDFFont, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { usePOSSession, getRolePermissionPolicy } from "@features/pos";
import { useActiveStoreEnvironment, useStoreAccess, StoreAccessBlockedState } from "@features/stores";
import { useTranslation } from "react-i18next";

interface SaleDetailItem {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  tax_amount: number;
  line_total?: number | null;
  measure_unit_code?: string | null;
  sale_unit_label?: string | null;
  product_kind?: string | null;
}

interface SaleDetailFiscal {
  status?: string | null;
  reference_code?: string | null;
  invoice_number?: string | null;
  fiscal_uid?: string | null;
}

interface SaleDetailPayload {
  found: boolean;
  has_electronic_invoice: boolean;
  sale: {
    id: string;
    sale_number: number;
    cash_register_id: string | null;
    customer_name: string | null;
    employee_name: string;
    cash_register_name: string | null;
    status: string;
    payment_method: string | null;
    payment_amount: number | null;
    money_received: number | null;
    change_amount: number | null;
    subtotal: number;
    discount_total: number;
    tax_total: number;
    grand_total: number;
    currency_code: string | null;
    is_refund: boolean;
    is_offline: boolean;
    notes: string | null;
    sale_date: string | null;
    sale_timezone?: string | null;
    created_at: string;
  };
  items: SaleDetailItem[];
  fiscal?: SaleDetailFiscal;
}

interface SaleListItem {
  sale_id: string;
  sale_number: number;
  cash_register_id: string;
  customer_name: string | null;
  customer_email?: string | null;
  employee_name: string;
  cash_register_name: string | null;
  payment_method: string | null;
  payment_amount: number | null;
  money_received: number | null;
  change_amount: number | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  total_items_quantity?: number | null;
  status: string;
  has_electronic_invoice: boolean;
  electronic_invoice_status?: string | null;
  fiscal_uid?: string | null;
  currency_code: string | null;
  is_refund: boolean;
  is_offline: boolean;
  notes: string | null;
  sale_date: string | null;
  sale_timezone?: string | null;
  created_at: string;
}

function createSaleDetailPlaceholder(item: SaleListItem): SaleDetailPayload {
  return {
    found: true,
    has_electronic_invoice: false,
    sale: {
      id: item.sale_id,
      sale_number: item.sale_number,
      cash_register_id: item.cash_register_id,
      customer_name: item.customer_name,
      employee_name: item.employee_name,
      cash_register_name: item.cash_register_name,
      status: item.status,
      payment_method: item.payment_method,
      payment_amount: item.payment_amount,
      money_received: item.money_received,
      change_amount: item.change_amount,
      subtotal: item.subtotal,
      discount_total: item.discount,
      tax_total: item.tax,
      grand_total: item.total,
      currency_code: item.currency_code,
      is_refund: item.is_refund,
      is_offline: item.is_offline,
      notes: item.notes,
      sale_date: item.sale_date,
      sale_timezone: item.sale_timezone ?? null,
      created_at: item.created_at,
    },
    items: [],
    fiscal: {},
  };
}

async function loadBlackSvgAsPngDataUrl(path: string) {
  const response = await fetch(path);
  const svgRaw = await response.text();
  const svgBlack = svgRaw
    .replace(/fill:\s*#fff\s*;/gi, "fill: #000;")
    .replace(/fill:\s*white\s*;/gi, "fill: #000;")
    .replace(/fill=\"#fff\"/gi, 'fill="#000"')
    .replace(/fill=\"white\"/gi, 'fill="#000"');

  const encodedSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    svgBlack,
  )}`;

  return await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width || 1024;
      canvas.height = img.height || 1024;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("LOGO_CANVAS_CONTEXT_FAILED"));
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("LOGO_READ_FAILED"));
    img.src = encodedSvg;
  });
}

function toNumeric(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value) || 0;
  return Number(value ?? 0) || 0;
}

function formatMoney(value: unknown) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  }).format(toNumeric(value));
}

function formatSalePaymentMethod(method?: string | null) {
  const normalized = String(method || "").toLowerCase();
  if (normalized === "cash") return "Efectivo";
  if (normalized === "card") return "Tarjeta";
  if (normalized === "transfer") return "Transferencia";
  return method || "-";
}

function formatItemsCountLabel(value: number) {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/\.?0+$/, "");
}

function maskEmail(email?: string | null) {
  const value = String(email || "").trim();
  if (!value || !value.includes("@")) return "-";
  const [local, domain] = value.split("@");
  const maskedLocal =
    local.length <= 2
      ? `${local[0] || "*"}*`
      : `${local.slice(0, 2)}***${local.slice(-2)}`;
  const domainParts = domain.split(".");
  const domainName = domainParts[0] || "";
  const tld = domainParts.slice(1).join(".") || "";
  const maskedDomain =
    domainName.length <= 2
      ? `${domainName[0] || "*"}*`
      : `${domainName.slice(0, 2)}***`;
  return `${maskedLocal}@${maskedDomain}${tld ? `.${tld}` : ""}`;
}

function buildDianDocumentUrl(fiscal_uid: string, environment?: string | null) {
  const baseUrl =
    environment === "production"
      ? "https://catalogo-vpfe.dian.gov.co/User/SearchDocument"
      : "https://catalogo-vpfe-hab.dian.gov.co/User/SearchDocument";
  const params = new URLSearchParams({ DocumentKey: fiscal_uid });
  return `${baseUrl}?${params.toString()}`;
}

function downloadBase64File(
  base64Content: string,
  fileName: string,
  mimeType: string,
) {
  const link = document.createElement("a");
  link.href = `data:${mimeType};base64,${base64Content}`;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function resolveLineTotal(item: SaleDetailItem) {
  if (item.line_total !== null && item.line_total !== undefined) {
    return toNumeric(item.line_total);
  }
  return (
    toNumeric(item.quantity) * toNumeric(item.unit_price) -
    toNumeric(item.discount_amount) +
    toNumeric(item.tax_amount)
  );
}

function toArray<T = any>(value: any): T[] {
  if (Array.isArray(value)) return value as T[];
  if (Array.isArray(value?.data)) return value.data as T[];
  return [];
}

function normalizePdfText(value: string) {
  const base = String(value ?? "")
    .normalize("NFKC")
    .replace(/[\u00AD]/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\p{Cf}/gu, "")
    .replace(/\u00A0/g, " ")
    .replace(/[Š]/g, "S")
    .replace(/[š]/g, "s")
    .replace(/\s+/g, " ")
    .trim();

  if (base.includes("@")) {
    return base
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .replace(/\s+/g, "")
      .trim();
  }

  return base;
}

function formatMunicipality(value: any) {
  if (!value) return "-";
  if (typeof value === "string") return value;
  const name = value?.name;
  const departmentName = value?.department?.name;
  if (name && departmentName) return `${name} - ${departmentName}`;
  if (name) return String(name);
  return "-";
}

function mpToNumeric(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const normalized = value.replace(/[^0-9,.-]/g, "").replace(/,/g, "");
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return Number(value ?? 0) || 0;
}

function mpFormatMoney(value: unknown) {
  const amount = mpToNumeric(value);
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDotThousands(value: unknown) {
  const amount = Math.round(mpToNumeric(value));
  return new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatPriceWithSymbol(value: unknown) {
  return `$ ${formatDotThousands(value)}`;
}

function formatTwoDecimals(value: unknown) {
  return mpToNumeric(value).toFixed(2);
}

function formatCurrencyTwoDecimals(value: unknown) {
  return `$ ${formatTwoDecimals(value)}`;
}

function formatPercent(value: unknown) {
  const numeric = mpToNumeric(value);
  const hasDecimals = Math.abs(numeric % 1) > Number.EPSILON;
  return `${hasDecimals ? numeric.toFixed(2).replace(/\.?0+$/, "") : String(Math.trunc(numeric))}%`;
}

function extractFactusInvoice(source: any) {
  return source?.bill ?? source?.data?.bill ?? source;
}

function extractFactusItems(source: any) {
  const invoice = extractFactusInvoice(source);
  return toArray<any>(invoice?.items ?? source?.items ?? source?.details);
}

async function buildMartPosInvoicePdfFromFactus(input: {
  factusPayload: any;
  fallbackInvoiceNumber: string;
  fallbackSaleNumber?: number | null;
  fallbackCustomerName?: string | null;
  fallbackCustomerDocument?: string | null;
  fallbackCompanyName?: string | null;
  fallbackCompanyNit?: string | null;
  fallbackCompanyDv?: string | null;
  fallbackCompanyPhone?: string | null;
  fallbackCompanyEmail?: string | null;
  fallbackCompanyAddress?: string | null;
  locale?: string | null;
  timeZone?: string | null;
}) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]);
  pdfDoc.registerFontkit(fontkit);

  let font: PDFFont;
  let bold: PDFFont;
  try {
    const [regularBytes, semiboldBytes] = await Promise.all([
      fetch("/fonts/Geist-Regular.ttf").then((r) => r.arrayBuffer()),
      fetch("/fonts/Geist-SemiBold.ttf").then((r) => r.arrayBuffer()),
    ]);
    font = await pdfDoc.embedFont(regularBytes);
    bold = await pdfDoc.embedFont(semiboldBytes);
  } catch {
    font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  }

  const margin = 40;
  const pageWidth = page.getWidth();
  let y = page.getHeight() - 40;
  const textColor = rgb(0.1, 0.1, 0.1);
  const mutedColor = rgb(0.4, 0.4, 0.4);
  const lineColor = rgb(0.88, 0.88, 0.88);

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size = 10,
    isBold = false,
    color = textColor,
  ) => {
    page.drawText(normalizePdfText(text), {
      x,
      y: yPos,
      size,
      font: isBold ? bold : font,
      color,
    });
  };

  const clampText = (value: string, maxLength = 64) => {
    if (!value) return "-";
    return value.length > maxLength
      ? `${value.slice(0, maxLength - 1)}…`
      : value;
  };

  const drawRightPair = (
    label: string,
    value: string,
    size = 10,
    boldValue = false,
  ) => {
    const valueWidth = (boldValue ? bold : font).widthOfTextAtSize(value, size);
    drawText(
      label,
      pageWidth - margin - valueWidth - 140,
      y,
      size,
      false,
      mutedColor,
    );
    drawText(value, pageWidth - margin - valueWidth, y, size, boldValue);
    y -= size + 5;
  };

  const wrapText = (text: string, maxWidth: number, size = 9) => {
    const words = String(text || "-").split(" ");
    const lines: string[] = [];
    let current = "";
    words.forEach((w) => {
      const candidate = current ? `${current} ${w}` : w;
      const width = font.widthOfTextAtSize(candidate, size);
      if (width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = w;
      }
    });
    if (current) lines.push(current);
    return lines.length > 0 ? lines : ["-"];
  };

  const invoice = extractFactusInvoice(input.factusPayload);
  const items = extractFactusItems(input.factusPayload);
  const company = input.factusPayload?.company ?? {};
  const establishment =
    input.factusPayload?.establishment ?? invoice?.establishment ?? {};
  const customer = input.factusPayload?.customer ?? invoice?.customer ?? {};
  const numberingRange = input.factusPayload?.numbering_range ?? {};
  const operationType = invoice?.operation_type?.name ?? "Estándar";
  const paymentForm = invoice?.payment_form?.name ?? "Pago de contado";
  const paymentMethod = invoice?.payment_method?.name ?? "Efectivo";

  const logoData = await loadBlackSvgAsPngDataUrl("/logo-light.svg");
  try {
    const markBytes = await fetch(logoData).then((r) => r.arrayBuffer());
    const markLogo = await pdfDoc.embedPng(markBytes);
    const markWidth = 34;
    const markHeight = (markLogo.height / markLogo.width) * markWidth;
    const markY = y - markHeight;

    page.drawImage(markLogo, {
      x: pageWidth - margin - markWidth,
      y: markY,
      width: markWidth,
      height: markHeight,
    });
    y -= markHeight + 6;
  } catch {}

  const issueDateRaw =
    invoice?.issue_date ?? invoice?.created_at ?? new Date().toISOString();
  const issueDate = formatDateTimeValue(issueDateRaw, {
    locale: input.locale,
    timeZone: input.timeZone,
  });
  const customerName =
    input.fallbackCustomerName ??
    customer?.names ??
    customer?.company ??
    customer?.graphic_representation_name ??
    invoice?.customer_name ??
    "-";
  const customerDocument =
    input.fallbackCustomerDocument ??
    customer?.identification ??
    invoice?.customer_document ??
    customer?.identification_number ??
    "-";
  const customerDv = customer?.dv ? `-${customer.dv}` : "";
  const invoiceNumber =
    invoice?.number ??
    invoice?.invoice_number ??
    input.fallbackInvoiceNumber ??
    "Sin número";
  const cufe = invoice?.fiscal_uid ?? "-";
  const validatedAt = invoice?.validated ?? invoice?.validated_at ?? "-";
  const observation = invoice?.observation ?? "Sin observaciones";
  const companyName =
    input.fallbackCompanyName ??
    company?.graphic_representation_name ??
    company?.name ??
    company?.company ??
    "Mart POS";
  const companyNit = input.fallbackCompanyNit ?? company?.nit ?? "-";
  const companyDvValue = input.fallbackCompanyDv ?? company?.dv ?? "";
  const companyDv = companyDvValue ? `-${companyDvValue}` : "";
  const companyPhone =
    input.fallbackCompanyPhone ??
    establishment?.phone_number ??
    company?.phone ??
    "-";
  const companyEmail =
    input.fallbackCompanyEmail ?? establishment?.email ?? company?.email ?? "-";
  const companyAddress =
    input.fallbackCompanyAddress ??
    establishment?.address ??
    company?.direction ??
    "-";
  const establishmentMunicipality = establishment?.municipality_id;
  const companyMunicipality = formatMunicipality(
    establishmentMunicipality ??
      establishment?.municipality ??
      company?.municipality,
  );
  const customerAddress = customer?.address ?? "-";
  const customerMunicipality = formatMunicipality(customer?.municipality);
  const customerEmail = customer?.email ?? "-";
  const grossValue = mpToNumeric(invoice?.gross_value);
  const taxableValue = mpToNumeric(invoice?.taxable_amount);
  const taxValue = mpToNumeric(invoice?.tax_amount);
  const discountValue = mpToNumeric(invoice?.discount_amount);
  const surchargeValue = mpToNumeric(invoice?.surcharge_amount);
  const total = mpToNumeric(
    invoice?.total ??
      invoice?.legal_monetary_totals?.payable_amount ??
      invoice?.total_amount,
  );
  const qrImage = invoice?.qr_image;
  let qrBottomY: number | null = null;
  const TYPE = {
    title: 11,
    section: 7.4,
    body: 7.4,
    small: 6.8,
    totalHighlight: 10,
  };

  if (
    qrImage &&
    typeof qrImage === "string" &&
    qrImage.startsWith("data:image")
  ) {
    try {
      const cleanQr = qrImage.replace(/,\s+/, ",");
      const qrBytes = await fetch(cleanQr).then((r) => r.arrayBuffer());
      const qr = await pdfDoc.embedPng(qrBytes);
      const qrSize = 66;
      page.drawImage(qr, {
        x: margin,
        y: page.getHeight() - margin - qrSize,
        width: qrSize,
        height: qrSize,
      });
      qrBottomY = page.getHeight() - margin - qrSize;
    } catch {}
  }

  if (qrBottomY !== null) {
    y = Math.min(y, qrBottomY - 24);
  }

  y -= 6;
  drawText("FACTURA ELECTRONICA DE VENTA", margin, y, TYPE.title, true);
  y -= 19;
  const blocksTopY = y;
  const blockGapX = 26;
  const blockWidth = (pageWidth - margin * 2 - blockGapX) / 2;
  const leftX = margin;
  const rightX = margin + blockWidth + blockGapX;

  drawText("Datos del negocio", leftX, blocksTopY, TYPE.section, true);
  drawText("Datos del cliente", rightX, blocksTopY, TYPE.section, true);

  const companyHeaderLines = [
    `Numero: ${invoiceNumber}`,
    `Razon social: ${clampText(String(companyName), 34)}`,
    `NIT: ${companyNit}${companyDv}`,
    `Telefono: ${String(companyPhone)}`,
    `Email: ${clampText(String(companyEmail), 42)}`,
    `Direccion: ${clampText(String(companyAddress), 40)}`,
    `Municipio: ${clampText(String(companyMunicipality), 34)}`,
  ];
  const customerHeaderLines = [
    `CC/NIT: ${customerDocument}${customerDv}`,
    `Fecha generacion: ${issueDate}`,
    `Cliente: ${clampText(String(customerName), 34)}`,
    `Fecha validacion: ${validatedAt}`,
    `Direccion: ${clampText(String(customerAddress), 40)}`,
    `Municipio: ${clampText(String(customerMunicipality), 34)}`,
    `Email: ${clampText(String(customerEmail), 42)}`,
  ];

  let leftY = blocksTopY - 9;
  companyHeaderLines.forEach((lineText) => {
    drawText(lineText, leftX, leftY, TYPE.body);
    leftY -= 9;
  });

  let rightY = blocksTopY - 9;
  customerHeaderLines.forEach((lineText) => {
    drawText(lineText, rightX, rightY, TYPE.body);
    rightY -= 9;
  });

  const blocksBottomY = Math.min(leftY, rightY) + 4;
  y = blocksBottomY - 20;

  const totalProductsLabel = formatItemsCountLabel(countSaleItemsQuantity(items));
  drawText(`Productos - ${totalProductsLabel}`, margin, y, TYPE.title, true);
  y -= 28;

  const xIndex = margin;
  const xProduct = margin + 24;
  const xItemTotal = pageWidth - margin;
  const xIva = xItemTotal - 78;
  const xDiscount = xIva - 56;
  const xQty = xDiscount - 54;
  const xUnit = xQty - 68;
  const rowLineColor = rgb(0.87, 0.87, 0.87);
  const tableHeaderSize = 6.9;

  const drawTextRight = (
    text: string,
    rightXPos: number,
    yPos: number,
    size = TYPE.body,
    isBold = false,
    color = textColor,
  ) => {
    const activeFont = isBold ? bold : font;
    const width = activeFont.widthOfTextAtSize(text, size);
    drawText(text, rightXPos - width, yPos, size, isBold, color);
  };

  drawText("#", xIndex, y, tableHeaderSize, true);
  drawText("Producto", xProduct, y, tableHeaderSize, true);
  drawTextRight("Val. Unit", xUnit, y, tableHeaderSize, true);
  drawTextRight("Cant.", xQty, y, tableHeaderSize, true);
  drawTextRight("Desc.", xDiscount, y, tableHeaderSize, true);
  drawTextRight("IVA", xIva, y, tableHeaderSize, true);
  drawTextRight("Val. Item", xItemTotal, y, tableHeaderSize, true);
  y -= 7;
  page.drawLine({
    start: { x: margin, y },
    end: { x: pageWidth - margin, y },
    thickness: 0.55,
    color: rowLineColor,
    opacity: 0.4,
  });
  y -= 10;

  items.forEach((item: any, idx: number) => {
    if (y < 200) return;
    y -= 2;
    const itemCode = clampText(String(item?.code_reference ?? "-"), 18);
    const itemDesc = wrapText(
      String(item?.name ?? item?.description ?? "Item"),
      xUnit - xProduct - 18,
      8,
    );
    const unitValue = mpToNumeric(item?.price ?? 0);
    const discountRate = mpToNumeric(item?.discount_rate ?? 0);
    const ivaRate = mpToNumeric(item?.tax_rate ?? 0);
    const itemTotal = mpToNumeric(item?.total ?? 0);

    drawText(String(idx + 1), xIndex, y, TYPE.body);
    drawText(itemDesc[0], xProduct, y, TYPE.body);
    drawTextRight(formatPriceWithSymbol(unitValue), xUnit, y, TYPE.body);
    drawTextRight(formatSaleItemQuantity(item), xQty, y, TYPE.body);
    drawTextRight(
      formatCurrencyTwoDecimals(discountRate),
      xDiscount,
      y,
      TYPE.body,
    );
    drawTextRight(formatPercent(ivaRate), xIva, y, TYPE.body);
    drawTextRight(formatPriceWithSymbol(itemTotal), xItemTotal, y, TYPE.body);

    y -= 8;
    drawText(`Cod: ${itemCode}`, xProduct, y, TYPE.small, false, mutedColor);
    y -= 10;

    if (idx < items.length - 1) {
      page.drawLine({
        start: { x: margin, y },
        end: { x: pageWidth - margin, y },
        thickness: 0.5,
        color: rowLineColor,
        opacity: 0.35,
      });
    }
    y -= 7;
  });

  y -= 8;
  drawText("Observaciones", margin, y, TYPE.section, true);
  y -= 7;
  drawText(
    clampText(String(observation), 90),
    margin,
    y,
    TYPE.body,
    false,
    mutedColor,
  );
  y -= 8;

  drawRightPair("Valor Bruto", mpFormatMoney(grossValue), TYPE.body);
  drawRightPair("Base Imponible", mpFormatMoney(taxableValue), TYPE.body);
  drawRightPair("IVA", mpFormatMoney(taxValue), TYPE.body);
  drawRightPair("Descuento global(-)", mpFormatMoney(discountValue), TYPE.body);
  drawRightPair("Recargo global(+)", mpFormatMoney(surchargeValue), TYPE.body);
  drawRightPair(
    "Total Factura",
    mpFormatMoney(total),
    TYPE.totalHighlight,
    true,
  );

  y -= 6;
  drawText("Tipo de operacion", margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(operationType), margin, y, TYPE.body);
  y -= 9;
  drawText("Forma de pago", margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(paymentForm), margin, y, TYPE.body);
  y -= 9;
  drawText("Medio de pago", margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(paymentMethod), margin, y, TYPE.body);

  const footerStartY = 92;
  const footerLineGap = 7;
  const footerTextSize = 6.6;
  const footerMaxWidth = pageWidth - margin * 2;
  let footerY = footerStartY;
  drawText("Datos DIAN", margin, footerY, footerTextSize, false, mutedColor);
  footerY -= footerLineGap;

  const footerLines = [
    `CUFE: ${clampText(String(cufe), 120)}`,
    `Actividad economica: ${company?.economic_activity ?? "-"}`,
    `Resolucion No. ${numberingRange?.resolution_number ?? "-"}`,
    `Prefijo: ${numberingRange?.prefix ?? "-"}`,
    `Rango: ${numberingRange?.from ?? "-"} - ${numberingRange?.to ?? "-"}`,
    `Vigencia: ${numberingRange?.start_date ?? "-"} a ${numberingRange?.end_date ?? "-"}`,
  ];

  footerLines.forEach((lineText) => {
    const wrappedLines = wrapText(lineText, footerMaxWidth, footerTextSize);
    wrappedLines.forEach((wrappedLine) => {
      drawText(wrappedLine, margin, footerY, footerTextSize, false, mutedColor);
      footerY -= footerLineGap;
    });
  });
  footerY -= 14;
  const poweredByText =
    "Powered by martpos.app — Sistema POS y Facturación Electrónica";
  const poweredByWidth = font.widthOfTextAtSize(poweredByText, 5.8);
  drawText(
    poweredByText,
    (pageWidth - poweredByWidth) / 2,
    footerY,
    5.8,
    false,
    mutedColor,
  );

  drawText(
    "Pagina 1 de 1",
    pageWidth - margin - 56,
    24,
    TYPE.small,
    false,
    mutedColor,
  );

  const pdfBytes = await pdfDoc.save();
  const normalizedBytes = Uint8Array.from(pdfBytes);
  const blob = new Blob([normalizedBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `factura-martpos-${invoiceNumber}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function buildSalesHistoryPdf(input: {
  sale: any;
  storeName?: string | null;
  locale?: string | null;
  timeZone?: string | null;
}) {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  const page = pdfDoc.addPage([595.28, 841.89]); // A4

  let font: PDFFont;
  let bold: PDFFont;
  try {
    const [regularBytes, semiboldBytes] = await Promise.all([
      fetch("/fonts/Geist-Regular.ttf").then((r) => r.arrayBuffer()),
      fetch("/fonts/Geist-SemiBold.ttf").then((r) => r.arrayBuffer()),
    ]);
    font = await pdfDoc.embedFont(regularBytes);
    bold = await pdfDoc.embedFont(semiboldBytes);
  } catch {
    font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  }

  const margin = 40;
  const pageWidth = page.getWidth();
  let y = page.getHeight() - 40;
  const textColor = rgb(0.1, 0.1, 0.1);
  const mutedColor = rgb(0.4, 0.4, 0.4);
  const lineColor = rgb(0.9, 0.9, 0.9);

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size = 9,
    isBold = false,
    color = textColor,
  ) => {
    page.drawText(String(text ?? "-"), {
      x,
      y: yPos,
      size,
      font: isBold ? bold : font,
      color,
    });
  };

  const line = (yPos: number) => {
    page.drawLine({
      start: { x: margin, y: yPos },
      end: { x: pageWidth - margin, y: yPos },
      thickness: 0.55,
      color: lineColor,
      opacity: 0.4,
    });
  };

  try {
    const logoDataUrl = await loadBlackSvgAsPngDataUrl("/logo-light.svg");
    const logoBytes = await fetch(logoDataUrl).then((r) => r.arrayBuffer());
    const logo = await pdfDoc.embedPng(logoBytes);
    const logoWidth = 34;
    const logoHeight = (logo.height / logo.width) * logoWidth;
    page.drawImage(logo, {
      x: pageWidth - margin - logoWidth,
      y: y - logoHeight,
      width: logoWidth,
      height: logoHeight,
    });
  } catch {
    // ignore logo errors
  }

  drawText(`VENTA #${input.sale.sale_number ?? "-"}`, margin, y - 6, 11, true);
  y -= 26;

  const leftX = margin;
  const rightX = pageWidth / 2 + 10;
  drawText("Datos del negocio", leftX, y, 7.4, true);
  drawText("Datos de la venta", rightX, y, 7.4, true);
  y -= 9;

  drawText(`Negocio: ${input.storeName || "Mart POS"}`, leftX, y, 7.4);
  drawText(`Cliente: ${input.sale.customer_name || "Ninguno"}`, rightX, y, 7.4);
  y -= 9;
  drawText(`Caja: ${input.sale.cash_register_name || "-"}`, leftX, y, 7.4);
  drawText(`Cajero: ${input.sale.employee_name || "-"}`, rightX, y, 7.4);
  y -= 9;
  drawText(`Moneda: ${input.sale.currency_code || "COP"}`, leftX, y, 7.4);
  drawText(
    `Fecha: ${formatDateTimeValue(
      input.sale.sale_date || input.sale.created_at,
      {
        locale: input.locale,
        timeZone: input.timeZone,
      },
    )}`,
    rightX,
    y,
    7.4,
  );
  y -= 9;
  drawText(
    `Metodo: ${String(input.sale.payment_method || "-").toUpperCase()}`,
    rightX,
    y,
    7.4,
  );
  y -= 11;

  line(y);
  y -= 14;
  drawText("Resumen de la venta", margin, y, 9, true);
  y -= 12;

  const rows: Array<{ label: string; value: string }> = [
    { label: "Subtotal", value: formatMoney(input.sale.subtotal) },
    { label: "Impuestos", value: formatMoney(input.sale.tax) },
    { label: "Descuento", value: formatMoney(input.sale.discount) },
    {
      label: "Pago",
      value: formatMoney(input.sale.payment_amount ?? input.sale.total),
    },
    { label: "Recibido", value: formatMoney(input.sale.money_received ?? 0) },
    { label: "Cambio", value: formatMoney(input.sale.change_amount ?? 0) },
    { label: "Total", value: formatMoney(input.sale.total) },
  ];

  rows.forEach((row, idx) => {
    drawText(row.label, margin, y, 8.2, idx === rows.length - 1);
    const valueWidth = (
      idx === rows.length - 1 ? bold : font
    ).widthOfTextAtSize(row.value, 8.2);
    drawText(
      row.value,
      pageWidth - margin - valueWidth,
      y,
      8.2,
      idx === rows.length - 1,
    );
    y -= 11;
  });

  y -= 16;
  const poweredByText =
    "Powered by martpos.app — Sistema POS y Facturación Electrónica";
  const poweredByWidth = font.widthOfTextAtSize(poweredByText, 5.8);
  drawText(
    poweredByText,
    (pageWidth - poweredByWidth) / 2,
    y,
    5.8,
    false,
    mutedColor,
  );

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([Uint8Array.from(pdfBytes)], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `venta-${input.sale.sale_number ?? input.sale.sale_id}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function buildSaleDetailPdf(input: {
  detail: SaleDetailPayload;
  storeName?: string | null;
  locale?: string | null;
  timeZone?: string | null;
}) {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  const page = pdfDoc.addPage([595.28, 841.89]);

  let font: PDFFont;
  let bold: PDFFont;
  try {
    const [regularBytes, semiboldBytes] = await Promise.all([
      fetch("/fonts/Geist-Regular.ttf").then((r) => r.arrayBuffer()),
      fetch("/fonts/Geist-SemiBold.ttf").then((r) => r.arrayBuffer()),
    ]);
    font = await pdfDoc.embedFont(regularBytes);
    bold = await pdfDoc.embedFont(semiboldBytes);
  } catch {
    font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  }

  const margin = 36;
  const pageWidth = page.getWidth();
  let y = page.getHeight() - 42;
  const textColor = rgb(0.1, 0.1, 0.1);
  const mutedColor = rgb(0.42, 0.42, 0.42);
  const lineColor = rgb(0.88, 0.88, 0.88);

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size = 8.8,
    isBold = false,
    color = textColor,
  ) => {
    page.drawText(String(text ?? "-"), {
      x,
      y: yPos,
      size,
      font: isBold ? bold : font,
      color,
    });
  };

  const drawLine = (yPos: number) => {
    page.drawLine({
      start: { x: margin, y: yPos },
      end: { x: pageWidth - margin, y: yPos },
      thickness: 0.6,
      color: lineColor,
      opacity: 0.45,
    });
  };

  try {
    const logoDataUrl = await loadBlackSvgAsPngDataUrl("/logo-light.svg");
    const logoBytes = await fetch(logoDataUrl).then((r) => r.arrayBuffer());
    const logo = await pdfDoc.embedPng(logoBytes);
    const logoWidth = 34;
    const logoHeight = (logo.height / logo.width) * logoWidth;
    page.drawImage(logo, {
      x: pageWidth - margin - logoWidth,
      y: y - logoHeight,
      width: logoWidth,
      height: logoHeight,
    });
  } catch {
    // ignore logo errors
  }

  const sale = input.detail.sale;
  drawText(`VENTA #${sale.sale_number ?? "-"}`, margin, y - 2, 11, true);
  y -= 22;

  const leftX = margin;
  const rightX = pageWidth / 2 + 8;
  drawText("Datos de la venta", leftX, y, 7.3, true);
  drawText("Datos del cliente", rightX, y, 7.3, true);
  y -= 9;

  drawText(`Negocio: ${input.storeName || "Mart POS"}`, leftX, y, 7.3);
  drawText(`Cliente: ${sale.customer_name || "Ninguno"}`, rightX, y, 7.3);
  y -= 9;
  drawText(`Cajero: ${sale.employee_name || "-"}`, leftX, y, 7.3);
  drawText(`Caja: ${sale.cash_register_name || "-"}`, rightX, y, 7.3);
  y -= 9;
  drawText(
    `Método: ${formatSalePaymentMethod(sale.payment_method)}`,
    leftX,
    y,
    7.3,
  );
  drawText(
    `Fecha: ${formatDateTimeValue(sale.sale_date || sale.created_at, {
      locale: input.locale,
      timeZone: input.timeZone,
    })}`,
    rightX,
    y,
    7.3,
  );
  y -= 12;
  drawLine(y);
  y -= 12;

  drawText("Productos", margin, y, 9.2, true);
  y -= 11;

  const xName = margin;
  const xQty = margin + 260;
  const xUnit = margin + 332;
  const xDiscount = margin + 405;
  const xTotal = pageWidth - margin;

  drawText("Producto", xName, y, 7, true, mutedColor);
  drawText("Cant.", xQty, y, 7, true, mutedColor);
  drawText("Unit.", xUnit, y, 7, true, mutedColor);
  drawText("Desc.", xDiscount, y, 7, true, mutedColor);
  const totalLabelWidth = bold.widthOfTextAtSize("Total", 7);
  drawText("Total", xTotal - totalLabelWidth, y, 7, true, mutedColor);
  y -= 7;
  drawLine(y);
  y -= 9;

  for (const line of input.detail.items) {
    if (y < 140) break;
    const name = `${line.name || "Producto"}`;
    const maxNameWidth = xQty - xName - 12;
    let displayName = name;
    while (
      displayName.length > 0 &&
      font.widthOfTextAtSize(displayName, 8) > maxNameWidth
    ) {
      displayName = `${displayName.slice(0, -1)}`;
    }
    if (displayName !== name) {
      displayName = `${displayName.slice(0, -1)}…`;
    }

    drawText(displayName, xName, y, 8);
    drawText(formatSaleItemQuantity(line), xQty, y, 8);
    drawText(formatMoney(line.unit_price), xUnit, y, 8);
    drawText(formatMoney(line.discount_amount), xDiscount, y, 8);
    const lineTotalText = formatMoney(resolveLineTotal(line));
    const lineTotalWidth = font.widthOfTextAtSize(lineTotalText, 8);
    drawText(lineTotalText, xTotal - lineTotalWidth, y, 8);
    y -= 10;
  }

  y -= 2;
  drawLine(y);
  y -= 11;

  const totals: Array<{ label: string; value: string; bold?: boolean }> = [
    { label: "Subtotal", value: formatMoney(sale.subtotal) },
    { label: "Impuestos", value: formatMoney(sale.tax_total) },
    { label: "Descuento", value: formatMoney(sale.discount_total) },
    { label: "Recibido", value: formatMoney(sale.money_received ?? 0) },
    { label: "Cambio", value: formatMoney(sale.change_amount ?? 0) },
    { label: "Total", value: formatMoney(sale.grand_total), bold: true },
  ];

  totals.forEach((row) => {
    drawText(row.label, margin, y, 8.4, Boolean(row.bold));
    const activeFont = row.bold ? bold : font;
    const valueWidth = activeFont.widthOfTextAtSize(row.value, 8.4);
    drawText(
      row.value,
      pageWidth - margin - valueWidth,
      y,
      8.4,
      Boolean(row.bold),
    );
    y -= 10.2;
  });

  if (input.detail.has_electronic_invoice) {
    y -= 4;
    drawLine(y);
    y -= 10;
    drawText("Datos fiscales", margin, y, 7.3, true, mutedColor);
    y -= 8;
    drawText(
      `Estado fiscal: ${input.detail.fiscal?.status || "-"}`,
      margin,
      y,
      7.3,
    );
    y -= 8;
    drawText(
      `Consecutivo: ${input.detail.fiscal?.invoice_number || "-"}`,
      margin,
      y,
      7.3,
    );
    y -= 8;
    drawText(`CUFE: ${input.detail.fiscal?.fiscal_uid || "-"}`, margin, y, 7.3);
  }

  const poweredByText =
    "Powered by martpos.app — Sistema POS y Facturación Electrónica";
  const poweredByWidth = font.widthOfTextAtSize(poweredByText, 5.8);
  drawText(
    poweredByText,
    (pageWidth - poweredByWidth) / 2,
    26,
    5.8,
    false,
    mutedColor,
  );

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([Uint8Array.from(pdfBytes)], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `venta-completa-${sale.sale_number ?? sale.id}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function PaymentsPage() {
  const { t } = useTranslation("app-store-sales-history");
  const [page, setPage] = useState(1);
  const [saleDetailOpen, setSaleDetailOpen] = useState(false);
  const [saleDetail, setSaleDetail] = useState<SaleDetailPayload | null>(null);
  const [loadingSaleDetail, setLoadingSaleDetail] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    saleId: string;
    cashRegisterId: string;
    action: "returned" | "canceled";
  } | null>(null);
  const [pendingEmailSale, setPendingEmailSale] = useState<SaleListItem | null>(
    null,
  );
  const activeStore = useStore((state) => state.activeStore);
  const { environment } = useActiveStoreEnvironment(activeStore?.id);
  const canUseElectronicInvoicing = supportsElectronicInvoicingByCountry(
    activeStore?.country,
  );
  const { t: tAccess } = useTranslation("app-store-access");
  const storeAccess = useStoreAccess();
  const { currentEmployee, isReady, hasHydrated } = usePOSSession();
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const { formatDateTime } = useStoreDateFormatter();
  const salesPermissions = getRolePermissionPolicy(currentEmployee?.role).sales;
  const { status, search, employee_id, sale_id, setFilter, syncScope } =
    useSalesFilters();
  const formatSaleDateTime = (
    value: string | null | undefined,
    saleTimeZone?: string | null,
  ) =>
    formatDateTimeValue(value, {
      locale: lang,
      timeZone: saleTimeZone ?? activeStore?.timezone ?? null,
    });

  useEffect(() => {
    syncScope(activeStore?.id);
    setPage(1);
  }, [activeStore?.id, environment, syncScope]);

  const { data, isLoading, isFetching, refetch } = useSalesHistory({
    storeId: activeStore?.id || "",
    status,
    search,
    employee_id: employee_id ?? currentEmployee?.id ?? "",
    actor_employee_id: currentEmployee?.id ?? "",
    sale_id,
    page,
    limit: 20,
    enabled: !!activeStore?.id && !!currentEmployee?.id,
  });

  const formatPaymentMethodLabel = (method?: string | null) => {
    const normalized = String(method || "").toLowerCase();
    if (normalized === "cash") return t("paymentMethods.cash");
    if (normalized === "card") return t("paymentMethods.card");
    if (normalized === "transfer") return t("paymentMethods.transfer");
    return method || "-";
  };

  const formatStatusLabel = (status?: string | null) => {
    const normalized = String(status || "").toLowerCase();
    if (normalized === "completed") return t("status.completed");
    if (normalized === "returned") return t("status.returned");
    if (normalized === "canceled") return t("status.canceled");
    return status || "-";
  };

  if (!hasHydrated || !isReady || storeAccess.loading) {
    return (
      <div className="p-4">
        <GenericListSkeleton rows={6} />
      </div>
    );
  }

  if (!storeAccess.salesHistoryUnlocked) {
    return (
      <StoreAccessBlockedState
        title={tAccess("salesHistory.title")}
        description={tAccess("salesHistory.description")}
        actions={[
          {
            label: tAccess("actions.goSell"),
            href: `/${lang}/sell`,
          },
        ]}
      />
    );
  }

  const handleUpdateStatus = async (
    saleId: string,
    cash_register_id: string,
    newStatus: "returned" | "canceled",
  ) => {
    if (newStatus === "returned" && !salesPermissions.refund) {
      toast.error(t("errors.noRefundPermission"));
      return;
    }
    if (newStatus === "canceled" && !salesPermissions.cancel) {
      toast.error(t("errors.noCancelPermission"));
      return;
    }

    const promise = updateSaleStatusSecureAction({
      store_id: activeStore?.id || "",
      sale_id: saleId,
      new_status: newStatus,
      cash_register_id: cash_register_id,
      pin: null,
    });

    toast.promise(promise, {
      loading: t("toasts.updatingStatus"),
      success: t("toasts.statusUpdated"),
      error: (err) => `${t("errors.genericPrefix")}: ${err}`,
    });
  };

  const handleOpenSaleDetail = async (item: SaleListItem) => {
    if (!activeStore?.id || !currentEmployee?.id) {
      toast.error(t("errors.missingContext"));
      return;
    }

    setSaleDetail(createSaleDetailPlaceholder(item));
    setSaleDetailOpen(true);
    setLoadingSaleDetail(true);
    try {
      const result = await getSaleByIdOrNumberAction({
        store_id: activeStore.id,
        environment,
        actor_employee_id: currentEmployee.id,
        sale_id: item.sale_id,
        sale_number: item.sale_number ?? null,
      });

      if (result.error) {
        toast.error(result.error.message);
        return;
      }

      if (!result.data?.found) {
        toast.error(t("errors.saleDetailNotFound"));
        return;
      }

      setSaleDetail(result.data as SaleDetailPayload);
    } catch {
      toast.error(t("errors.loadSaleDetailFailed"));
    } finally {
      setLoadingSaleDetail(false);
    }
  };

  const getInvoiceBySale = async (saleId: string) => {
    if (!activeStore?.id) return null;

    const result = await getElectronicInvoicesAction({
      storeId: activeStore.id,
      saleId,
      limit: 1,
      offset: 0,
      environment,
      provider: "factus",
      status: null,
      search: null,
      dateFrom: null,
      dateTo: null,
    });

    if (result.error) {
      throw new Error(result.error.message);
    }

    return (result.data?.[0] ?? null) as ElectronicInvoiceRow | null;
  };

  if (isLoading && !data) {
    return (
      <div className="p-4">
        <GenericListSkeleton rows={10} />
      </div>
    );
  }

  if (!salesPermissions.view || !salesPermissions.viewHistory) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          {t("permissions.viewHistoryDenied")}
        </div>
      </div>
    );
  }

  const sales = data || [];
  const totalCount = sales[0]?.total_count || 0;
  const totalPages = Math.ceil(totalCount / 20) || 1;
  const showEmpty = sales.length === 0 && !isFetching;

  if (showEmpty) {
    const isSearching = search && search.trim() !== "";
    const isFiltered = status !== "all";

    return (
      <div className="p-4 flex h-full flex-col w-full gap-4">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              {isSearching ? (
                <IconSearchOff className="size-12 text-muted-foreground/50" />
              ) : isFiltered ? (
                <IconFilterOff className="size-12 text-muted-foreground/50" />
              ) : (
                <IconHistoryOff className="size-12 text-muted-foreground/50" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {isSearching
                ? t("empty.noMatches")
                : isFiltered
                  ? t("empty.noSalesForStatus", { status })
                  : t("empty.noSales")}
            </EmptyTitle>
            <EmptyDescription>
              {isSearching
                ? t("empty.searchDescription", { query: search })
                : isFiltered
                  ? t("empty.filterDescription", { status })
                  : t("empty.noSalesDescription")}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {(isSearching || isFiltered) && (
              <Button
                variant="outline"
                onClick={() => {
                  setFilter("status", "all");
                  setFilter("search", "");
                }}
              >
                {t("actions.clearFilters")}
              </Button>
            )}
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <div className="p-4 flex h-full flex-col w-full gap-4">
      <div
        className={cn(
          "transition-opacity duration-200",
          isFetching ? "opacity-50 pointer-events-none" : "opacity-100",
        )}
      >
        <GenericExpandableList
          items={sales}
          identifier={(item) => item.sale_id}
          mainInfo={{
            title: (item) => `${item.sale_number ?? item.sale_id.slice(0, 8)}`,
            subtitle: (item) =>
              `$${item.total.toLocaleString() || t("columns.cashier")}`,
            mobileSubtitle: (item) =>
              `${t("labels.totalPrefix")}: $${item.total.toLocaleString("es-CO")}`,
            showImageContainer: false,
            fallbackIcon: (
              <IconUserCircle className="size-5 text-muted-foreground" />
            ),
          }}
          actions={[
            {
              label: () => t("actions.copySaleId"),
              icon: () => <IconCopy className="size-4" />,
              onClick: async (item) => {
                try {
                  const saleNumber = item.sale_number ?? item.sale_id;
                  await navigator.clipboard.writeText(String(saleNumber));
                  toast.success(t("toasts.saleNumberCopied"));
                } catch {
                  toast.error(t("errors.copySaleNumberFailed"));
                }
              },
            },
            {
              label: () => t("actions.copyCufe"),
              icon: () => <IconCopy className="size-4" />,
              onClick: async (item) => {
                if (!item.fiscal_uid) return;
                try {
                  await navigator.clipboard.writeText(String(item.fiscal_uid));
                  toast.success(t("toasts.cufeCopied"));
                } catch {
                  toast.error(t("errors.copyCufeFailed"));
                }
              },
              hidden: (item) =>
                !canUseElectronicInvoicing ||
                !item.has_electronic_invoice ||
                !item.fiscal_uid,
            },
            {
              label: () => t("actions.downloadPdf"),
              icon: () => <IconFileTypePdf className="size-4" />,
              onClick: async (item) => {
                try {
                  const invoice = await getInvoiceBySale(item.sale_id);
                  if (!invoice?.invoice_number) {
                    toast.error(t("errors.invoiceMissingNumber"));
                    return;
                  }
                  const [invoiceDetailResult, fiscalProfileResult] =
                    await Promise.all([
                      getElectronicInvoiceDetailAction({
                        storeId: activeStore?.id || "",
                        environment: invoice.environment,
                        invoiceNumber: invoice.invoice_number,
                      }),
                      getStoreFiscalProfileAction(activeStore?.id || ""),
                    ]);

                  await buildMartPosInvoicePdfFromFactus({
                    factusPayload: invoiceDetailResult.data,
                    fallbackInvoiceNumber: invoice.invoice_number || "",
                    fallbackSaleNumber: invoice.sale_number ?? item.sale_number,
                    fallbackCustomerName:
                      invoice.customer_name || item.customer_name || null,
                    fallbackCustomerDocument: invoice.customer_document || null,
                    fallbackCompanyName:
                      fiscalProfileResult.data?.legal_name || null,
                    fallbackCompanyNit:
                      fiscalProfileResult.data?.tax_id || null,
                    fallbackCompanyDv: null,
                    fallbackCompanyPhone:
                      fiscalProfileResult.data?.phone || null,
                    fallbackCompanyEmail:
                      fiscalProfileResult.data?.email || null,
                    fallbackCompanyAddress:
                      fiscalProfileResult.data?.address || null,
                    locale: lang,
                    timeZone: activeStore?.timezone,
                  });
                  toast.success(t("toasts.pdfGeneratedWithTemplate"));
                } catch (error: any) {
                  toast.error(error?.message || t("errors.downloadPdfFailed"));
                }
              },
              hidden: (item) =>
                !canUseElectronicInvoicing || !item.has_electronic_invoice,
            },
            {
              label: () => t("actions.downloadXml"),
              icon: () => <IconFileDescription className="size-4" />,
              onClick: async (item) => {
                try {
                  const invoice = await getInvoiceBySale(item.sale_id);
                  if (!invoice?.invoice_number) {
                    toast.error(t("errors.invoiceMissingNumber"));
                    return;
                  }
                  const file = await downloadElectronicInvoiceDocumentAction({
                    storeId: activeStore?.id || "",
                    environment: invoice.environment,
                    invoiceNumber: invoice.invoice_number,
                    format: "xml",
                  });
                  downloadBase64File(
                    file.base64Content,
                    file.fileName || `factura-${invoice.invoice_number}.xml`,
                    file.mimeType || "application/xml",
                  );
                  toast.success(t("toasts.xmlDownloaded"));
                } catch (error: any) {
                  toast.error(error?.message || t("errors.downloadXmlFailed"));
                }
              },
              hidden: (item) =>
                !canUseElectronicInvoicing || !item.has_electronic_invoice,
            },
            {
              label: () => t("actions.sendInvoiceByEmail"),
              icon: () => <IconMail className="size-4" />,
              onClick: async (item) => {
                if (!item.customer_email) return;
                setPendingEmailSale(item);
              },
              hidden: (item) =>
                !canUseElectronicInvoicing || !item.customer_email,
            },
            {
              label: () => t("actions.viewInDian"),
              icon: () => <IconExternalLink className="size-4" />,
              onClick: async (item) => {
                try {
                  const invoice = await getInvoiceBySale(item.sale_id);
                  const cufe = invoice?.fiscal_uid || item.fiscal_uid;
                  if (!cufe) {
                    toast.error(t("errors.invoiceMissingCufe"));
                    return;
                  }
                  const dianUrl = buildDianDocumentUrl(
                    cufe,
                    invoice?.environment,
                  );
                  window.open(dianUrl, "_blank", "noopener,noreferrer");
                } catch (error: any) {
                  toast.error(error?.message || t("errors.openDianFailed"));
                }
              },
              hidden: (item) =>
                !canUseElectronicInvoicing ||
                !item.has_electronic_invoice ||
                !item.fiscal_uid,
            },
            {
              label: () => t("actions.viewFullSale"),
              icon: () => <IconReceipt className="size-4" />,
              onClick: async (item) => {
                await handleOpenSaleDetail(item);
              },
            },
            {
              label: () => t("actions.viewInvoiceOnline"),
              icon: () => <IconExternalLink className="size-4" />,
              onClick: (item) => {
                if (!item.sale_number) return;
                const href = `/${lang}/sale/${encodeURIComponent(String(item.sale_number))}`;
                window.open(href, "_blank", "noopener,noreferrer");
              },
              hidden: (item) => !item.sale_number,
            },
            {
              label: () => t("actions.downloadSummary"),
              icon: () => <IconFileTypePdf className="size-4" />,
              onClick: async (item) => {
                try {
                  await buildSalesHistoryPdf({
                    sale: item,
                    storeName: activeStore?.name || "Mart POS",
                    locale: lang,
                    timeZone: item.sale_timezone ?? activeStore?.timezone,
                  });
                  toast.success(t("toasts.summaryPdfGenerated"));
                } catch {
                  toast.error(t("errors.generatePdfFailed"));
                }
              },
            },
            {
              label: () => t("actions.refundSale"),
              icon: () => <IconRotateClockwise className="size-4" />,
              onClick: (item) => {
                setPendingAction({
                  saleId: item.sale_id,
                  cashRegisterId: item.cash_register_id,
                  action: "returned",
                });
              },
              hidden: (item) =>
                !salesPermissions.refund || item.status !== "completed",
            },
            {
              label: () => t("actions.cancelSale"),
              icon: () => <IconX className="size-4" />,
              onClick: (item) => {
                setPendingAction({
                  saleId: item.sale_id,
                  cashRegisterId: item.cash_register_id,
                  action: "canceled",
                });
              },
              variant: "destructive",
              hidden: (item) =>
                !salesPermissions.cancel || item.status !== "completed",
            },
          ]}
          columns={[
            {
              label: t("columns.customer"),
              render: (item) => item.customer_name || t("labels.none"),
            },
            {
              label: t("columns.method"),
              render: (item) => (
                <span className="capitalize">
                  {formatPaymentMethodLabel(item.payment_method)}
                </span>
              ),
            },
          ]}
          detailGroups={[
            {
              items: [
                {
                  label: t("columns.subtotal"),
                  render: (item) => `$${item.subtotal.toLocaleString("es-CO")}`,
                },
                {
                  label: t("columns.taxes"),
                  render: (item) => `$${item.tax.toLocaleString("es-CO")}`,
                },
                {
                  label: t("columns.discount"),
                  render: (item) => (
                    <span className={item.discount > 0 ? "text-red-500" : ""}>
                      -${item.discount.toLocaleString("es-CO")}
                    </span>
                  ),
                },
                {
                  label: t("columns.payment"),
                  render: (item) =>
                    `$${(item.payment_amount ?? item.total).toLocaleString("es-CO")}`,
                },
              ],
            },
            {
              items: [
                {
                  label: t("columns.register"),
                  render: (item) => item.cash_register_name,
                },
                {
                  label: t("columns.cashier"),
                  render: (item) => item.employee_name || "-",
                },
                {
                  label: t("columns.change"),
                  render: (item) =>
                    item.change_amount !== null
                      ? `$${item.change_amount.toLocaleString("es-CO")}`
                      : "-",
                },
                {
                  label: t("columns.date"),
                  render: (item) =>
                    formatSaleDateTime(
                      item.sale_date || item.created_at,
                      item.sale_timezone,
                    ),
                },
              ],
            },
            {
              items: [
                {
                  label: t("columns.electronicInvoice"),
                  render: (item) =>
                    item.has_electronic_invoice
                      ? t("labels.yes")
                      : t("labels.no"),
                  hidden: () => !canUseElectronicInvoicing,
                },
                {
                  label: t("columns.cufe"),
                  render: (item) => item.fiscal_uid || "-",
                  hidden: (item) =>
                    !canUseElectronicInvoicing ||
                    !item.has_electronic_invoice ||
                    !item.fiscal_uid,
                },
                {
                  label: t("columns.dianStatus"),
                  render: (item) => item.electronic_invoice_status || "-",
                  hidden: (item) =>
                    !canUseElectronicInvoicing ||
                    !item.has_electronic_invoice ||
                    !item.electronic_invoice_status,
                },
                {
                  label: t("columns.notes"),
                  render: (item) => item.notes || "-",
                },
              ],
            },
          ]}
          statusBadge={(item) => {
            const statusMap: Record<string, { label: string; variant: any }> = {
              completed: { label: t("status.completed"), variant: "default" },
              returned: { label: t("status.returned"), variant: "secondary" },
              canceled: { label: t("status.canceled"), variant: "destructive" },
            };
            const config = statusMap[item.status] || {
              label: item.status,
              variant: "default",
            };
            return <Badge variant={config.variant}>{config.label}</Badge>;
          }}
        />
      </div>

      {totalPages > 1 && (
        <div className="mt-auto py-4">
          <PaginationTable
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            isLoading={isFetching}
          />
        </div>
      )}

      <Sheet
        open={saleDetailOpen}
        onOpenChange={(open) => {
          setSaleDetailOpen(open);
          if (!open) setSaleDetail(null);
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-3xl max-h-screen overflow-hidden p-0 gap-0"
        >
          <SheetHeader>
            <SheetTitle>
              {t("sheet.saleDetailTitle", {
                saleNumber: saleDetail?.sale?.sale_number ?? "-",
              })}
            </SheetTitle>
            <SheetDescription>
              {t("sheet.saleDetailDescription")}
            </SheetDescription>
          </SheetHeader>

          <div className="overflow-y-auto px-4 pb-4 space-y-4">
            {!saleDetail ? (
              <div className="text-sm text-muted-foreground">
                {loadingSaleDetail
                  ? t("sheet.loadingSaleDetail")
                  : t("sheet.noDetail")}
              </div>
            ) : (
              <>
                {canUseElectronicInvoicing &&
                  saleDetail.has_electronic_invoice && (
                    <div className="space-y-1 text-sm">
                      <Text>{t("sheet.electronicInvoiceTitle")}</Text>
                      <Text>
                        <span className="text-muted-foreground">
                          {t("sheet.labels.status")}:{" "}
                        </span>
                        {loadingSaleDetail ? (
                          <Skeleton className="inline-flex h-4 w-20 align-middle" />
                        ) : (
                          saleDetail.fiscal?.status || "-"
                        )}
                      </Text>
                      <Text>
                        <span className="text-muted-foreground">
                          {t("sheet.labels.sequence")}:{" "}
                        </span>
                        {loadingSaleDetail ? (
                          <Skeleton className="inline-flex h-4 w-28 align-middle" />
                        ) : (
                          saleDetail.fiscal?.invoice_number || "-"
                        )}
                      </Text>
                      <Text className="break-all">
                        <span className="text-muted-foreground">
                          {t("sheet.labels.cufe")}:{" "}
                        </span>
                        {loadingSaleDetail ? (
                          <Skeleton className="inline-flex h-4 w-56 align-middle" />
                        ) : (
                          saleDetail.fiscal?.fiscal_uid || "-"
                        )}
                      </Text>
                    </div>
                  )}

                <div className="grid gap-4 sm:grid-cols-2 pt-1">
                  <div className="space-y-1 text-sm">
                    <Text>{t("sheet.saleDataTitle")}</Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.labels.saleNumber")}:{" "}
                      </span>
                      #{saleDetail.sale.sale_number ?? "-"}
                    </Text>
                    <Text className="capitalize">
                      <span className="text-muted-foreground">
                        {t("sheet.labels.paymentMethod")}:{" "}
                      </span>
                      {formatPaymentMethodLabel(saleDetail.sale.payment_method)}
                    </Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.labels.date")}:{" "}
                      </span>
                      {formatSaleDateTime(
                        saleDetail.sale.sale_date || saleDetail.sale.created_at,
                        saleDetail.sale.sale_timezone,
                      )}
                    </Text>
                    <Text className="capitalize">
                      <span className="text-muted-foreground">
                        {t("sheet.labels.saleStatus")}:{" "}
                      </span>
                      {formatStatusLabel(saleDetail.sale.status)}
                    </Text>
                  </div>

                  <div className="space-y-1 text-sm">
                    <Text>{t("sheet.serviceDataTitle")}</Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.labels.customer")}:{" "}
                      </span>
                      {saleDetail.sale.customer_name || t("labels.none")}
                    </Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.labels.cashier")}:{" "}
                      </span>
                      {saleDetail.sale.employee_name || "-"}
                    </Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.labels.register")}:{" "}
                      </span>
                      {saleDetail.sale.cash_register_name || "-"}
                    </Text>
                  </div>
                </div>

                <div className="space-y-2">
                  <SectionTitle className="font-medium">
                    {t("sheet.productsTitle", {
                      count: countSaleItemsQuantity(saleDetail.items),
                    })}
                  </SectionTitle>
                  {loadingSaleDetail && saleDetail.items.length === 0 ? (
                    <div className="space-y-2">
                      {Array.from({ length: 3 }).map((_, idx) => (
                        <div
                          key={`sk-item-${idx}`}
                          className="grid gap-2 py-2 text-sm sm:grid-cols-12 border-b last:border-0"
                        >
                          <div className="sm:col-span-4">
                            <Skeleton className="h-4 w-40" />
                          </div>
                          <div className="sm:col-span-2">
                            <Skeleton className="h-4 w-14" />
                          </div>
                          <div className="sm:col-span-2">
                            <Skeleton className="h-4 w-20" />
                          </div>
                          <div className="sm:col-span-2">
                            <Skeleton className="h-4 w-20" />
                          </div>
                          <div className="sm:col-span-2 flex justify-end">
                            <Skeleton className="h-4 w-20" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : saleDetail.items.length === 0 ? (
                    <div className="py-2 text-sm text-muted-foreground">
                      {t("sheet.noProducts")}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-190 text-sm">
                        <thead>
                          <tr className="border-b text-muted-foreground font-normal">
                            <th className="py-2 text-left">
                              {t("sheet.table.product")}
                            </th>
                            <th className="py-2 text-right">
                              {t("sheet.table.quantity")}
                            </th>
                            <th className="py-2 text-right">
                              {t("sheet.table.unit")}
                            </th>
                            <th className="py-2 text-right">
                              {t("sheet.table.discount")}
                            </th>
                            <th className="py-2 text-right">
                              {t("sheet.table.total")}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {saleDetail.items.map((line, index) => (
                            <tr
                              key={line.id}
                              className="border-b last:border-0"
                            >
                              <td className="py-2">
                                {index + 1}. {line.name}
                              </td>
                              <td className="py-2 text-right">
                                <span title={getSaleItemQuantityTooltip(line)}>
                                  {formatSaleItemQuantity(line)}
                                </span>
                              </td>
                              <td className="py-2 text-right">
                                {formatMoney(line.unit_price)}
                              </td>
                              <td className="py-2 text-right">
                                {formatMoney(line.discount_amount)}
                              </td>
                              <td className="py-2 text-right">
                                {formatMoney(resolveLineTotal(line))}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="flex">
                  <div className="ml-auto w-full max-w-xs space-y-1 text-sm text-right">
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.summary.subtotal")}:{" "}
                      </span>
                      {formatMoney(saleDetail.sale.subtotal)}
                    </Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.summary.taxes")}:{" "}
                      </span>
                      {formatMoney(saleDetail.sale.tax_total)}
                    </Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.summary.discount")}:{" "}
                      </span>
                      {formatMoney(saleDetail.sale.discount_total)}
                    </Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.summary.received")}:{" "}
                      </span>
                      {formatMoney(saleDetail.sale.money_received ?? 0)}
                    </Text>
                    <Text>
                      <span className="text-muted-foreground">
                        {t("sheet.summary.change")}:{" "}
                      </span>
                      {formatMoney(saleDetail.sale.change_amount ?? 0)}
                    </Text>
                    <Text className="text-base font-semibold">
                      <span className="text-muted-foreground">
                        {t("sheet.summary.total")}:{" "}
                      </span>
                      {formatMoney(saleDetail.sale.grand_total)}
                    </Text>
                  </div>
                </div>
              </>
            )}
          </div>

          <SheetFooter>
            <Button
              variant="outline"
              className="w-fit"
              onClick={() => {
                setSaleDetailOpen(false);
                setSaleDetail(null);
              }}
            >
              {t("actions.close")}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingAction?.action === "returned"
                ? t("dialogs.statusChange.refundTitle")
                : t("dialogs.statusChange.cancelTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingAction?.action === "returned"
                ? t("dialogs.statusChange.refundDescription")
                : t("dialogs.statusChange.cancelDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingAction(null)}>
              {t("actions.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!pendingAction) return;
                await handleUpdateStatus(
                  pendingAction.saleId,
                  pendingAction.cashRegisterId,
                  pendingAction.action,
                );
                setPendingAction(null);
                refetch();
              }}
            >
              {t("actions.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog
        open={Boolean(pendingEmailSale)}
        onOpenChange={(open) => {
          if (!open) setPendingEmailSale(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("dialogs.email.title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("dialogs.email.description")}{" "}
              <span className="font-medium">
                {maskEmail(pendingEmailSale?.customer_email)}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingEmailSale(null)}>
              {t("actions.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!pendingEmailSale) return;
                try {
                  const documentId = String(
                    pendingEmailSale.fiscal_uid || pendingEmailSale.sale_number || "",
                  );
                  if (!documentId) {
                    toast.error(t("errors.missingInvoiceIdentifier"));
                    return;
                  }
                  await sendInvoiceByEmailAction({
                    storeId: activeStore?.id || "",
                    lang,
                    toEmail: pendingEmailSale.customer_email || "",
                    documentId,
                    customerName: pendingEmailSale.customer_name,
                    saleNumber: pendingEmailSale.sale_number,
                    totalAmount: pendingEmailSale.total,
                    issuedAt:
                      pendingEmailSale.sale_date || pendingEmailSale.created_at,
                    paymentMethod: formatPaymentMethodLabel(
                      pendingEmailSale.payment_method,
                    ),
                    subtotal: pendingEmailSale.subtotal,
                    taxAmount: pendingEmailSale.tax,
                    discountAmount: pendingEmailSale.discount,
                    itemsQuantity: pendingEmailSale.total_items_quantity,
                    employeeName: pendingEmailSale.employee_name,
                    cashRegisterName: pendingEmailSale.cash_register_name,
                    timeZone: pendingEmailSale.sale_timezone ?? activeStore?.timezone ?? null,
                  });
                  toast.success(t("toasts.invoiceSentByEmail"));
                  setPendingEmailSale(null);
                } catch (error: any) {
                  toast.error(error?.message || t("errors.sendEmailFailed"));
                }
              }}
            >
              {t("actions.sendEmail")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
