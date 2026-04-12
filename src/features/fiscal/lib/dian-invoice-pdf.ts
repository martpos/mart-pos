"use client";

import { PDFDocument, StandardFonts, type PDFFont, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { formatDateTime } from "@/lib/format/date-time";

function downloadBlobPdf(bytes: Uint8Array, fileName: string) {
  const safeBytes = Uint8Array.from(bytes);
  const blob = new Blob([safeBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function buildDownloadTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .formatToParts(date)
    .reduce<Record<string, string>>((acc, part) => {
      if (part.type !== "literal") acc[part.type] = part.value;
      return acc;
    }, {});

  return `${parts.year ?? "0000"}-${parts.month ?? "00"}-${parts.day ?? "00"}_${parts.hour ?? "00"}-${parts.minute ?? "00"}-${parts.second ?? "00"}`;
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

function formatMoney(value: unknown) {
  const amount = toNumeric(value);
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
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

export interface MartPosInvoicePdfTexts {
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
}

export const DEFAULT_DIAN_INVOICE_PDF_TEXTS: MartPosInvoicePdfTexts = {
  invoiceTitle: "FACTURA ELECTRONICA DE VENTA",
  businessData: "Datos del negocio",
  customerData: "Datos del cliente",
  productsTitle: "Productos",
  tableProduct: "Producto",
  tableUnitValue: "Val. Unit",
  tableQuantity: "Cant.",
  tableDiscount: "Desc.",
  tableVat: "IVA",
  tableItemValue: "Val. Item",
  tableCode: "Cod",
  observations: "Observaciones",
  noObservations: "Sin observaciones",
  grossValue: "Valor Bruto",
  taxableBase: "Base Imponible",
  vat: "IVA",
  globalDiscount: "Descuento global(-)",
  globalSurcharge: "Recargo global(+)",
  totalInvoice: "Total Factura",
  operationType: "Tipo de operacion",
  paymentForm: "Forma de pago",
  paymentMethod: "Medio de pago",
  dianData: "Datos DIAN",
  economicActivity: "Actividad economica",
  resolutionNumber: "Resolucion No.",
  prefix: "Prefijo",
  range: "Rango",
  validity: "Vigencia",
  poweredBy: "Powered by martpos.app — Sistema POS y Facturación Electrónica",
  pageOneOfOne: "Pagina 1 de 1",
  standardOperation: "Estándar",
  cashPaymentForm: "Pago de contado",
  cashPaymentMethod: "Efectivo",
  noNumber: "Sin número",
};

export async function buildDianInvoicePdfFromFactus(input: {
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
  texts?: MartPosInvoicePdfTexts;
}) {
  const texts = input.texts ?? DEFAULT_DIAN_INVOICE_PDF_TEXTS;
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
    words.forEach((word) => {
      const candidate = current ? `${current} ${word}` : word;
      const width = font.widthOfTextAtSize(candidate, size);
      if (width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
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
    invoice?.operation_type?.name ?? texts.standardOperation;
  const paymentForm = invoice?.payment_form?.name ?? texts.cashPaymentForm;
  const paymentMethod =
    invoice?.payment_method?.name ?? texts.cashPaymentMethod;

  try {
    const logoData = await loadMartPosLogoDataUrl();
    const markBytes = await fetch(logoData).then((r) => r.arrayBuffer());
    const markLogo = await pdfDoc.embedPng(markBytes);
    const markWidth = 34;
    const markHeight = (markLogo.height / markLogo.width) * markWidth;
    page.drawImage(markLogo, {
      x: pageWidth - margin - markWidth,
      y: y - markHeight,
      width: markWidth,
      height: markHeight,
    });
    y -= markHeight + 6;
  } catch {}

  const issueDateRaw =
    invoice?.issue_date ?? invoice?.created_at ?? new Date().toISOString();
  const issueDate = formatDateTime(issueDateRaw, { locale: input.locale, timeZone: input.timeZone });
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
    texts.noNumber;
  const cufe = invoice?.cufe ?? "-";
  const validatedAt = invoice?.validated ?? invoice?.validated_at ?? "-";
  const observation = invoice?.observation ?? texts.noObservations;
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
  const companyMunicipality = formatMunicipality(
    establishment?.municipality_id ??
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
      const qrBytes = await fetch(qrImage.replace(/,\s+/, ",")).then((r) =>
        r.arrayBuffer(),
      );
      const qr = await pdfDoc.embedPng(qrBytes);
      const qrSize = 66;
      page.drawImage(qr, {
        x: margin,
        y: page.getHeight() - margin - qrSize,
        width: qrSize,
        height: qrSize,
      });
      y = Math.min(y, page.getHeight() - margin - qrSize - 24);
    } catch {}
  }

  y -= 6;
  drawText(texts.invoiceTitle, margin, y, TYPE.title, true);
  y -= 19;

  const blockGapX = 26;
  const blockWidth = (pageWidth - margin * 2 - blockGapX) / 2;
  const leftX = margin;
  const rightX = margin + blockWidth + blockGapX;
  const blocksTopY = y;

  drawText(texts.businessData, leftX, blocksTopY, TYPE.section, true);
  drawText(texts.customerData, rightX, blocksTopY, TYPE.section, true);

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

  y = Math.min(leftY, rightY) - 16;

  const totalProductsByQuantity = items.reduce(
    (acc: number, item: any) => acc + toNumeric(item?.quantity ?? 0),
    0,
  );
  drawText(
    `${texts.productsTitle} - ${
      Number.isInteger(totalProductsByQuantity)
        ? totalProductsByQuantity
        : totalProductsByQuantity.toFixed(2)
    }`,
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
  const rowLineColor = rgb(0.87, 0.87, 0.87);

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

  drawText("#", xIndex, y, 6.9, true);
  drawText(texts.tableProduct, xProduct, y, 6.9, true);
  drawTextRight(texts.tableUnitValue, xUnit, y, 6.9, true);
  drawTextRight(texts.tableQuantity, xQty, y, 6.9, true);
  drawTextRight(texts.tableDiscount, xDiscount, y, 6.9, true);
  drawTextRight(texts.tableVat, xIva, y, 6.9, true);
  drawTextRight(texts.tableItemValue, xItemTotal, y, 6.9, true);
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
    drawTextRight(formatCurrencyTwoDecimals(discountRate), xDiscount, y, TYPE.body);
    drawTextRight(formatPercent(ivaRate), xIva, y, TYPE.body);
    drawTextRight(formatPriceWithSymbol(itemTotal), xItemTotal, y, TYPE.body);
    y -= 8;
    drawText(
      `${texts.tableCode}: ${itemCode}`,
      xProduct,
      y,
      TYPE.small,
      false,
      mutedColor,
    );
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
  drawText(texts.observations, margin, y, TYPE.section, true);
  y -= 7;
  drawText(clampText(String(observation), 90), margin, y, TYPE.body, false, mutedColor);
  y -= 8;

  drawRightPair(texts.grossValue, formatMoney(grossValue), TYPE.body);
  drawRightPair(texts.taxableBase, formatMoney(taxableValue), TYPE.body);
  drawRightPair(texts.vat, formatMoney(taxValue), TYPE.body);
  drawRightPair(texts.globalDiscount, formatMoney(discountValue), TYPE.body);
  drawRightPair(texts.globalSurcharge, formatMoney(surchargeValue), TYPE.body);
  drawRightPair(texts.totalInvoice, formatMoney(total), TYPE.totalHighlight, true);

  y -= 6;
  drawText(texts.operationType, margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(operationType), margin, y, TYPE.body);
  y -= 9;
  drawText(texts.paymentForm, margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(paymentForm), margin, y, TYPE.body);
  y -= 9;
  drawText(texts.paymentMethod, margin, y, TYPE.section, true);
  y -= 8;
  drawText(String(paymentMethod), margin, y, TYPE.body);

  const footerStartY = 92;
  const footerLineGap = 7;
  const footerTextSize = 6.6;
  const footerMaxWidth = pageWidth - margin * 2;
  let footerY = footerStartY;
  drawText(texts.dianData, margin, footerY, footerTextSize, false, mutedColor);
  footerY -= footerLineGap;

  [
    `CUFE: ${clampText(String(cufe), 120)}`,
    `${texts.economicActivity}: ${company?.economic_activity ?? "-"}`,
    `${texts.resolutionNumber} ${numberingRange?.resolution_number ?? "-"}`,
    `${texts.prefix}: ${numberingRange?.prefix ?? "-"}`,
    `${texts.range}: ${numberingRange?.from ?? "-"} - ${numberingRange?.to ?? "-"}`,
    `${texts.validity}: ${numberingRange?.start_date ?? "-"} a ${numberingRange?.end_date ?? "-"}`,
  ].forEach((lineText) => {
    wrapText(lineText, footerMaxWidth, footerTextSize).forEach((wrappedLine) => {
      drawText(wrappedLine, margin, footerY, footerTextSize, false, mutedColor);
      footerY -= footerLineGap;
    });
  });

  footerY -= 14;
  const poweredByWidth = font.widthOfTextAtSize(texts.poweredBy, 5.8);
  drawText(
    texts.poweredBy,
    (pageWidth - poweredByWidth) / 2,
    footerY,
    5.8,
    false,
    mutedColor,
  );
  drawText(texts.pageOneOfOne, pageWidth - margin - 56, 24, TYPE.small, false, mutedColor);

  downloadBlobPdf(
    Uint8Array.from(await pdfDoc.save()),
    `factura-dian-${invoiceNumber}-${buildDownloadTimestamp()}.pdf`,
  );
}
