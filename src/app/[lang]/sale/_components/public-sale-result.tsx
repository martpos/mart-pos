"use client";

import {
  formatSaleItemQuantity,
  getSaleItemQuantityTooltip,
} from "@features/pos";
import { Icons } from "@/components/common/icons";
import { PageTitle, SectionTitle, Text } from "@/components/common/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime as formatDateTimeValue } from "@/lib/format/date-time";
import { IconChevronLeft, IconExternalLink } from "@tabler/icons-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface PublicSaleItem {
  description: string;
  code_reference: string | null;
  quantity: number;
  price: number;
  tax_amount: number;
  total_amount: number;
  measure_unit_code?: string | null;
  sale_unit_label?: string | null;
  product_kind?: string | null;
}

interface PublicSalePayload {
  found: boolean;
  has_electronic_invoice: boolean;
  has_dian_data: boolean;
  sale: {
    sale_number: number | null;
    sale_date: string | null;
    sale_timezone?: string | null;
    status: string | null;
    payment_method: string | null;
    subtotal: number | null;
    discount_total: number | null;
    tax_total: number | null;
    grand_total: number | null;
    currency_code: string | null;
    customer_name: string | null;
    company_name: string | null;
  };
  invoice: {
    environment?: "sandbox" | "production" | null;
    fiscal_uid: string | null;
    dian_status: string | null;
    validated_at: string | null;
    pdf_url: string | null;
  };
  actions: {
    can_download_pdf: boolean;
    can_copy_fiscal_uid: boolean;
    can_view_dian: boolean;
  };
  items: PublicSaleItem[];
}

function formatMoney(value: number | null | undefined) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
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

function formatCurrencyTwoDecimals(value: unknown) {
  return `$ ${formatTwoDecimals(value)}`;
}

function formatPercent(value: unknown) {
  const numeric = toNumeric(value);
  const hasDecimals = Math.abs(numeric % 1) > Number.EPSILON;
  return `${hasDecimals ? numeric.toFixed(2).replace(/\.?0+$/, "") : String(Math.trunc(numeric))}%`;
}

function formatDate(
  value: string | null | undefined,
  locale: string,
  timeZone?: string | null,
) {
  return formatDateTimeValue(value, {
    locale,
    timeZone,
  });
}

function normalizeCustomerName(value?: string | null, noneLabel = "-") {
  const text = String(value || "").trim();
  if (!text) return noneLabel;
  if (text.toLowerCase() === "cliente") return noneLabel;
  return text;
}

function formatPaymentMethod(
  value?: string | null,
  labels?: {
    cash: string;
    card: string;
    transfer: string;
  },
) {
  const method = String(value || "")
    .toLowerCase()
    .trim();
  if (method === "cash") return labels?.cash || "Cash";
  if (method === "card") return labels?.card || "Card";
  if (method === "transfer") return labels?.transfer || "Transfer";
  return value || "-";
}

function buildDianUrl(
  fiscal_uid: string,
  environment?: "sandbox" | "production" | null,
) {
  const baseUrl =
    environment === "production"
      ? "https://catalogo-vpfe.dian.gov.co/User/SearchDocument"
      : "https://catalogo-vpfe-hab.dian.gov.co/User/SearchDocument";
  const params = new URLSearchParams({ DocumentKey: fiscal_uid });
  return `${baseUrl}?${params.toString()}`;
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

async function createQrDataUrl(value: string) {
  const QRCode = (await import("qrcode")).default;
  return QRCode.toDataURL(value, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 384,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });
}

