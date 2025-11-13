"use client";

import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import JsBarcode from "jsbarcode";

pdfMake.vfs = pdfFonts.vfs;

// ------------------------------
// Limpieza
// ------------------------------
function clean(text: any): string {
  if (!text) return "";
  return String(text)
    .normalize("NFKC")
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, "")
    .replace(/[^\p{L}\p{N}\p{P}\p{Z}\p{S}]/gu, "");
}

// ------------------------------
// Barcode
// ------------------------------
function generateBarcodeBase64(value: string): string {
  const canvas = document.createElement("canvas");
  JsBarcode(canvas, value, {
    format: "CODE128",
    displayValue: false,
    lineColor: "#000",
    background: "#fff",
    margin: 0,
  });
  return canvas.toDataURL("image/png");
}

// ------------------------------
// Separador visual
// ------------------------------
function separator(thick = false) {
  return {
    canvas: [
      {
        type: "line",
        x1: 0,
        y1: 0,
        x2: 206,
        y2: 0,
        lineWidth: thick ? 1 : 0.5,
        color: thick ? "#000" : "#d4d4d4",
      },
    ],
    margin: [0, thick ? 8 : 6, 0, thick ? 8 : 6],
  };
}

// ===============================================
// 🧾 Función principal
// ===============================================
export async function printThermalTicket({
  sale,
  store,
  employee,
  items,
  lang = "es",
  t,
}: any) {
  if (!sale?.id) throw new Error("❌ Invalid sale data");

  const barcodeBase64 = generateBarcodeBase64(clean(sale.id));
  const invoiceUrl = `https://martpos.app/invoice/${clean(sale.id)}`;

  const productLines = items.map((item: any) => ({
    columns: [
      { text: clean(item.name).slice(0, 18), width: "45%", fontSize: 9 },
      { text: item.quantity, width: "15%", alignment: "right" },
      {
        text: `$${item.unit_price.toFixed(2)}`,
        width: "20%",
        alignment: "right",
      },
      {
        text: `$${(
          item.quantity * item.unit_price -
          (item.discount || 0) +
          (item.tax || 0)
        ).toFixed(2)}`,
        width: "20%",
        alignment: "right",
      },
    ],
    margin: [0, 3, 0, 3],
  }));

  // ===============================================
  // DOCUMENTO PDF
  // ===============================================
  const docDefinition = {
    pageSize: { width: 302, height: "auto" },
    pageMargins: [10, 8, 10, 8],
    defaultStyle: { fontSize: 9, lineHeight: 1.1 },

    content: [
      // ---------------------------------------
      // HEADER
      // ---------------------------------------
      {
        text: clean(store?.name)?.toUpperCase() || t("store_fallback"),
        alignment: "center",
        bold: true,
        fontSize: 12,
        margin: [0, 0, 0, 4],
      },

      store?.address && {
        text: clean(store.address),
        alignment: "center",
        margin: [0, 1, 0, 0],
      },

      store?.phone && {
        text: `${t("phone")}: ${clean(store.phone)}`,
        alignment: "center",
        margin: [0, 2, 0, 0],
      },

      separator(true), // línea fuerte

      // ---------------------------------------
      // INFO GENERAL
      // ---------------------------------------
      { text: `${t("invoice")}: ${clean(sale.id)}`, margin: [0, 2, 0, 0] },
      {
        text: `${t("date")}: ${new Date(sale.date).toLocaleString(lang)}`,
        margin: [0, 2, 0, 2],
      },

      employee?.name && {
        text: `${t("served_by")}: ${clean(employee.name)}`,
        margin: [0, 2, 0, 0],
      },

      separator(),

      // ---------------------------------------
      // ENCABEZADO DE LISTA
      // ---------------------------------------
      {
        columns: [
          { text: t("product"), width: "45%", bold: true },
          { text: t("qty"), width: "15%", alignment: "right", bold: true },
          { text: t("price"), width: "20%", alignment: "right", bold: true },
          { text: t("total"), width: "20%", alignment: "right", bold: true },
        ],
        margin: [0, 2, 0, 2],
      },

      separator(),

      // ---------------------------------------
      // PRODUCTOS
      // ---------------------------------------
      ...productLines,

      separator(true),

      // ---------------------------------------
      // TOTALES
      // ---------------------------------------
      {
        stack: [
          {
            text: `${t("subtotal")}: $${sale.subtotal.toFixed(2)}`,
            alignment: "right",
            margin: [0, 1, 0, 1],
          },
          {
            text: `${t("tax")}: $${sale.tax_total.toFixed(2)}`,
            alignment: "right",
            margin: [0, 1, 0, 1],
          },
          {
            text: `${t("discount")}: $${sale.discount_total.toFixed(2)}`,
            alignment: "right",
            margin: [0, 1, 0, 1],
          },
          {
            text: `${t("grand_total")}: $${sale.grand_total.toFixed(2)}`,
            alignment: "right",
            bold: true,
            fontSize: 11,
            margin: [0, 4, 0, 2],
          },
        ],
      },

      separator(),

      // ---------------------------------------
      // MÉTODO DE PAGO
      // ---------------------------------------
      sale?.payment_method && {
        text: `${t("payment_method")}: ${sale.payment_method}`,
        alignment: "center",
        margin: [0, 4, 0, 8],
      },

      {
        text: t("thanks"),
        alignment: "center",
        margin: [0, 4, 0, 6],
      },

      separator(),

      // ---------------------------------------
      // QR + BARCODE
      // ---------------------------------------
      {
        qr: invoiceUrl,
        fit: 85,
        alignment: "center",
        margin: [0, 6, 0, 4],
      },

      {
        text: t("scan_to_view"),
        alignment: "center",
        fontSize: 8,
        margin: [0, 0, 0, 6],
      },

      {
        image: barcodeBase64,
        width: 180,
        alignment: "center",
        margin: [0, 4, 0, 2],
      },

      {
        text: clean(sale.id),
        alignment: "center",
        fontSize: 8,
        margin: [0, 0, 0, 2],
      },
    ].filter(Boolean),
  };

  pdfMake
    .createPdf(docDefinition as any)
    .download(
      `${t("invoice")}-${sale.id}-${new Date().toISOString().slice(0, 10)}.pdf`
    );
}
