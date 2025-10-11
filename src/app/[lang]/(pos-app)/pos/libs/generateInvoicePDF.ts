// ✅ Importación correcta para TypeScript + pdfmake
// ✅ Fix compatible con ESM / Next.js / TypeScript
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts.js";

pdfMake.vfs = pdfFonts.vfs;

import { formatCurrency } from "../sidebar-right";
import { createClient } from "@/lib/supabase/client";

/**
 * Genera una factura PDF A4 a partir de una venta.
 */
export async function generateInvoicePDF(
  saleId: string,
  currency = "USD",
  locale = "es"
) {
  const supabase = createClient();

  // 🔹 Traemos toda la venta (detalles, tienda, empleado, etc.)
  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: saleId,
    p_format: "pdf",
  });

  if (error) throw error;
  const { store, sale, items, employee } = data;

  // 🧾 Construcción del documento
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
        text: formatCurrency(it.unit_price, currency, locale),
        alignment: "right",
      },
      { text: formatCurrency(it.total, currency, locale), alignment: "right" },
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
        ],
      },
      { text: "\nFactura de Venta", style: "header" },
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
      { text: "\n" },
      {
        table: {
          widths: ["*", "auto", "auto", "auto"],
          body: tableBody,
        },
        layout: "lightHorizontalLines",
      },
      { text: "\n" },
      {
        columns: [
          { width: "*", text: "" },
          {
            width: "auto",
            table: {
              widths: ["auto", "auto"],
              body: [
                ["Subtotal:", formatCurrency(sale.subtotal, currency, locale)],
                ["IVA:", formatCurrency(sale.tax_total, currency, locale)],
                [
                  "Descuento:",
                  formatCurrency(sale.discount_total, currency, locale),
                ],
                [
                  { text: "Total:", bold: true },
                  {
                    text: formatCurrency(sale.grand_total, currency, locale),
                    bold: true,
                  },
                ],
              ],
            },
            layout: "noBorders",
          },
        ],
      },
      { text: "\n\n¡Gracias por su compra!", style: "footer" },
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
