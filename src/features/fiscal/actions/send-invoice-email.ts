"use server";

import { createServer } from "@/lib/supabase/server";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import { formatDateTime } from "@/lib/format/date-time";
import { Resend } from "resend";

interface SendInvoiceByEmailInput {
  storeId: string;
  lang: string;
  toEmail: string;
  documentId: string;
  customerName?: string | null;
  saleNumber?: string | number | null;
  invoiceNumber?: string | null;
  totalAmount?: number | string | null;
  status?: string | null;
  issuedAt?: string | null;
  paymentMethod?: string | null;
  itemsQuantity?: number | string | null;
  subtotal?: number | string | null;
  taxAmount?: number | string | null;
  discountAmount?: number | string | null;
  employeeName?: string | null;
  cashRegisterName?: string | null;
  timeZone?: string | null;
}

async function assertStoreAccess(storeId: string) {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_store_by_id", {
    p_store_id: storeId,
  });

  if (error || !data) {
    throw new Error("ACCESS_DENIED_INSUFFICIENT_AUTH_ROLE");
  }

  return data;
}

function formatMoney(value: number | string | null | undefined) {
  const numeric =
    typeof value === "number" ? value : Number(String(value ?? 0)) || 0;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2,
  }).format(numeric);
}

function escapeHtml(value: string | number | null | undefined) {
  return String(value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendInvoiceByEmailAction(input: SendInvoiceByEmailInput) {
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    throw new Error("EMAIL_PROVIDER_NOT_CONFIGURED");
  }

  if (!input.toEmail?.trim()) {
    throw new Error("CUSTOMER_EMAIL_REQUIRED");
  }

  if (!input.documentId?.trim()) {
    throw new Error("DOCUMENT_ID_REQUIRED");
  }

  const store = await assertStoreAccess(input.storeId);
  const resend = new Resend(resendApiKey);
  const site = getSiteConfig(input.lang || "es");
  const viewUrl = `${site.url}/${input.lang}/sale/${encodeURIComponent(input.documentId)}`;
  const storeName = store?.name || "Mart POS";

  const subject = input.invoiceNumber
    ? `Resumen de tu compra - ${storeName}`
    : `Resumen de compra ${input.saleNumber ?? ""} - ${storeName}`.trim();

  const issuedAtLabel = input.issuedAt
    ? formatDateTime(input.issuedAt, { locale: input.lang, timeZone: input.timeZone })
    : "-";
  const customerName = input.customerName || "cliente";
  const saleNumber = input.saleNumber ?? "-";
  const totalAmount = formatMoney(input.totalAmount);
  const subtotalAmount = formatMoney(input.subtotal);
  const taxAmount = formatMoney(input.taxAmount);
  const discountAmount = formatMoney(input.discountAmount);
  const paymentMethod = input.paymentMethod || "-";
  const itemsQuantity =
    input.itemsQuantity !== null && input.itemsQuantity !== undefined
      ? String(input.itemsQuantity)
      : "-";
  const employeeName = input.employeeName || "-";
  const cashRegisterName = input.cashRegisterName || "-";

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Mart POS <noreply@martpos.app>",
    to: input.toEmail.trim(),
    subject,
    html: `
      <div style="margin:0;padding:0;background:#ffffff;">
        <div style="max-width:640px;margin:0 auto;padding:24px 16px;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
          <div style="padding:0 0 14px 0;border-bottom:1px solid #e5e7eb;">
            <p style="margin:0;font-size:12px;color:#6b7280;">Mart POS</p>
            <h1 style="margin:6px 0 0 0;font-size:18px;line-height:1.3;font-weight:600;">Resumen de compra</h1>
          </div>

          <div style="padding:16px 0 0 0;">
            <p style="margin:0 0 14px 0;font-size:14px;line-height:1.5;color:#374151;">
              Hola ${escapeHtml(customerName)}, te compartimos el resumen de tu compra.
            </p>

            <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 12px 0;">
              <tr>
                <td style="padding:7px 0;color:#6b7280;font-size:13px;">Negocio</td>
                <td style="padding:7px 0;text-align:right;font-size:13px;color:#111827;">${escapeHtml(storeName)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#6b7280;font-size:13px;">Cliente</td>
                <td style="padding:7px 0;text-align:right;font-size:13px;color:#111827;">${escapeHtml(customerName)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#6b7280;font-size:13px;">Venta</td>
                <td style="padding:7px 0;text-align:right;font-size:13px;color:#111827;">${escapeHtml(saleNumber)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#6b7280;font-size:13px;">Método de pago</td>
                <td style="padding:7px 0;text-align:right;font-size:13px;color:#111827;">${escapeHtml(paymentMethod)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#6b7280;font-size:13px;">Productos</td>
                <td style="padding:7px 0;text-align:right;font-size:13px;color:#111827;">${escapeHtml(itemsQuantity)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#6b7280;font-size:13px;">Fecha</td>
                <td style="padding:7px 0;text-align:right;font-size:13px;color:#111827;">${escapeHtml(issuedAtLabel)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#6b7280;font-size:13px;">Atendido por</td>
                <td style="padding:7px 0;text-align:right;font-size:13px;color:#111827;">${escapeHtml(employeeName)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#6b7280;font-size:13px;">Caja</td>
                <td style="padding:7px 0;text-align:right;font-size:13px;color:#111827;">${escapeHtml(cashRegisterName)}</td>
              </tr>
            </table>

            <div style="margin:0 0 16px 0;padding:10px 12px;background:#f9fafb;border-radius:8px;">
              <p style="margin:0 0 3px 0;color:#6b7280;font-size:12px;">Subtotal</p>
              <p style="margin:0 0 8px 0;font-size:14px;line-height:1.2;font-weight:500;color:#111827;">${escapeHtml(subtotalAmount)}</p>
              <p style="margin:0 0 3px 0;color:#6b7280;font-size:12px;">Impuestos</p>
              <p style="margin:0 0 8px 0;font-size:14px;line-height:1.2;font-weight:500;color:#111827;">${escapeHtml(taxAmount)}</p>
              <p style="margin:0 0 3px 0;color:#6b7280;font-size:12px;">Descuento</p>
              <p style="margin:0 0 8px 0;font-size:14px;line-height:1.2;font-weight:500;color:#111827;">${escapeHtml(discountAmount)}</p>
              <p style="margin:0 0 3px 0;color:#6b7280;font-size:12px;">Total</p>
              <p style="margin:0;font-size:20px;line-height:1.2;font-weight:600;color:#111827;">${escapeHtml(totalAmount)}</p>
            </div>

            <a href="${viewUrl}" style="display:inline-block;padding:10px 14px;background:#111827;color:#ffffff;text-decoration:none;border-radius:6px;font-size:13px;">
              Ver factura online
            </a>
            <p style="margin:12px 0 0 0;color:#9ca3af;font-size:12px;line-height:1.4;">
              También puedes abrir este enlace:<br />
              <span style="word-break:break-all;color:#6b7280;">${escapeHtml(viewUrl)}</span>
            </p>
          </div>

          <p style="margin:14px 0 0 0;padding-top:12px;border-top:1px solid #e5e7eb;text-align:center;color:#9ca3af;font-size:11px;">
            Powered by martpos.app
          </p>
        </div>
      </div>
    `,
    text: `
Resumen de compra

Negocio: ${storeName}
Cliente: ${customerName}
Venta: ${saleNumber}
Método de pago: ${paymentMethod}
Productos: ${itemsQuantity}
Fecha: ${issuedAtLabel}
Atendido por: ${employeeName}
Caja: ${cashRegisterName}
Subtotal: ${subtotalAmount}
Impuestos: ${taxAmount}
Descuento: ${discountAmount}
Total: ${totalAmount}

Ver factura online: ${viewUrl}
    `.trim(),
  });

  return { ok: true };
}
