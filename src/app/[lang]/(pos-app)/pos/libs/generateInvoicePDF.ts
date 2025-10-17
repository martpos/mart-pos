"use client";

import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts.js";
import JsBarcode from "jsbarcode";
import { createClient } from "@/lib/supabase/client";

pdfMake.vfs = pdfFonts.vfs;

function separator() {
  return {
    canvas: [
      {
        type: "line",
        x1: 0,
        y1: 0,
        x2: 515,
        y2: 0,
        lineWidth: 0.5,
        color: "#d4d4d4",
      },
    ],
    margin: [0, 10, 0, 10],
  };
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

export async function generateInvoicePDF(
  saleId: string,
  currency = "USD",
  locale = "es"
) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: saleId,
    p_format: "pdf",
  });

  if (error) throw error;

  const { store, sale, items, employee } = data;
  const invoiceUrl = `https://martpos.app/invoice/${sale.id}`;
  const barcodeImage = generateBarcodeBase64(sale.id);

  // 🧾 Tabla de productos
  const tableBody = [
    [
      { text: "Producto", bold: true },
      { text: "Cant.", bold: true, alignment: "center" },
      { text: "Precio", bold: true, alignment: "right" },
      { text: "Total", bold: true, alignment: "right" },
    ],
    ...items.map((it: any) => [
      it.name,
      { text: it.quantity.toString(), alignment: "center" },
      {
        text: it.unit_price.toLocaleString(locale, {
          style: "currency",
          currency,
        }),
        alignment: "right",
      },
      {
        text: it.total.toLocaleString(locale, {
          style: "currency",
          currency,
        }),
        alignment: "right",
      },
    ]),
  ];

  const docDefinition: any = {
    pageSize: "A4",
    pageMargins: [40, 60, 40, 60],
    content: [
      {
        columns: [
          [
            { text: store.name, style: "title" },
            { text: store.address || "", style: "sub" },
            { text: store.phone ? `Tel: ${store.phone}` : "", style: "sub" },
          ],
          {
            qr: invoiceUrl,
            fit: 100,
            alignment: "right",
            margin: [0, 0, 0, 10],
          },
        ],
      },

      separator(),

      { text: "\nFactura de Venta", style: "header" },

      separator(),

      {
        columns: [
          [
            { text: `Factura ID: ${sale.id}`, style: "sub" },
            {
              text: `Fecha: ${new Date(sale.date).toLocaleString(locale)}`,
              style: "sub",
            },
          ],
          [
            {
              text: `Cajero: ${employee.name || "Desconocido"}`,
              alignment: "right",
              style: "sub",
            },
            {
              text: `Método: ${sale.payment_method}`,
              alignment: "right",
              style: "sub",
            },
          ],
        ],
      },

      separator(),

      {
        table: {
          widths: ["*", "auto", "auto", "auto"],
          body: tableBody,
        },
        layout: {
          hLineWidth: () => 0.3, // 👈 líneas horizontales ultra finas
          vLineWidth: () => 0.3, // 👈 líneas verticales también finas
          hLineColor: () => "#d4d4d4",
          vLineColor: () => "#d4d4d4",
          paddingTop: () => 4,
          paddingBottom: () => 4,
        },
      },

      separator(),

      {
        columns: [
          { width: "*", text: "" },
          {
            width: "auto",
            table: {
              widths: ["auto", "auto"],
              body: [
                [
                  "Subtotal:",
                  sale.subtotal.toLocaleString(locale, {
                    style: "currency",
                    currency,
                  }),
                ],
                [
                  "IVA:",
                  sale.tax_total.toLocaleString(locale, {
                    style: "currency",
                    currency,
                  }),
                ],
                [
                  "Descuento:",
                  sale.discount_total.toLocaleString(locale, {
                    style: "currency",
                    currency,
                  }),
                ],
                [
                  { text: "Total:", bold: true },
                  {
                    text: sale.grand_total.toLocaleString(locale, {
                      style: "currency",
                      currency,
                    }),
                    bold: true,
                  },
                ],
              ],
            },
            layout: "noBorders",
          },
        ],
      },

      separator(),

      { text: "\n\n¡Gracias por su compra!", style: "footer" },

      // 🏁 Código de barras al final
      { text: "\n\n", margin: [0, 20, 0, 0] },
      {
        image: barcodeImage,
        width: 300,
        alignment: "center",
        margin: [0, 10, 0, 4],
      },
      {
        text: sale.id,
        alignment: "center",
        fontSize: 10,
      },
    ],

    styles: {
      title: { fontSize: 16, bold: true },
      header: {
        fontSize: 14,
        bold: true,
        alignment: "center",
        margin: [0, 10, 0, 10],
      },
      sub: { fontSize: 9, color: "#555" },
      footer: { alignment: "center", italics: true, fontSize: 10 },
    },
  };

  pdfMake.createPdf(docDefinition).open();
}
