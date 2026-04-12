"use client";

import { PDFDocument, StandardFonts, type PDFFont, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { formatDateTime } from "@/lib/format/date-time";

export interface SalePdfData {
  saleId: string;
  invoiceId?: number | null;
  storeName: string;
  createdAt: string;
  method: "cash" | "card";
  format?: "a4" | "ticket";
  logoDataUrl?: string | null;
  locale?: string | null;
  timeZone?: string | null;
  items: Array<{
    name: string;
    qty: number;
    price: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  currencySymbol: string;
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

function formatMoney(value: unknown) {
  const numeric =
    typeof value === "number" ? value : Number(String(value ?? 0)) || 0;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  }).format(numeric);
}

export async function downloadSalePdf(data: SalePdfData) {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  const isTicket = data.format === "ticket";
  const ticketWidth = 226.8; // ~80mm
  const ticketHeight =
    220 + Math.max(1, data.items.length) * 16 + data.items.length * 6;
  const page = pdfDoc.addPage(
    isTicket ? [ticketWidth, ticketHeight] : [595.28, 841.89],
  ); // A4 / 80mm ticket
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

  const margin = isTicket ? 16 : 40;
  const pageWidth = page.getWidth();
  let y = 800;
  if (isTicket) y = page.getHeight() - 20;

  const colorText = rgb(0.1, 0.1, 0.1);
  const colorMuted = rgb(0.4, 0.4, 0.4);
  const lineColor = rgb(0.9, 0.9, 0.9);

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size = 10,
    isBold = false,
    color = colorText,
  ) => {
    page.drawText(text, {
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

  const wrapText = (text: string, maxWidth: number, size: number) => {
    const words = text.split(" ");
    const lines: string[] = [];
    let current = "";
    words.forEach((w) => {
      const test = current ? `${current} ${w}` : w;
      if (font.widthOfTextAtSize(test, size) <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = w;
      }
    });
    if (current) lines.push(current);
    return lines.length ? lines : [text];
  };

  // Header logo (same style as sales history)
  if (!isTicket) {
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
  } else if (data.logoDataUrl) {
    try {
      const logoBytes = await fetch(data.logoDataUrl).then((r) =>
        r.arrayBuffer(),
      );
      const logo = data.logoDataUrl.includes("png")
        ? await pdfDoc.embedPng(logoBytes)
        : await pdfDoc.embedJpg(logoBytes);
      const logoWidth = 60;
      const logoHeight = (logo.height / logo.width) * logoWidth;
      page.drawImage(logo, {
        x: margin,
        y: y - logoHeight,
        width: logoWidth,
        height: logoHeight,
      });
      y -= logoHeight + 10;
    } catch {
      // ignore logo errors
    }
  }

  const invoiceLabel =
    data.invoiceId != null ? String(data.invoiceId) : data.saleId;
  if (!isTicket) {
    drawText(`VENTA #${invoiceLabel}`, margin, y - 6, 11, true);
    y -= 26;
    const leftX = margin;
    drawText("Datos de la venta", leftX, y, 7.4, true);
    y -= 9;
    drawText(`Negocio: ${data.storeName || "Mart POS"}`, leftX, y, 7.4);
    y -= 9;
    drawText("Cliente: Ninguno", leftX, y, 7.4);
    y -= 9;
    drawText(
      `Fecha: ${formatDateTime(data.createdAt, { locale: data.locale, timeZone: data.timeZone })}`,
      leftX,
      y,
      7.4,
    );
    y -= 9;
    drawText(
      `Metodo: ${data.method === "cash" ? "Efectivo" : "Tarjeta"}`,
      leftX,
      y,
      7.4,
    );
    y -= 11;
    y -= 8;
  } else {
    const titleSize = 14;
    drawText(data.storeName || "Venta", margin, y, titleSize, true);
    y -= titleSize + 6;
    drawText(`Factura #${invoiceLabel}`, margin, y, 9, false, colorMuted);
    y -= 12;
    drawText(
      `Fecha: ${formatDateTime(data.createdAt, { locale: data.locale, timeZone: data.timeZone })}`,
      margin,
      y,
      9,
      false,
      colorMuted,
    );
    y -= 12;
    drawText(
      `Metodo: ${data.method === "cash" ? "Efectivo" : "Tarjeta"}`,
      margin,
      y,
      9,
      false,
      colorMuted,
    );
    y -= 16;
    line(y);
    y -= 14;
  }

  // Table header
  const colQty = margin;
  const colName = margin + (isTicket ? 30 : 45);
  const colPrice = pageWidth - margin - (isTicket ? 90 : 140);
  const colTotal = pageWidth - margin - (isTicket ? 40 : 60);

  drawText("Cant.", colQty, y, 9, true);
  drawText("Producto", colName, y, 9, true);
  drawText("Precio", colPrice, y, 9, true);
  drawText("Total", colTotal, y, 9, true);
  y -= 10;
  line(y);
  y -= 14;

  data.items.forEach((item) => {
    const nameLines = wrapText(item.name, colPrice - colName - 8, 9.5);
    const blockHeight = Math.max(1, nameLines.length) * 12;

    drawText(String(item.qty), colQty, y, 9.5);
    nameLines.forEach((lineText, idx) => {
      drawText(lineText, colName, y - idx * 12, 9.5);
    });
    drawText(
      `${data.currencySymbol}${item.price.toLocaleString()}`,
      colPrice,
      y,
      9.5,
    );
    drawText(
      `${data.currencySymbol}${item.total.toLocaleString()}`,
      colTotal,
      y,
      9.5,
    );

    y -= blockHeight + 4;
  });

  y -= 4;
  line(y);
  y -= 14;

  const rightX = pageWidth - margin;
  const drawRight = (
    label: string,
    value: string,
    size = 10,
    isBold = false,
  ) => {
    const labelWidth = font.widthOfTextAtSize(label, size);
    const valueWidth = font.widthOfTextAtSize(value, size);
    drawText(label, rightX - valueWidth - labelWidth - 8, y, size, isBold);
    drawText(value, rightX - valueWidth, y, size, isBold);
    y -= size + 8;
  };

  drawRight("Subtotal", formatMoney(data.subtotal), 10);
  drawRight("Impuestos", formatMoney(data.tax), 10);
  drawRight("Total", formatMoney(data.total), 12, true);

  y -= 16;

  if (!isTicket) {
    const poweredByText =
      "Powered by martpos.app — Sistema POS y Facturación Electrónica";
    const poweredByWidth = font.widthOfTextAtSize(poweredByText, 5.8);
    drawText(
      poweredByText,
      (pageWidth - poweredByWidth) / 2,
      26,
      5.8,
      false,
      colorMuted,
    );
  } else {
    const footer = "Gracias por su compra";
    const footerWidth = font.widthOfTextAtSize(footer, 10);
    drawText(
      footer,
      margin + (pageWidth - margin * 2 - footerWidth) / 2,
      y,
      10,
      false,
      colorMuted,
    );
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `venta-${invoiceLabel}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
