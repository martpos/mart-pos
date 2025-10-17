"use client";

import pdfMake from "pdfmake/build/pdfmake";
import JsBarcode from "jsbarcode";
import { createClient } from "@/lib/supabase/client";

function clean(text: any): string {
  if (!text) return "";
  return String(text)
    .normalize("NFKC")
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, "")
    .replace(/[^\p{L}\p{N}\p{P}\p{Z}\p{S}]/gu, "");
}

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

function separator() {
  return {
    canvas: [
      {
        type: "line",
        x1: 0,
        y1: 0,
        x2: 226 - 20,
        y2: 0,
        lineWidth: 0.5,
        color: "#d4d4d4",
      },
    ],
    margin: [0, 6, 0, 6],
  };
}

export async function printThermalTicket(saleId: string) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: saleId,
    p_format: "ticket",
  });

  if (error || !data) throw new Error("❌ Error al obtener datos del ticket");

  const { sale, store, employee, items } = data;

  const barcodeImage = generateBarcodeBase64(clean(sale.id));

  const invoiceUrl = `https://martpos.app/invoice/${clean(sale.id)}`;

  const productLines = items.map((item: any) => {
    const name = clean(item.name).slice(0, 20);
    const qty = item.quantity;
    const price = item.unit_price.toFixed(2);
    const total = (item.quantity * item.unit_price + item.tax).toFixed(2);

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

  const fakeProducts = Array.from({ length: 100 }, (_, i) => {
    return {
      columns: [
        {
          text: `Producto Falso ${i + 1}`,
          width: "45%",
          fontSize: 9,
          italics: true,
          color: "#666",
        },
        { text: "1", width: "15%", alignment: "right", fontSize: 9 },
        { text: "$0.00", width: "20%", alignment: "right", fontSize: 9 },
        { text: "$0.00", width: "20%", alignment: "right", fontSize: 9 },
      ],
      margin: [0, 1, 0, 1],
    };
  });

  const docDefinition = {
    pageSize: { width: 226, height: "auto" as const },
    pageMargins: [10, 5, 10, 5] as [number, number, number, number],

    defaultStyle: {
      fontSize: 9,
    },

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

      { text: `Factura: ${clean(sale?.id)}`, fontSize: 9 },
      {
        text: `Fecha: ${new Date(sale?.date).toLocaleString("es-CO", {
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
      ...fakeProducts,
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

    styles: {
      header: { fontSize: 12, bold: true },
    },
  };

  pdfMake.createPdf(docDefinition).print();
}
