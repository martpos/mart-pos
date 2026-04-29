"use client";

import {
  deleteElectronicInvoiceAction,
  downloadElectronicInvoiceDocumentAction,
  getElectronicInvoiceDetailAction,
  getElectronicInvoicesAction,
  getFiscalSetupStatusAction,
  processFiscalCreditNoteAction,
  retryElectronicInvoiceAction,
  sendInvoiceByEmailAction,
  type ElectronicInvoiceRow,
} from "@features/fiscal";
import { getStoreFiscalProfileAction } from "@features/stores";
import { GenericExpandableList } from "@features/pos";
import { GenericListSkeleton } from "@features/pos";
import { PaginationTable } from "@features/pos";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  type ElectronicInvoiceStatusFilter,
  useElectronicInvoicingFilters,
} from "@features/pos";
import {
  useActiveStoreEnvironment,
  useStore,
  useStoreDateFormatter,
} from "@features/stores";
import { supportsElectronicInvoicingByCountry } from "@features/fiscal";
import { getCoReferenceCodesByCategory } from "@/data/fiscal-catalogs";
import { formatDateTime as formatDateTimeValue } from "@/lib/format/date-time";
import { cn } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  IconCopy,
  IconExternalLink,
  IconFileDescription,
  IconFileTypePdf,
  IconFilterOff,
  IconHistoryOff,
  IconMail,
  IconRefresh,
  IconReceipt,
  IconSearchOff,
  IconSend,
  IconTrash,
} from "@tabler/icons-react";
import { PDFDocument, StandardFonts, type PDFFont, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

function statusBadgeClass(status: string) {
  if (status === "validated") return "bg-emerald-500/10 text-emerald-700";
  if (status === "submitted") return "bg-sky-500/10 text-sky-700";
  if (status === "failed") return "bg-red-500/10 text-red-700";
  return "bg-muted text-muted-foreground";
}

function canRetryInvoice(status: string) {
  const normalized = String(status || "").toLowerCase();
  return (
    normalized === "failed" ||
    normalized === "submitted" ||
    normalized === "draft" ||
    normalized === "processing" ||
    normalized === "pending"
  );
}

function canCreateCreditNote(invoice: ElectronicInvoiceRow) {
  return (
    String(invoice.status || "").toLowerCase() === "validated" &&
    Number(invoice.credit_notes_count ?? 0) === 0
  );
}

function canDeleteInFactus(invoice: ElectronicInvoiceRow) {
  const status = String(invoice.status || "").toLowerCase();
  if (status === "validated" || status === "draft") return false;
  return Boolean(
    invoice.provider_document_id || invoice.invoice_number || invoice.fiscal_uid,
  );
}

function getExternalInvoiceIdentifier(invoice: ElectronicInvoiceRow) {
  return (
    invoice.provider_document_id ??
    invoice.invoice_number ??
    invoice.fiscal_uid ??
    null
  );
}

const ELECTRONIC_INVOICE_PROVIDER = "factus" as const;
const CREDIT_NOTE_CORRECTION_CONCEPTS = getCoReferenceCodesByCategory(
  "credit_note_correction_concept",
);

function hasFiscalProfileConfigured(profile: any) {
  if (!profile || profile.exists !== true) return false;
  return Boolean(
    String(profile.legal_name || "").trim() &&
      String(profile.tax_id || "").trim() &&
      String(profile.email || "").trim() &&
      String(profile.address || "").trim(),
  );
}

function buildDianDocumentUrl(fiscal_uid: string, environment?: string | null) {
  const baseUrl =
    environment === "production"
      ? "https://catalogo-vpfe.dian.gov.co/User/SearchDocument"
      : "https://catalogo-vpfe-hab.dian.gov.co/User/SearchDocument";
  const params = new URLSearchParams({ DocumentKey: fiscal_uid });
  return `${baseUrl}?${params.toString()}`;
}

function formatPaymentForm(value?: string | null) {
  const code = String(value ?? "").trim();
  if (code === "1") return "Contado";
  if (code === "2") return "Crédito";
  return code || "-";
}

function formatPaymentMethod(
  methodCode?: string | null,
  salePaymentMethod?: string | null,
) {
  const normalizedSale = String(salePaymentMethod ?? "").toLowerCase();
  if (normalizedSale === "cash") return "Efectivo";
  if (normalizedSale === "card") return "Tarjeta";

  const code = String(methodCode ?? "").trim();
  if (code === "10") return "Efectivo";
  if (code === "48") return "Tarjeta";
  return code || "-";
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

function formatMoney(value: unknown) {
  const amount = toNumeric(value);
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDecimal(value: unknown) {
  const amount = toNumeric(value);
  return new Intl.NumberFormat("es-CO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function toNumeric(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const normalized = value.replace(/[^0-9,.-]/g, "").replace(/,/g, "");
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return Number(value ?? 0) || 0;
}

function formatDotThousands(value: unknown) {
  const amount = Math.round(toNumeric(value));
  return new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatPriceWithSymbol(value: unknown) {
  return `$ ${formatDotThousands(value)}`;
}

function formatTwoDecimals(value: unknown) {
  return toNumeric(value).toFixed(2);
}

function formatQuantity(value: unknown) {
  const numeric = toNumeric(value);
  const hasDecimals = Math.abs(numeric % 1) > Number.EPSILON;
  return hasDecimals
    ? numeric.toFixed(2).replace(/\.?0+$/, "")
    : String(Math.trunc(numeric));
}

function formatCurrencyTwoDecimals(value: unknown) {
  return `$ ${formatTwoDecimals(value)}`;
}

function formatPercent(value: unknown) {
  const numeric = toNumeric(value);
  const hasDecimals = Math.abs(numeric % 1) > Number.EPSILON;
  return `${hasDecimals ? numeric.toFixed(2).replace(/\.?0+$/, "") : String(Math.trunc(numeric))}%`;
}

function toArray<T = any>(value: any): T[] {
  if (Array.isArray(value)) return value as T[];
  if (Array.isArray(value?.data)) return value.data as T[];
  return [];
}

function normalizePdfText(value: string) {
  const base = String(value ?? "")
    .normalize("NFKC")
    .replace(/[\u00AD]/g, "") // soft hyphen
    .replace(/[\u200B-\u200D\uFEFF]/g, "") // zero-width chars
    .replace(/\p{Cf}/gu, "") // other formatting/invisible chars
    .replace(/\u00A0/g, " ") // non-breaking space
    .replace(/[Š]/g, "S")
    .replace(/[š]/g, "s")
    .replace(/\s+/g, " ")
    .trim();

  // Emails can come with composed diacritics or invisible chars; sanitize harder.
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

async function loadMartPosLogoDataUrl() {
  return await loadBlackSvgAsPngDataUrl("/logo-light.svg");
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
  texts: {
    invoiceTitle: string;
    businessData: string;
    customerData: string;
    productsTitle: string;
    tableProduct: string;
    tableUnitValue: string;
    tableQuantity: string;
    tableDiscount: string;
    tableVat: string;
    tableItemValue: string;
    tableCode: string;
    observations: string;
    noObservations: string;
    grossValue: string;
    taxableBase: string;
    vat: string;
    globalDiscount: string;
    globalSurcharge: string;
    totalInvoice: string;
    operationType: string;
    paymentForm: string;
    paymentMethod: string;
    dianData: string;
    economicActivity: string;
    resolutionNumber: string;
    prefix: string;
    range: string;
    validity: string;
    poweredBy: string;
    pageOneOfOne: string;
    standardOperation: string;
    cashPaymentForm: string;
    cashPaymentMethod: string;
    noNumber: string;
  };
}) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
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
    // Fallback defensivo para no bloquear descarga si falta la fuente.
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

  const line = (yPos: number) => {
    page.drawLine({
      start: { x: margin, y: yPos },
      end: { x: pageWidth - margin, y: yPos },
      thickness: 0.55,
      color: lineColor,
      opacity: 0.4,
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
  const operationType =
    invoice?.operation_type?.name ?? input.texts.standardOperation;
  const paymentForm =
    invoice?.payment_form?.name ?? input.texts.cashPaymentForm;
  const paymentMethod =
    invoice?.payment_method?.name ?? input.texts.cashPaymentMethod;

  const logoData = await loadMartPosLogoDataUrl();
  try {
    const markBytes = await fetch(logoData).then((r) => r.arrayBuffer());
    const markLogo = await pdfDoc.embedPng(markBytes);

    const markWidth = 34;
    const markHeight = (markLogo.height / markLogo.width) * markWidth;
    const logoTopY = y;
    const markY = logoTopY - markHeight;

    page.drawImage(markLogo, {
      x: pageWidth - margin - markWidth,
      y: markY,
      width: markWidth,
      height: markHeight,
    });
    y -= markHeight + 6;
  } catch {
    // ignore logo failures
  }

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
    input.texts.noNumber;
  const cufe = invoice?.fiscal_uid ?? "-";
  const validatedAt = invoice?.validated ?? invoice?.validated_at ?? "-";
  const observation = invoice?.observation ?? input.texts.noObservations;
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
  const grossValue = toNumeric(invoice?.gross_value);
  const taxableValue = toNumeric(invoice?.taxable_amount);
  const taxValue = toNumeric(invoice?.tax_amount);
  const discountValue = toNumeric(invoice?.discount_amount);
  const surchargeValue = toNumeric(invoice?.surcharge_amount);
  const total = toNumeric(
    invoice?.total ??
      invoice?.legal_monetary_totals?.payable_amount ??
      invoice?.total_amount,
  );
  const qrImage = invoice?.qr_image;
  let qrBottomY: number | null = null;
  const TYPE = {
    title: 11,
    subtitle: 9,
    section: 7.4,
    body: 7.4,
    small: 6.8,
    total: 9,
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
    } catch {
      // ignore qr errors
    }
  }

  if (qrBottomY !== null) {
    y = Math.min(y, qrBottomY - 24);
  }

  const headerGapTitle = 13;
  const headerBlockGap = 9;
  const headerBlockSize = TYPE.body;
  const titleText = input.texts.invoiceTitle;

  y -= 6;
  drawText(titleText, margin, y, TYPE.title, true);
  y -= headerGapTitle;
  y -= 6;
  const blocksTopY = y;
  const blockGapX = 26;
  const blockWidth = (pageWidth - margin * 2 - blockGapX) / 2;
  const leftX = margin;
  const rightX = margin + blockWidth + blockGapX;

  drawText(input.texts.businessData, leftX, blocksTopY, TYPE.section, true);
  drawText(input.texts.customerData, rightX, blocksTopY, TYPE.section, true);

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
    drawText(lineText, leftX, leftY, headerBlockSize);
    leftY -= headerBlockGap;
  });

  let rightY = blocksTopY - 9;
  customerHeaderLines.forEach((lineText) => {
    drawText(lineText, rightX, rightY, headerBlockSize);
    rightY -= headerBlockGap;
  });

  const blocksBottomY = Math.min(leftY, rightY) + 4;
  y = blocksBottomY - 6;
  y -= 14;

  const totalProductsByQuantity = items.reduce((acc: number, item: any) => {
    return acc + toNumeric(item?.quantity ?? 0);
  }, 0);
  const totalProductsLabel = Number.isInteger(totalProductsByQuantity)
    ? String(totalProductsByQuantity)
    : totalProductsByQuantity.toFixed(2);
  drawText(
    `${input.texts.productsTitle} - ${totalProductsLabel}`,
    margin,
    y,
    TYPE.title,
    true,
  );
  y -= 28;

  const xIndex = margin;
  const xProduct = margin + 24;
  const xItemTotal = pageWidth - margin;
  const xIva = xItemTotal - 78;
  const xDiscount = xIva - 56;
  const xQty = xDiscount - 54;
  const xUnit = xQty - 68;
  const tableTopY = y + 4;
  const rowLineColor = rgb(0.87, 0.87, 0.87);
  const tableHeaderSize = 6.9;

  const drawTextRight = (
    text: string,
    rightX: number,
    yPos: number,
    size = TYPE.body,
    isBold = false,
    color = textColor,
  ) => {
    const activeFont = isBold ? bold : font;
    const width = activeFont.widthOfTextAtSize(text, size);
    drawText(text, rightX - width, yPos, size, isBold, color);
  };

  drawText("#", xIndex, y, tableHeaderSize, true);
  drawText(input.texts.tableProduct, xProduct, y, tableHeaderSize, true);
  drawTextRight(input.texts.tableUnitValue, xUnit, y, tableHeaderSize, true);
  drawTextRight(input.texts.tableQuantity, xQty, y, tableHeaderSize, true);
  drawTextRight(input.texts.tableDiscount, xDiscount, y, tableHeaderSize, true);
  drawTextRight(input.texts.tableVat, xIva, y, tableHeaderSize, true);
  drawTextRight(input.texts.tableItemValue, xItemTotal, y, tableHeaderSize, true);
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
    const unitValue = toNumeric(item?.price ?? 0);
    const qtyValue = toNumeric(item?.quantity ?? 1);
    const discountRate = toNumeric(item?.discount_rate ?? 0);
    const ivaRate = toNumeric(item?.tax_rate ?? 0);
    const itemTotal = toNumeric(item?.total ?? 0);

    drawText(String(idx + 1), xIndex, y, TYPE.body);
    drawText(itemDesc[0], xProduct, y, TYPE.body);
    drawTextRight(formatPriceWithSymbol(unitValue), xUnit, y, TYPE.body);
    drawTextRight(formatQuantity(qtyValue), xQty, y, TYPE.body);
    drawTextRight(
      formatCurrencyTwoDecimals(discountRate),
      xDiscount,
      y,
      TYPE.body,
    );
    drawTextRight(formatPercent(ivaRate), xIva, y, TYPE.body);
    drawTextRight(formatPriceWithSymbol(itemTotal), xItemTotal, y, TYPE.body);

    y -= 8;
    drawText(
      `${input.texts.tableCode}: ${itemCode}`,
      xProduct,
      y,
      TYPE.small,
      false,
      mutedColor,
    );
    y -= 7;
    itemDesc.slice(1, 2).forEach((lineText: string) => {
      drawText(lineText, xProduct, y, TYPE.small, false, mutedColor);
      y -= 7;
    });
    y -= 3;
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

  if (y < tableTopY - 4) {
    y -= 2;
  }
  y -= 8;

  drawText(input.texts.observations, margin, y, TYPE.section, true);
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

  drawRightPair(input.texts.grossValue, formatMoney(grossValue), TYPE.body);
  drawRightPair(input.texts.taxableBase, formatMoney(taxableValue), TYPE.body);
  drawRightPair(input.texts.vat, formatMoney(taxValue), TYPE.body);
  drawRightPair(
    input.texts.globalDiscount,
    formatMoney(discountValue),
    TYPE.body,
  );
  drawRightPair(
    input.texts.globalSurcharge,
    formatMoney(surchargeValue),
    TYPE.body,
  );
  drawRightPair(
    input.texts.totalInvoice,
    formatMoney(total),
    TYPE.totalHighlight,
    true,
  );

  y -= 6;
  drawText(input.texts.operationType, margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(operationType), margin, y, TYPE.body);
  y -= 9;
  drawText(input.texts.paymentForm, margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(paymentForm), margin, y, TYPE.body);
  y -= 9;
  drawText(input.texts.paymentMethod, margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(paymentMethod), margin, y, TYPE.body);
  const footerStartY = 92;
  const footerLineGap = 7;
  const footerTextSize = 6.6;
  const footerMaxWidth = pageWidth - margin * 2;
  let footerY = footerStartY;
  drawText(input.texts.dianData, margin, footerY, footerTextSize, false, mutedColor);
  footerY -= footerLineGap;

  const footerLines = [
    `CUFE: ${clampText(String(cufe), 120)}`,
    `${input.texts.economicActivity}: ${company?.economic_activity ?? "-"}`,
    `${input.texts.resolutionNumber} ${numberingRange?.resolution_number ?? "-"}`,
    `${input.texts.prefix}: ${numberingRange?.prefix ?? "-"}`,
    `${input.texts.range}: ${numberingRange?.from ?? "-"} - ${numberingRange?.to ?? "-"}`,
    `${input.texts.validity}: ${numberingRange?.start_date ?? "-"} a ${numberingRange?.end_date ?? "-"}`,
  ];

  footerLines.forEach((lineText) => {
    const wrappedLines = wrapText(lineText, footerMaxWidth, footerTextSize);
    wrappedLines.forEach((wrappedLine) => {
      drawText(wrappedLine, margin, footerY, footerTextSize, false, mutedColor);
      footerY -= footerLineGap;
    });
  });
  footerY -= 14;
  {
    const poweredByText = input.texts.poweredBy;
    const poweredByWidth = font.widthOfTextAtSize(poweredByText, 5.8);
    drawText(
      poweredByText,
      (pageWidth - poweredByWidth) / 2,
      footerY,
      5.8,
      false,
      mutedColor,
    );
  }
  drawText(
    input.texts.pageOneOfOne,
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

export default function ElectronicInvoicingPage() {
  const { t } = useTranslation("app-store-electronic-invoicing");
  const router = useRouter();
  const [page, setPage] = useState(1);
  const activeStore = useStore((state) => state.activeStore);
  const storeId = activeStore?.id;
  const { environment } = useActiveStoreEnvironment(storeId);
  const storesHydrated = useStore((state) => state._hasHydrated);
  const storesLoaded = useStore((state) => state.isLoaded);
  const { formatDateTime } = useStoreDateFormatter();
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const formatInvoiceDateTime = (
    value: string | null | undefined,
    saleTimeZone?: string | null,
  ) =>
    formatDateTimeValue(value, {
      locale: lang,
      timeZone: saleTimeZone ?? activeStore?.timezone ?? null,
    });
  const canUseElectronicInvoicing = supportsElectronicInvoicingByCountry(
    activeStore?.country,
  );
  const formatPaymentFormLabel = (value?: string | null) => {
    const code = String(value ?? "").trim();
    if (code === "1") return t("paymentForms.cash");
    if (code === "2") return t("paymentForms.credit");
    return code || "-";
  };
  const formatPaymentMethodLabel = (
    methodCode?: string | null,
    salePaymentMethod?: string | null,
  ) => {
    const normalizedSale = String(salePaymentMethod ?? "").toLowerCase();
    if (normalizedSale === "cash") return t("paymentMethods.cash");
    if (normalizedSale === "card") return t("paymentMethods.card");
    const code = String(methodCode ?? "").trim();
    if (code === "10") return t("paymentMethods.cash");
    if (code === "48") return t("paymentMethods.card");
    return code || "-";
  };
  const formatStatusLabel = (status?: string | null) => {
    const normalized = String(status ?? "").toLowerCase();
    if (normalized === "draft") return t("status.draft");
    if (normalized === "submitted") return t("status.submitted");
    if (normalized === "validated") return t("status.validated");
    if (normalized === "failed") return t("status.failed");
    if (normalized === "processing") return t("status.processing");
    if (normalized === "pending") return t("status.pending");
    return status || "-";
  };
  const pdfTexts = {
    invoiceTitle: t("pdf.invoiceTitle"),
    businessData: t("pdf.businessData"),
    customerData: t("pdf.customerData"),
    productsTitle: t("pdf.productsTitle"),
    tableProduct: t("pdf.table.product"),
    tableUnitValue: t("pdf.table.unitValue"),
    tableQuantity: t("pdf.table.quantity"),
    tableDiscount: t("pdf.table.discount"),
    tableVat: t("pdf.table.vat"),
    tableItemValue: t("pdf.table.itemValue"),
    tableCode: t("pdf.table.code"),
    observations: t("pdf.observations"),
    noObservations: t("pdf.noObservations"),
    grossValue: t("pdf.grossValue"),
    taxableBase: t("pdf.taxableBase"),
    vat: t("pdf.vat"),
    globalDiscount: t("pdf.globalDiscount"),
    globalSurcharge: t("pdf.globalSurcharge"),
    totalInvoice: t("pdf.totalInvoice"),
    operationType: t("pdf.operationType"),
    paymentForm: t("pdf.paymentForm"),
    paymentMethod: t("pdf.paymentMethod"),
    dianData: t("pdf.dianData"),
    economicActivity: t("pdf.economicActivity"),
    resolutionNumber: t("pdf.resolutionNumber"),
    prefix: t("pdf.prefix"),
    range: t("pdf.range"),
    validity: t("pdf.validity"),
    poweredBy: t("pdf.poweredBy"),
    pageOneOfOne: t("pdf.pageOneOfOne"),
    standardOperation: t("pdf.standardOperation"),
    cashPaymentForm: t("pdf.cashPaymentForm"),
    cashPaymentMethod: t("pdf.cashPaymentMethod"),
    noNumber: t("pdf.noNumber"),
  };

  useEffect(() => {
    if (!storeId || canUseElectronicInvoicing) return;
    router.replace(`/${lang}/store/dashboard`);
  }, [canUseElectronicInvoicing, lang, router, storeId]);

  if (storeId && !canUseElectronicInvoicing) {
    return null;
  }
  const { status, search, setSearch, setStatus } =
    useElectronicInvoicingFilters();
  const queryClient = useQueryClient();
  const [invoiceToDelete, setInvoiceToDelete] =
    useState<ElectronicInvoiceRow | null>(null);
  const [invoiceToEmail, setInvoiceToEmail] =
    useState<ElectronicInvoiceRow | null>(null);
  const [invoiceToCreditNote, setInvoiceToCreditNote] =
    useState<ElectronicInvoiceRow | null>(null);
  const [creditNoteConceptCode, setCreditNoteConceptCode] = useState(
    CREDIT_NOTE_CORRECTION_CONCEPTS[0]?.code ?? "2",
  );
  const [creditNoteObservation, setCreditNoteObservation] = useState("");
  const fiscalProfileQuery = useQuery({
    queryKey: ["store-fiscal-profile-guard", storeId],
    queryFn: async () => {
      if (!storeId) return null;
      const { data, error } = await getStoreFiscalProfileAction(storeId);
      if (error) throw error;
      return data;
    },
    enabled: !!storeId,
    staleTime: 15_000,
  });
  const fiscalSetupQuery = useQuery({
    queryKey: [
      "fiscal-setup-status",
      storeId,
      environment,
      ELECTRONIC_INVOICE_PROVIDER,
    ],
    queryFn: async () => {
      if (!storeId) return null;
      const { data, error } = await getFiscalSetupStatusAction({
        storeId,
        environment,
        provider: ELECTRONIC_INVOICE_PROVIDER,
      });
      if (error) throw error;
      return data;
    },
    enabled: !!storeId,
    staleTime: 15_000,
  });

  const query = useQuery({
    queryKey: [
      "electronic-invoices",
      storeId,
      ELECTRONIC_INVOICE_PROVIDER,
      environment,
      status,
      search,
      page,
    ],
    queryFn: async () => {
      if (!storeId) return [] as ElectronicInvoiceRow[];
      const limit = 20;
      const offset = (page - 1) * limit;
      const { data, error } = await getElectronicInvoicesAction({
        storeId,
        provider: ELECTRONIC_INVOICE_PROVIDER,
        environment,
        status: status as ElectronicInvoiceStatusFilter,
        search: search.trim() || null,
        limit,
        offset,
      });
      if (error) throw error;
      return data;
    },
    enabled: !!storeId,
    staleTime: 10_000,
  });

  useEffect(() => {
    setPage(1);
  }, [status, search, storeId]);

  const retryMutation = useMutation({
    mutationFn: async (invoiceId: string) => {
      if (!storeId) throw new Error("STORE_NOT_FOUND");
      return retryElectronicInvoiceAction({ storeId, invoiceId });
    },
    onSuccess: () => {
      toast.success(t("toasts.retrySuccess"));
      queryClient.invalidateQueries({
        queryKey: ["electronic-invoices", storeId],
      });
    },
    onError: (error: any) => {
      toast.error(error?.message || t("toasts.retryError"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (invoice: ElectronicInvoiceRow) => {
      if (!storeId) throw new Error("STORE_NOT_FOUND");
      return deleteElectronicInvoiceAction({
        storeId,
        environment: invoice.environment,
        provider: invoice.provider ?? "factus",
        referenceCode: invoice.reference_code || "",
        status: invoice.status,
      });
    },
    onSuccess: (result) => {
      toast.success(result.message || t("toasts.deleteSuccess"));
      queryClient.invalidateQueries({
        queryKey: ["electronic-invoices", storeId],
      });
    },
    onError: (error: any) => {
      const message = String(error?.message || "");
      if (
        message.toLowerCase().includes("no se encontró el documento") ||
        message.toLowerCase().includes("not found")
      ) {
        toast.error(
          t("toasts.deleteNotFoundInFactus"),
        );
        return;
      }
      toast.error(message || t("toasts.deleteError"));
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async (input: {
      environment: "sandbox" | "production";
      invoiceNumber: string;
      format: "pdf" | "xml";
    }) => {
      if (!storeId) throw new Error("STORE_NOT_FOUND");
      return downloadElectronicInvoiceDocumentAction({
        storeId,
        environment: input.environment,
        invoiceNumber: input.invoiceNumber,
        format: input.format,
      });
    },
    onSuccess: (file) => {
      downloadBase64File(file.base64Content, file.fileName, file.mimeType);
      toast.success(t("toasts.downloadStarted"));
    },
    onError: (error: any) => {
      toast.error(error?.message || t("toasts.downloadError"));
    },
  });

  const martPdfMutation = useMutation({
    mutationFn: async (input: ElectronicInvoiceRow) => {
      if (!storeId) throw new Error("STORE_NOT_FOUND");
      const [invoiceDetailResult, fiscalProfileResult] = await Promise.all([
        getElectronicInvoiceDetailAction({
          storeId,
          environment: input.environment,
          provider: input.provider ?? "factus",
          invoiceNumber: input.invoice_number || "",
        }),
        getStoreFiscalProfileAction({
          storeId,
          environment: input.environment,
          provider: input.provider ?? "factus",
        }),
      ]);
      return {
        data: invoiceDetailResult.data,
        invoice: input,
        fiscalProfile: fiscalProfileResult.data,
      };
    },
    onSuccess: async ({ data, invoice, fiscalProfile }) => {
      await buildMartPosInvoicePdfFromFactus({
        factusPayload: data,
        fallbackInvoiceNumber: invoice.invoice_number || "",
        fallbackSaleNumber: invoice.sale_number ?? null,
        fallbackCustomerName: invoice.customer_name || null,
        fallbackCustomerDocument: invoice.customer_document || null,
        fallbackCompanyName: fiscalProfile?.legal_name || null,
        fallbackCompanyNit: fiscalProfile?.tax_id || null,
        fallbackCompanyDv: null,
        fallbackCompanyPhone: fiscalProfile?.phone || null,
        fallbackCompanyEmail: fiscalProfile?.email || null,
        fallbackCompanyAddress: fiscalProfile?.address || null,
        locale: lang,
        timeZone: invoice.sale_timezone ?? activeStore?.timezone,
        texts: pdfTexts,
      });
      toast.success(t("toasts.pdfGenerated"));
    },
    onError: (error: any) => {
      toast.error(error?.message || t("toasts.pdfGenerationError"));
    },
  });
  const sendEmailMutation = useMutation({
    mutationFn: async (item: ElectronicInvoiceRow) => {
      if (!storeId) throw new Error("STORE_NOT_FOUND");
      if (!item.customer_email) throw new Error("CUSTOMER_EMAIL_REQUIRED");
      const documentId = String(item.fiscal_uid || item.sale_number || item.sale_id);
      return sendInvoiceByEmailAction({
        storeId,
        lang,
        toEmail: item.customer_email,
        documentId,
        customerName: item.customer_name,
        saleNumber: item.sale_number,
        invoiceNumber: item.invoice_number,
        totalAmount: item.total_amount ?? item.sale_total,
        issuedAt: item.issue_date || item.created_at,
        paymentMethod: formatPaymentMethodLabel(
          item.payment_method_code,
          item.sale_payment_method,
        ),
        itemsQuantity: item.total_items_quantity,
        subtotal: item.sale_subtotal,
        taxAmount:
          toNumeric(item.total_amount ?? 0) - toNumeric(item.sale_subtotal ?? 0),
        discountAmount: 0,
        employeeName: item.sale_employee_name,
        cashRegisterName: item.cash_register_name,
        timeZone: item.sale_timezone ?? activeStore?.timezone ?? null,
      });
    },
    onSuccess: () => {
      toast.success(t("toasts.emailSent"));
      setInvoiceToEmail(null);
    },
    onError: (error: any) => {
      toast.error(error?.message || t("toasts.emailError"));
    },
  });
  const createCreditNoteMutation = useMutation({
    mutationFn: async (input: {
      invoice: ElectronicInvoiceRow;
      correctionConceptCode: string;
      observation: string;
    }) => {
      if (!storeId) throw new Error("STORE_NOT_FOUND");
      return processFiscalCreditNoteAction({
        storeId,
        electronicInvoiceId: input.invoice.id,
        correctionConceptCode: input.correctionConceptCode,
        observation: input.observation,
        environment: input.invoice.environment,
      });
    },
    onSuccess: (result) => {
      toast.success(
        t("toasts.creditNoteCreated", {
          number: result?.creditNoteNumber ?? "-",
        }),
      );
      setInvoiceToCreditNote(null);
      setCreditNoteObservation("");
      setCreditNoteConceptCode(CREDIT_NOTE_CORRECTION_CONCEPTS[0]?.code ?? "2");
      queryClient.invalidateQueries({
        queryKey: ["electronic-invoices", storeId],
      });
    },
    onError: (error: any) => {
      toast.error(error?.message || t("toasts.creditNoteError"));
    },
  });

  const list = query.data ?? [];
  const totalCount = list[0]?.total_count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / 20));

  if (!storesHydrated || !storesLoaded) {
    return (
      <div className="p-4">
        <GenericListSkeleton rows={6} columnsCount={4} />
      </div>
    );
  }

  if (!storeId) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        {t("messages.selectStore")}
      </div>
    );
  }

  if (fiscalProfileQuery.isLoading) {
    return (
      <div className="p-4">
        <GenericListSkeleton rows={6} columnsCount={4} />
      </div>
    );
  }

  if (!hasFiscalProfileConfigured(fiscalProfileQuery.data)) {
    return (
      <div className="p-4 flex h-full flex-col w-full gap-4 justify-center">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              <IconReceipt className="size-12 text-muted-foreground/50" />
            </EmptyMedia>
            <EmptyTitle>{t("empty.noFiscalProfile.title")}</EmptyTitle>
            <EmptyDescription>
              {t("empty.noFiscalProfile.description")}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href={`/${lang}/store/settings`}>
                {t("empty.noFiscalProfile.goToSettings")}
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 flex h-full flex-col w-full gap-4">
        {query.isLoading ? (
          <GenericListSkeleton rows={6} columnsCount={4} />
        ) : query.isError ? (
          <div className="rounded-md border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700">
            {t("messages.loadHistoryError")}
          </div>
        ) : list.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                {search.trim() ? (
                  <IconSearchOff className="size-12 text-muted-foreground/50" />
                ) : status !== "all" ? (
                  <IconFilterOff className="size-12 text-muted-foreground/50" />
                ) : (
                  <IconHistoryOff className="size-12 text-muted-foreground/50" />
                )}
              </EmptyMedia>
              <EmptyTitle>
                {search.trim()
                  ? t("empty.noMatches")
                  : status !== "all"
                    ? t("empty.noInvoicesForStatus", {
                        status: formatStatusLabel(status),
                      })
                    : t("empty.noInvoices")}
              </EmptyTitle>
              <EmptyDescription>
                {search.trim()
                  ? t("empty.searchDescription", { query: search })
                  : status !== "all"
                    ? t("empty.filterDescription", {
                        status: formatStatusLabel(status),
                      })
                    : t("empty.noInvoicesDescription")}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              {(search.trim() || status !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setStatus("all");
                    setSearch("");
                  }}
                >
                  {t("actions.clearFilters")}
                </Button>
              )}
            </EmptyContent>
          </Empty>
        ) : (
          <GenericExpandableList<ElectronicInvoiceRow>
            items={list}
            identifier={(item) => item.id}
            mainInfo={{
              title: (item) => item.invoice_number || t("list.noNumber"),
              subtitle: (item) => t("list.cufePrefix", { cufe: item.fiscal_uid || "-" }),
              mobileSubtitle: (item) => item.customer_name || item.sale_id,
              showImageContainer: false,
            }}
            columns={[
              {
                label: t("list.columns.customer"),
                render: (item) => item.customer_name || "-",
              },
              {
                label: t("list.columns.document"),
                render: (item) => item.customer_document || "-",
              },
              {
                label: t("list.columns.total"),
                render: (item) =>
                  item.total_amount !== null && item.total_amount !== undefined
                    ? formatMoney(item.total_amount)
                    : "-",
              },
            ]}
            statusBadge={(item) => (
              <Badge
                className={cn("capitalize", statusBadgeClass(item.status))}
              >
                {formatStatusLabel(item.status)}
              </Badge>
            )}
            actions={[
              {
                label: () => t("actions.createCreditNote"),
                icon: () => <IconRefresh className="size-4" />,
                onClick: (item) => {
                  setInvoiceToCreditNote(item);
                  setCreditNoteConceptCode(
                    CREDIT_NOTE_CORRECTION_CONCEPTS[0]?.code ?? "2",
                  );
                  setCreditNoteObservation(
                    t("dialogs.creditNote.defaultObservation", {
                      invoiceNumber:
                        item.invoice_number || item.reference_code || item.id,
                    }),
                  );
                },
                hidden: (item) =>
                  !canCreateCreditNote(item) ||
                  fiscalSetupQuery.data?.has_credit_note_range === false,
              },
              {
                label: () => t("actions.downloadPdf"),
                icon: () => <IconFileTypePdf className="size-4" />,
                onClick: (item) => martPdfMutation.mutate(item),
                hidden: (item) => !item.invoice_number,
              },
              {
                label: () => t("actions.downloadXml"),
                icon: () => <IconFileDescription className="size-4" />,
                onClick: (item) =>
                  downloadMutation.mutate({
                    environment: item.environment,
                    invoiceNumber: item.invoice_number || "",
                    format: "xml",
                  }),
                hidden: (item) => !item.invoice_number,
              },
              {
                label: () => t("actions.viewInDian"),
                icon: () => <IconReceipt className="size-4" />,
                onClick: (item) => {
                  if (!item.fiscal_uid) return;
                  const dianUrl = buildDianDocumentUrl(
                    item.fiscal_uid,
                    item.environment,
                  );
                  window.open(dianUrl, "_blank", "noopener,noreferrer");
                },
                hidden: (item) => !item.fiscal_uid,
              },
              {
                label: () => t("actions.copyDianLink"),
                icon: () => <IconCopy className="size-4" />,
                onClick: async (item) => {
                  if (!item.fiscal_uid) return;
                  try {
                    const dianUrl = buildDianDocumentUrl(
                      item.fiscal_uid,
                      item.environment,
                    );
                    await navigator.clipboard.writeText(dianUrl);
                    toast.success(t("toasts.dianLinkCopied"));
                  } catch {
                    toast.error(t("toasts.copyError"));
                  }
                },
                hidden: (item) => !item.fiscal_uid,
              },
              {
                label: () => t("actions.copyCufe"),
                icon: () => <IconCopy className="size-4" />,
                onClick: async (item) => {
                  if (!item.fiscal_uid) return;
                  try {
                    await navigator.clipboard.writeText(item.fiscal_uid);
                    toast.success(t("toasts.cufeCopied"));
                  } catch {
                    toast.error(t("toasts.copyError"));
                  }
                },
                hidden: (item) => !item.fiscal_uid,
              },
              {
                label: () => t("actions.copySaleId"),
                icon: () => <IconCopy className="size-4" />,
                onClick: async (item) => {
                  if (
                    item.sale_number === null ||
                    item.sale_number === undefined
                  )
                    return;
                  try {
                    await navigator.clipboard.writeText(
                      String(item.sale_number),
                    );
                    toast.success(t("toasts.saleNumberCopied"));
                  } catch {
                    toast.error(t("toasts.copyError"));
                  }
                },
                hidden: (item) =>
                  item.sale_number === null || item.sale_number === undefined,
              },
              {
                label: () => t("actions.sendByEmail"),
                icon: () => <IconMail className="size-4" />,
                onClick: (item) => {
                  if (!item.customer_email) return;
                  setInvoiceToEmail(item);
                },
                hidden: (item) => !item.customer_email,
              },
              {
                label: () => t("actions.viewOnline"),
                icon: () => <IconExternalLink className="size-4" />,
                onClick: (item) => {
                  if (!item.fiscal_uid) return;
                  const href = `/${lang}/sale/${encodeURIComponent(item.fiscal_uid)}`;
                  window.open(href, "_blank", "noopener,noreferrer");
                },
                hidden: (item) => !item.fiscal_uid,
              },
              {
                label: () => t("actions.sendToDian"),
                icon: () => <IconSend className="size-4" />,
                onClick: (item) => retryMutation.mutate(item.id),
                hidden: (item) => !canRetryInvoice(item.status),
              },
              {
                label: () => t("actions.deleteUnvalidated"),
                icon: () => <IconTrash className="size-4" />,
                variant: "destructive",
                onClick: (item) => setInvoiceToDelete(item),
                hidden: (item) => !canDeleteInFactus(item),
              },
            ]}
            detailGroups={[
              {
                items: [
                  {
                    label: t("details.consecutive"),
                    render: (item) => {
                      const consecutive =
                        item.invoice_number || item.reference_code || null;
                      if (!consecutive) return "-";
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard
                              .writeText(String(consecutive))
                              .then(() => toast.success(t("toasts.consecutiveCopied")))
                              .catch(() => toast.error(t("toasts.copyError")));
                          }}
                          className="text-primary hover:underline underline-offset-2 cursor-pointer"
                        >
                          {consecutive}
                        </button>
                      );
                    },
                  },
                  {
                    label: t("details.sale"),
                    render: (item) => {
                      if (
                        item.sale_number === null ||
                        item.sale_number === undefined
                      )
                        return "-";
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard
                              .writeText(String(item.sale_number))
                              .then(() =>
                                toast.success(t("toasts.saleNumberCopied")),
                              )
                              .catch(() => toast.error(t("toasts.copyError")));
                          }}
                          className="text-primary hover:underline underline-offset-2 cursor-pointer"
                        >
                          {`#${item.sale_number}`}
                        </button>
                      );
                    },
                  },
                  {
                    label: t("details.cufe"),
                    render: (item) => {
                      if (!item.fiscal_uid) return "-";
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard
                              .writeText(String(item.fiscal_uid))
                              .then(() => toast.success(t("toasts.cufeCopied")))
                              .catch(() => toast.error(t("toasts.copyError")));
                          }}
                          className="text-primary text-nowrap text-ellipsis overflow-hidden hover:underline underline-offset-2 cursor-pointer"
                        >
                          <span className="text-foreground text-nowrap text-ellipsis overflow-hidden">
                            {item.fiscal_uid}
                          </span>
                        </button>
                      );
                    },
                  },
                  {
                    label: t("details.dianStatus"),
                    render: (item) => item.dian_status || "-",
                  },
                ],
              },
              {
                items: [
                  {
                    label: t("details.issueDate"),
                    render: (item) =>
                      formatInvoiceDateTime(item.issue_date, item.sale_timezone),
                  },
                  {
                    label: t("details.validatedAt"),
                    render: (item) =>
                      formatInvoiceDateTime(
                        item.validated_at,
                        item.sale_timezone,
                      ),
                  },
                  {
                    label: t("details.paymentForm"),
                    render: (item) => formatPaymentFormLabel(item.payment_form),
                  },
                  {
                    label: t("details.paymentMethod"),
                    render: (item) =>
                      formatPaymentMethodLabel(
                        item.payment_method_code,
                        item.sale_payment_method,
                      ),
                  },
                ],
              },
              {
                items: [
                  {
                    label: t("details.totalItems"),
                    render: (item) => item.total_items_quantity ?? "-",
                  },
                  {
                    label: t("details.creditNotes"),
                    render: (item) => item.credit_notes_count ?? 0,
                  },
                  {
                    label: t("details.employee"),
                    render: (item) => item.sale_employee_name || "-",
                  },
                  {
                    label: t("details.register"),
                    render: (item) => item.cash_register_name || "-",
                  },
                ],
              },
            ]}
          />
        )}
        {totalPages > 1 && (
          <div className="mt-auto py-4">
            <PaginationTable
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              isLoading={query.isFetching}
            />
          </div>
        )}
      </div>
      <AlertDialog
        open={Boolean(invoiceToDelete)}
        onOpenChange={(open) => {
          if (!open) setInvoiceToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("dialogs.delete.title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("dialogs.delete.description")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setInvoiceToDelete(null)}>
              {t("actions.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!invoiceToDelete) return;
                deleteMutation.mutate(invoiceToDelete);
                setInvoiceToDelete(null);
              }}
            >
              {t("actions.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog
        open={Boolean(invoiceToEmail)}
        onOpenChange={(open) => {
          if (!open) setInvoiceToEmail(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("dialogs.email.title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("dialogs.email.descriptionPrefix")}{" "}
              <span className="font-medium">
                {maskEmail(invoiceToEmail?.customer_email)}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setInvoiceToEmail(null)}>
              {t("actions.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!invoiceToEmail) return;
                sendEmailMutation.mutate(invoiceToEmail);
              }}
            >
              {t("actions.sendEmail")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Dialog
        open={Boolean(invoiceToCreditNote)}
        onOpenChange={(open) => {
          if (!open && !createCreditNoteMutation.isPending) {
            setInvoiceToCreditNote(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("dialogs.creditNote.title")}</DialogTitle>
            <DialogDescription>
              {t("dialogs.creditNote.description")}
            </DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!invoiceToCreditNote) return;
              createCreditNoteMutation.mutate({
                invoice: invoiceToCreditNote,
                correctionConceptCode: creditNoteConceptCode,
                observation: creditNoteObservation.trim(),
              });
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="credit-note-invoice-number">
                  {t("dialogs.creditNote.fields.invoiceNumber")}
                </Label>
                <Input
                  id="credit-note-invoice-number"
                  value={
                    invoiceToCreditNote?.invoice_number ||
                    invoiceToCreditNote?.reference_code ||
                    "-"
                  }
                  readOnly
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="credit-note-environment">
                  {t("dialogs.creditNote.fields.environment")}
                </Label>
                <Input
                  id="credit-note-environment"
                  value={invoiceToCreditNote?.environment || "-"}
                  readOnly
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="credit-note-cufe">
                {t("dialogs.creditNote.fields.cufe")}
              </Label>
              <Input
                id="credit-note-cufe"
                value={invoiceToCreditNote?.fiscal_uid || "-"}
                readOnly
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="credit-note-customer">
                {t("dialogs.creditNote.fields.customer")}
              </Label>
              <Input
                id="credit-note-customer"
                value={invoiceToCreditNote?.customer_name || "-"}
                readOnly
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="credit-note-concept">
                {t("dialogs.creditNote.fields.concept")}
              </Label>
              <Select
                value={creditNoteConceptCode}
                onValueChange={setCreditNoteConceptCode}
              >
                <SelectTrigger id="credit-note-concept">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CREDIT_NOTE_CORRECTION_CONCEPTS.map((concept) => (
                    <SelectItem key={concept.code} value={concept.code}>
                      {concept.code} - {concept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="credit-note-observation">
                {t("dialogs.creditNote.fields.observation")}
              </Label>
              <Textarea
                id="credit-note-observation"
                value={creditNoteObservation}
                onChange={(event) =>
                  setCreditNoteObservation(event.target.value)
                }
                placeholder={t("dialogs.creditNote.placeholders.observation")}
                rows={4}
                maxLength={500}
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setInvoiceToCreditNote(null)}
                disabled={createCreditNoteMutation.isPending}
              >
                {t("actions.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={
                  createCreditNoteMutation.isPending ||
                  !creditNoteConceptCode.trim() ||
                  !creditNoteObservation.trim()
                }
              >
                {createCreditNoteMutation.isPending
                  ? t("actions.creatingCreditNote")
                  : t("actions.confirmCreateCreditNote")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