async function downloadPublicSalePdf(
  data: PublicSalePayload,
  lang: string,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  const [{ PDFDocument, StandardFonts, rgb }, fontkit] = await Promise.all([
    import("pdf-lib"),
    import("@pdf-lib/fontkit").then((mod) => mod.default),
  ]);

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  const page = pdfDoc.addPage([595.28, 841.89]); // A4

  let font: any;
  let bold: any;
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
  const pageHeight = page.getHeight();
  let y = page.getHeight() - 40;
  const textColor = rgb(0.1, 0.1, 0.1);
  const mutedColor = rgb(0.4, 0.4, 0.4);
  const lineColor = rgb(0.88, 0.88, 0.88);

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

  const drawTextRight = (
    text: string,
    rightX: number,
    yPos: number,
    size = 7.4,
    isBold = false,
    color = textColor,
  ) => {
    const activeFont = isBold ? bold : font;
    const width = activeFont.widthOfTextAtSize(text, size);
    drawText(text, rightX - width, yPos, size, isBold, color);
  };

  const drawRightPair = (
    label: string,
    value: string,
    size = TYPE.body,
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

  const line = (yPos: number) => {
    page.drawLine({
      start: { x: margin, y: yPos },
      end: { x: pageWidth - margin, y: yPos },
      thickness: 0.55,
      color: lineColor,
      opacity: 0.4,
    });
  };

  let qrBottomY: number | null = null;
  const qrValue = cufeFromPayload(data);
  const saleNumber = data.sale.sale_number ?? null;
  const publicSaleUrl =
    saleNumber !== null && saleNumber !== undefined
      ? `${window.location.origin}/${lang}/sale/${encodeURIComponent(String(saleNumber))}`
      : "";
  const qrUrl =
    data.has_dian_data && qrValue
      ? buildDianUrl(qrValue, data.invoice.environment ?? null)
      : publicSaleUrl;

  if (qrUrl) {
    try {
      const qrDataUrl = await createQrDataUrl(qrUrl);
      const qrBytes = await fetch(qrDataUrl).then((r) => r.arrayBuffer());
      const qr = await pdfDoc.embedPng(qrBytes);
      const qrSize = 66;
      page.drawImage(qr, {
        x: margin,
        y: pageHeight - margin - qrSize,
        width: qrSize,
        height: qrSize,
      });
      qrBottomY = pageHeight - margin - qrSize;
    } catch {
      // ignore qr failures
    }
  }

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
    y -= logoHeight + 8;
  } catch {
    y -= 16;
  }

  if (qrBottomY !== null) {
    y = Math.min(y, qrBottomY - 24);
  }

  const TYPE = {
    title: 11,
    section: 7.4,
    body: 7.4,
    small: 6.8,
  };

  const documentTitle =
    data.has_dian_data && cufeFromPayload(data)
      ? t("pdf.invoiceTitle")
      : t("pdf.saleTitle", { number: data.sale.sale_number ?? "-" });
  drawText(documentTitle, margin, y, TYPE.title, true);
  y -= 20;

  const leftX = margin;
  const blockGapX = 26;
  const blockWidth = (pageWidth - margin * 2 - blockGapX) / 2;
  const rightX = margin + blockWidth + blockGapX;
  drawText(t("pdf.businessData"), leftX, y, TYPE.section, true);
  drawText(t("pdf.customerData"), rightX, y, TYPE.section, true);
  y -= 9;

  const companyLines = [
    `${t("pdf.number")}: ${data.sale.sale_number ?? "-"}`,
    `${t("pdf.legalName")}: ${data.sale.company_name || "-"}`,
    `${t("pdf.currency")}: ${data.sale.currency_code || "COP"}`,
  ];
  const saleDate = formatDate(
    data.sale.sale_date,
    lang,
    data.sale.sale_timezone ?? null,
  );
  const customerLines = [
    `${t("pdf.customer")}: ${normalizeCustomerName(data.sale.customer_name, t("labels.none"))}`,
    `${t("pdf.date")}: ${saleDate}`,
    `${t("pdf.method")}: ${formatPaymentMethod(data.sale.payment_method, {
      cash: t("paymentMethods.cash"),
      card: t("paymentMethods.card"),
      transfer: t("paymentMethods.transfer"),
    })}`,
  ];

  let leftY = y;
  companyLines.forEach((lineText) => {
    drawText(lineText, leftX, leftY, TYPE.body);
    leftY -= 9;
  });

  let rightY = y;
  customerLines.forEach((lineText) => {
    drawText(lineText, rightX, rightY, TYPE.body);
    rightY -= 9;
  });

  y = Math.min(leftY, rightY) - 16;

  drawText(
    t("pdf.productsCount", { count: data.items.length }),
    margin,
    y,
    TYPE.title,
    true,
  );
  y -= 18;

  const xIndex = margin;
  const xProduct = margin + 24;
  const xTotal = pageWidth - margin;
  const xIva = xTotal - 78;
  const xDiscount = xIva - 56;
  const xQty = xDiscount - 54;
  const xUnit = xQty - 68;

  drawText("#", xIndex, y, 6.9, true);
  drawText(t("pdf.table.product"), xProduct, y, 6.9, true);
  drawTextRight(t("pdf.table.unitValue"), xUnit, y, 6.9, true);
  drawTextRight(t("pdf.table.quantity"), xQty, y, 6.9, true);
  drawTextRight(t("pdf.table.discount"), xDiscount, y, 6.9, true);
  drawTextRight(t("pdf.table.vat"), xIva, y, 6.9, true);
  drawTextRight(t("pdf.table.itemValue"), xTotal, y, 6.9, true);
  y -= 7;
  line(y);
  y -= 10;

  data.items.slice(0, 20).forEach((item, idx) => {
    const unitValue = toNumeric(item.price);
    const qtyValue = toNumeric(item.quantity);
    const discountValue = 0;
    const base = Math.max(0, unitValue * qtyValue - discountValue);
    const ivaRate = base > 0 ? (toNumeric(item.tax_amount) / base) * 100 : 0;

    drawText(String(idx + 1), xIndex, y, TYPE.body);
    drawText(
      String(item.description || "-").slice(0, 42),
      xProduct,
      y,
      TYPE.body,
    );
    drawTextRight(formatPriceWithSymbol(unitValue), xUnit, y, TYPE.body);
    drawTextRight(formatSaleItemQuantity(item), xQty, y, TYPE.body);
    drawTextRight(
      formatCurrencyTwoDecimals(discountValue),
      xDiscount,
      y,
      TYPE.body,
    );
    drawTextRight(formatPercent(ivaRate), xIva, y, TYPE.body);
    drawTextRight(
      formatPriceWithSymbol(item.total_amount),
      xTotal,
      y,
      TYPE.body,
    );
    y -= 8;
    drawText(
      `${t("pdf.code")}: ${item.code_reference || "-"}`,
      xProduct,
      y,
      TYPE.small,
      false,
      mutedColor,
    );
    y -= 9;
    if (idx < data.items.length - 1) {
      page.drawLine({
        start: { x: margin, y },
        end: { x: pageWidth - margin, y },
        thickness: 0.5,
        color: lineColor,
        opacity: 0.35,
      });
      y -= 8;
    }
  });

  y -= 18;
  drawRightPair(t("pdf.summary.grossValue"), formatMoney(data.sale.subtotal), TYPE.body);
  drawRightPair(t("pdf.summary.taxableBase"), formatMoney(data.sale.subtotal), TYPE.body);
  drawRightPair(t("pdf.summary.vat"), formatMoney(data.sale.tax_total), TYPE.body);
  drawRightPair(t("pdf.summary.invoiceTotal"), formatMoney(data.sale.grand_total), 9, true);

  const footerStartY = 92;
  let footerY = footerStartY;

  if (data.has_dian_data && cufeFromPayload(data)) {
    drawText(t("pdf.dianData"), margin, footerY, 7, false, mutedColor);
    footerY -= 8;
    drawText(
      `CUFE: ${cufeFromPayload(data)}`,
      margin,
      footerY,
      6.6,
      false,
      mutedColor,
    );
  }

  const poweredByText =
    t("pdf.poweredBy");
  const poweredByWidth = font.widthOfTextAtSize(poweredByText, 5.8);
  drawText(
    poweredByText,
    (pageWidth - poweredByWidth) / 2,
    24,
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
  a.download = `factura-martpos-${data.sale.sale_number ?? t("labels.sale")}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function cufeFromPayload(data: PublicSalePayload) {
  return String(data.invoice.fiscal_uid || "").trim();
}

export function PublicSaleResult({ data }: { data: PublicSalePayload }) {
  const { t } = useTranslation("app-sale");
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const saleTimeZone = data.sale.sale_timezone ?? null;
  const cufe = cufeFromPayload(data);
  const canViewDian = data.actions.can_view_dian && Boolean(cufe);
  const canCopyCufe = data.actions.can_copy_fiscal_uid && Boolean(cufe);
  const showDianSection = data.has_dian_data && Boolean(cufe);
  const paymentMethodLabels = {
    cash: t("paymentMethods.cash"),
    card: t("paymentMethods.card"),
    transfer: t("paymentMethods.transfer"),
  };
  const statusMap: Record<string, string> = {
    completed: t("status.completed"),
    canceled: t("status.canceled"),
    returned: t("status.returned"),
  };

  return (
    <div className="space-y-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button
            asChild
            variant="link"
            size="sm"
            className="h-auto px-0! py-0!"
          >
            <Link href={`/${lang}/sale`}>
              <IconChevronLeft className="mr-1 size-4" />
              {t("actions.searchAnotherInvoice")}
            </Link>
          </Button>
          <Icons.logo className="h-6 w-6" />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <PageTitle className="text-xl">
              {t("result.saleTitle", { number: data.sale.sale_number ?? "-" })}
            </PageTitle>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  data.sale.status === "completed" ? "default" : "outline"
                }
                className="capitalize"
              >
                {statusMap[String(data.sale.status || "").toLowerCase()] ||
                  data.sale.status ||
                  "-"}
              </Badge>
              {data.has_electronic_invoice && (
                <Badge variant="secondary">{t("labels.electronicInvoice")}</Badge>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="link"
              size="sm"
              className="cursor-pointer"
              onClick={async () => {
                try {
                  await downloadPublicSalePdf(data, lang, t);
                  toast.success(t("toasts.pdfGenerated"));
                } catch {
                  toast.error(t("errors.pdfGenerationFailed"));
                }
              }}
            >
              {t("actions.downloadPdf")}
            </Button>
            {showDianSection && (
              <Button
                variant="link"
                size="sm"
                className="cursor-pointer"
                onClick={async () => {
                  if (!canCopyCufe) return;
                  try {
                    await navigator.clipboard.writeText(cufe);
                    toast.success(t("toasts.cufeCopied"));
                  } catch {
                    toast.error(t("errors.copyCufeFailed"));
                  }
                }}
                disabled={!canCopyCufe}
              >
                {t("actions.copyCufe")}
              </Button>
            )}
            {showDianSection && (
              <Button
                size="lg"
                variant="secondary"
                className="cursor-pointer"
                onClick={() => {
                  if (!canViewDian) return;
                  const dianUrl = buildDianUrl(
                    cufe,
                    data.invoice.environment ?? null,
                  );
                  window.open(dianUrl, "_blank", "noopener,noreferrer");
                }}
                disabled={!canViewDian}
              >
                <IconExternalLink className="mr-2 size-4" />
                {t("actions.viewInDian")}
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Text variant="caption">{t("fields.customer")}</Text>
            <Text>{normalizeCustomerName(data.sale.customer_name, t("labels.none"))}</Text>
          </div>
          <div>
            <Text variant="caption">{t("fields.company")}</Text>
            <Text>{data.sale.company_name || "-"}</Text>
          </div>
          <div>
            <Text variant="caption">{t("fields.date")}</Text>
            <Text>{formatDate(data.sale.sale_date, lang, saleTimeZone)}</Text>
          </div>
          <div>
            <Text variant="caption">{t("fields.paymentMethod")}</Text>
            <Text>{formatPaymentMethod(data.sale.payment_method, paymentMethodLabels)}</Text>
          </div>
          {showDianSection && (
            <div>
              <Text variant="caption">{t("fields.validatedInDian")}</Text>
              <Text>{formatDate(data.invoice.validated_at, lang, saleTimeZone)}</Text>
            </div>
          )}
          {showDianSection && (
            <div className="sm:col-span-2 lg:col-span-3">
              <Text variant="caption">{t("fields.cufe")}</Text>
              <Text className="break-all">{cufe}</Text>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <SectionTitle className="font-medium">
            {t("result.productsTitle", { count: data.items.length })}
          </SectionTitle>
          {data.items.length === 0 ? (
            <Text variant="muted">{t("result.noProducts")}</Text>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-190 text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground font-normal">
                    <th className="py-2 text-left">{t("table.product")}</th>
                    <th className="py-2 text-right">{t("table.quantity")}</th>
                    <th className="py-2 text-right">{t("table.price")}</th>
                    <th className="py-2 text-right">{t("table.tax")}</th>
                    <th className="py-2 text-right">{t("table.total")}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item, index) => (
                    <tr
                      key={`${item.code_reference}-${index}`}
                      className="border-b last:border-0"
                    >
                      <td className="py-2">
                        <div className="flex flex-col">
                          <span>{item.description || "-"}</span>
                          <span className="text-xs text-muted-foreground">
                            {t("table.code")}: {item.code_reference || "-"}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 text-right">
                        <span title={getSaleItemQuantityTooltip(item)}>
                          {formatSaleItemQuantity(item)}
                        </span>
                      </td>
                      <td className="py-2 text-right">
                        {formatMoney(item.price)}
                      </td>
                      <td className="py-2 text-right">
                        {formatMoney(item.tax_amount)}
                      </td>
                      <td className="py-2 text-right">
                        {formatMoney(item.total_amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="ml-auto w-full max-w-xs space-y-2 text-right">
          <div className="space-y-0.5">
            <Text asChild variant="muted">
              <span>{t("summary.subtotal")}:</span>
            </Text>
            <Text asChild>
              <span>{formatMoney(data.sale.subtotal)}</span>
            </Text>
          </div>
          <div className="space-y-0.5">
            <Text asChild variant="muted">
              <span>{t("summary.taxes")}:</span>
            </Text>
            <Text asChild>
              <span>{formatMoney(data.sale.tax_total)}</span>
            </Text>
          </div>
          <div className="space-y-0.5">
            <Text asChild variant="muted">
              <span>{t("summary.discount")}:</span>
            </Text>
            <Text asChild>
              <span>{formatMoney(data.sale.discount_total)}</span>
            </Text>
          </div>
          <div className="space-y-0.5">
            <Text
              asChild
              variant="muted"
              className="text-base"
              weight="semibold"
            >
              <span>{t("summary.total")}:</span>
            </Text>
            <Text asChild className="text-base" weight="semibold">
              <span>{formatMoney(data.sale.grand_total)}</span>
            </Text>
          </div>
        </div>
      </div>
    </div>
  );
}
