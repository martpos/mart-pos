"use client";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface SalePdfData {
  saleId: string;
  storeName: string;
  createdAt: string;
  method: "cash" | "card";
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
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const margin = 40;
  let y = 800;

  const drawText = (text: string, size = 10, isBold = false) => {
    page.drawText(text, {
      x: margin,
      y,
      size,
      font: isBold ? bold : font,
      color: rgb(0.1, 0.1, 0.1),
    });
    y -= size + 6;
  };

  drawText(data.storeName || "Venta", 16, true);
  drawText(`Venta: ${data.saleId}`, 10);
  drawText(`Fecha: ${new Date(data.createdAt).toLocaleString()}`, 10);
  drawText(`Metodo: ${data.method === "cash" ? "Efectivo" : "Tarjeta"}`, 10);
  y -= 6;

  drawText("Items", 12, true);
  data.items.forEach((item) => {
    drawText(
      `${item.qty} x ${item.name} - ${data.currencySymbol}${item.price.toLocaleString()} = ${data.currencySymbol}${item.total.toLocaleString()}`,
      10,
    );
  });

  y -= 10;
  drawText(
    `Subtotal: ${data.currencySymbol}${data.subtotal.toLocaleString()}`,
    11,
    true,
  );
  drawText(
    `Impuesto: ${data.currencySymbol}${data.tax.toLocaleString()}`,
    11,
    true,
  );
  drawText(
    `Total: ${data.currencySymbol}${data.total.toLocaleString()}`,
    12,
    true,
  );

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `venta-${data.saleId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
