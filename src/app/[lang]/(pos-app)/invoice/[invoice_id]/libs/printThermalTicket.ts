"use client";

import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts"; // ✅ Importar fuentes necesarias
import JsBarcode from "jsbarcode";

pdfMake.vfs = pdfFonts.vfs; // ✅ Cargar las fuentes en memoria

/* 🧹 Limpia cualquier texto de caracteres invisibles o ilegales */
function clean(text: any): string {
  if (!text) return "";
  return String(text)
    .normalize("NFKC")
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, "")
    .replace(/[^\p{L}\p{N}\p{P}\p{Z}\p{S}]/gu, "");
}

/* 🧾 Genera un código de barras en base64 */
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

/* ➖ Línea separadora en PDF */
function separator() {
  return {
    canvas: [
      {
        type: "line",
        x1: 0,
        y1: 0,
        x2: 206,
        y2: 0,
        lineWidth: 0.5,
        color: "#d4d4d4",
      },
    ],
    margin: [0, 6, 0, 6],
  };
}

/**
 * 🧩 Genera un ticket térmico a partir de los datos proporcionados.
 * @param data Objeto con { sale, store, employee, items }
 */
export async function printThermalTicket({
  sale,
  store,
  employee,
  items,
}: {
  sale: any;
  store: any;
  employee?: any;
  items: any[];
}) {
  if (!sale?.id) throw new Error("❌ Datos de venta inválidos");

  const barcodeImage = generateBarcodeBase64(clean(sale.id));
  const invoiceUrl = `https://martpos.app/invoice/${clean(sale.id)}`;

  // 🧾 Productos
  const productLines = items.map((item: any) => {
    const name = clean(item.name).slice(0, 20);
    const qty = item.quantity;
    const price = Number(item.unit_price).toFixed(2);
    const total = (
      item.quantity * item.unit_price -
      (item.discount ?? 0) +
      (item.tax ?? 0)
    ).toFixed(2);

    return {
      columns: [
        { text: name, width: "45%", fontSize: 9 },
        { text: `${qty}`, width: "15%", alignment: "right", fontSize: 9 },
        { text: `$${price}`, width: "20%", alignment: "right", fontSize: 9 },
        { text: `$${total}`, width: "20%", alignment: "right", fontSize: 9 },
      ],
      margin: [0, 1, 0, 1],
    };
  });

  const docDefinition = {
    pageSize: { width: 226, height: "auto" as const },
    pageMargins: [10, 5, 10, 5] as [number, number, number, number],
    defaultStyle: { fontSize: 9 },
    content: [
      {
        text: clean(store?.name)?.toUpperCase() || "TIENDA",
        style: "header",
        alignment: "center",
      },
      store?.address && {
        text: clean(store.address),
        alignment: "center",
        fontSize: 9,
      },
      store?.phone && {
        text: `Tel: ${clean(store.phone)}`,
        alignment: "center",
        fontSize: 9,
      },
      separator(),
      { text: `Factura: ${clean(sale.id)}`, fontSize: 9 },
      {
        text: `Fecha: ${new Date(sale.date).toLocaleString("es-CO", {
          dateStyle: "short",
          timeStyle: "short",
        })}`,
        fontSize: 9,
      },
      employee?.name && {
        text: `Atendido por: ${clean(employee.name)}`,
        fontSize: 9,
      },
      separator(),
      {
        columns: [
          { text: "Producto", width: "45%", bold: true, fontSize: 9 },
          {
            text: "Cant.",
            width: "15%",
            alignment: "right",
            bold: true,
            fontSize: 9,
          },
          {
            text: "Precio",
            width: "20%",
            alignment: "right",
            bold: true,
            fontSize: 9,
          },
          {
            text: "Total",
            width: "20%",
            alignment: "right",
            bold: true,
            fontSize: 9,
          },
        ],
        margin: [0, 4, 0, 2],
      },
      separator(),
      ...productLines,
      separator(),
      {
        stack: [
          {
            text: `Subtotal: $${sale.subtotal.toFixed(2)}`,
            alignment: "right",
          },
          { text: `IVA: $${sale.tax_total.toFixed(2)}`, alignment: "right" },
          {
            text: `Descuento: $${sale.discount_total.toFixed(2)}`,
            alignment: "right",
          },
          {
            text: `TOTAL: $${sale.grand_total.toFixed(2)}`,
            bold: true,
            alignment: "right",
            fontSize: 11,
          },
        ],
      },
      separator(),
      sale?.payment_method && {
        text: `Método: ${clean(sale.payment_method).toUpperCase()}`,
        alignment: "center",
        fontSize: 9,
        margin: [0, 4, 0, 0],
      },
      {
        text: "¡Gracias por su compra!",
        alignment: "center",
        margin: [0, 8, 0, 0],
        fontSize: 9,
      },
      separator(),
      {
        qr: invoiceUrl,
        fit: 80,
        alignment: "center",
        margin: [0, 8, 0, 4],
      },
      {
        text: "Escanea para ver tu factura",
        alignment: "center",
        fontSize: 8,
        margin: [0, 0, 0, 8],
      },
      {
        image: barcodeImage,
        width: 180,
        alignment: "center",
        margin: [0, 4, 0, 0],
      },
      {
        text: clean(sale.id),
        alignment: "center",
        fontSize: 8,
        margin: [0, 2, 0, 0],
      },
    ].filter(Boolean),
    styles: { header: { fontSize: 12, bold: true } },
  };

  pdfMake.createPdf(docDefinition).open();
}
