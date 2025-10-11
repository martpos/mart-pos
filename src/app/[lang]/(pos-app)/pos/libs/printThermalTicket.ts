// ✅ Importación compatible con ESM / Next.js / TypeScript
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts.js";
pdfMake.vfs = pdfFonts.vfs;

import { createClient } from "@/lib/supabase/client";

/**
 * Genera un ticket térmico PDF (80mm)
 */
export async function printThermalTicket(saleId: string) {
  const supabase = createClient();

  // 🧾 Obtener los datos del ticket
  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: saleId,
    p_format: "ticket",
  });

  if (error || !data) throw new Error("Error al obtener datos del ticket");

  const { sale, store, employee, items } = data;

  // 🧮 Contenido del ticket
  const lines: any[] = [];

  lines.push({
    text: store.name.toUpperCase(),
    style: "header",
    alignment: "center",
  });
  if (store.address) lines.push({ text: store.address, alignment: "center" });
  if (store.phone)
    lines.push({ text: `Tel: ${store.phone}`, alignment: "center" });
  lines.push({
    text: "----------------------------------------",
    alignment: "center",
  });
  lines.push({
    text: `Factura: ${sale.id}`,
    fontSize: 9,
  });
  lines.push({
    text: `Fecha: ${new Date(sale.date).toLocaleString("es-CO", {
      dateStyle: "short",
      timeStyle: "short",
    })}`,
    fontSize: 9,
  });
  lines.push({ text: `Atendido por: ${employee.name}`, fontSize: 9 });
  lines.push({
    text: "----------------------------------------",
    alignment: "center",
  });

  items.forEach((i: any) => {
    const total = (i.quantity * i.unit_price + i.tax).toFixed(2);
    lines.push({ text: i.name, fontSize: 9 });
    lines.push({
      text: `${i.quantity} x ${i.unit_price.toFixed(2)}  ->  ${total}`,
      alignment: "right",
      fontSize: 9,
    });
  });

  lines.push({
    text: "----------------------------------------",
    alignment: "center",
  });
  lines.push({
    alignment: "right",
    stack: [
      `Subtotal: ${sale.subtotal.toFixed(2)}`,
      `IVA: ${sale.tax_total.toFixed(2)}`,
      `Descuento: ${sale.discount_total.toFixed(2)}`,
      {
        text: `TOTAL: ${sale.grand_total.toFixed(2)}`,
        bold: true,
        fontSize: 11,
      },
    ],
  });
  lines.push({
    text: "----------------------------------------",
    alignment: "center",
  });
  lines.push({
    text: `Método: ${sale.payment_method.toUpperCase()}`,
    alignment: "center",
    fontSize: 9,
  });
  lines.push({
    text: "¡Gracias por su compra!",
    alignment: "center",
    margin: [0, 6, 0, 0],
  });

  // 📄 Documento PDF tipo ticket térmico (80mm ≈ 220pt)
  const docDefinition = {
    pageSize: { width: 220, height: "auto" as const },
    pageMargins: [10, 10, 10, 10] as [number, number, number, number],
    content: lines,
    styles: {
      header: { fontSize: 11, bold: true },
    },
  };

  pdfMake.createPdf(docDefinition).open();
}
