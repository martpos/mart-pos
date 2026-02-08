"use client";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface SalePdfData {
  saleId: string;
  invoiceId?: number | null;
  storeName: string;
  createdAt: string;
  method: "cash" | "card";
  format?: "a4" | "ticket";
  logoDataUrl?: string | null;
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

export async function downloadSalePdf(data: SalePdfData) {
  const pdfDoc = await PDFDocument.create();
  const isTicket = data.format === "ticket";
  const ticketWidth = 226.8; // ~80mm
  const ticketHeight =
    220 + Math.max(1, data.items.length) * 16 + data.items.length * 6;
  const page = pdfDoc.addPage(
    isTicket ? [ticketWidth, ticketHeight] : [595.28, 841.89],
  ); // A4 / 80mm ticket
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const margin = isTicket ? 16 : 40;
  const pageWidth = page.getWidth();
  let y = 800;
  if (isTicket) y = page.getHeight() - 20;

  const colorText = rgb(0.1, 0.1, 0.1);
  const colorMuted = rgb(0.45, 0.45, 0.45);
  const lineColor = rgb(0.85, 0.85, 0.85);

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
      thickness: 1,
      color: lineColor,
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

  // Header
  if (data.logoDataUrl) {
    try {
      const logoBytes = await fetch(data.logoDataUrl).then((r) => r.arrayBuffer());
      const logo =
        data.logoDataUrl.includes("png")
          ? await pdfDoc.embedPng(logoBytes)
          : await pdfDoc.embedJpg(logoBytes);
      const logoWidth = isTicket ? 60 : 90;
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

  const titleSize = isTicket ? 14 : 18;
  drawText(data.storeName || "Venta", margin, y, titleSize, true);
  y -= titleSize + 6;
  const invoiceLabel =
    data.invoiceId != null ? String(data.invoiceId) : data.saleId;
  drawText(`Factura #${invoiceLabel}`, margin, y, 9, false, colorMuted);
  y -= 12;
  drawText(
    `Fecha: ${new Date(data.createdAt).toLocaleString()}`,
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
  y -= isTicket ? 16 : 22;

  line(y);
  y -= 14;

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
    const nameLines = wrapText(
      item.name,
      colPrice - colName - 8,
      9.5,
    );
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

  drawRight(
    "Subtotal",
    `${data.currencySymbol}${data.subtotal.toLocaleString()}`,
    10,
  );
  drawRight(
    "Impuesto",
    `${data.currencySymbol}${data.tax.toLocaleString()}`,
    10,
  );
  drawRight(
    "Total",
    `${data.currencySymbol}${data.total.toLocaleString()}`,
    12,
    true,
  );

  y -= 8;
  line(y);
  y -= 16;

  // Footer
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
  y -= 12;
  drawText(
    "Conserve este comprobante",
    margin,
    y,
    9,
    false,
    colorMuted,
  );

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `venta-${invoiceLabel}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
