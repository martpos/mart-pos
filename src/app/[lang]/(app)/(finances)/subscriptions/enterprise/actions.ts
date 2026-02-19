"use server";

import { createServer } from "@/lib/supabase/server";
import { Resend } from "resend";

type SubmitResult = {
  ok: boolean;
  error: string | null;
};

export async function submitEnterpriseInterestAction(
  formData: FormData,
): Promise<SubmitResult> {
  const companyName = String(formData.get("company_name") || "").trim();
  const contactName = String(formData.get("contact_name") || "").trim();
  const workEmail = String(formData.get("work_email") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const country = String(formData.get("country") || "").trim();
  const storesCount = String(formData.get("stores_count") || "").trim();
  const monthlySales = String(formData.get("monthly_sales") || "").trim();
  const currentPos = String(formData.get("current_pos") || "").trim();
  const timeline = String(formData.get("timeline") || "").trim();
  const requirements = String(formData.get("requirements") || "").trim();

  if (!companyName || !contactName || !workEmail || !storesCount) {
    return {
      ok: false,
      error: "Completa los campos obligatorios para enviar la solicitud.",
    };
  }

  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    return {
      ok: false,
      error: "No se pudo enviar la solicitud. Intenta nuevamente.",
    };
  }

  const resend = new Resend(resendApiKey);

  try {
    await resend.emails.send({
      from: "Mart POS <noreply@martpos.app>",
      to: "contact@martpos.app",
      subject: `Solicitud Enterprise: ${companyName}`,
      html: `
        <h2>Solicitud de plan Enterprise</h2>
        <p><strong>Empresa:</strong> ${companyName}</p>
        <p><strong>Contacto:</strong> ${contactName}</p>
        <p><strong>Email de trabajo:</strong> ${workEmail}</p>
        <p><strong>Teléfono:</strong> ${phone || "-"}</p>
        <p><strong>País:</strong> ${country || "-"}</p>
        <p><strong>Número de sucursales:</strong> ${storesCount}</p>
        <p><strong>Volumen mensual estimado:</strong> ${monthlySales || "-"}</p>
        <p><strong>POS actual:</strong> ${currentPos || "-"}</p>
        <p><strong>Timeline:</strong> ${timeline || "-"}</p>
        <p><strong>Requerimientos:</strong><br/>${requirements || "-"}</p>
        <hr/>
        <p><strong>User auth ID:</strong> ${user?.id || "-"}</p>
        <p><strong>User email:</strong> ${user?.email || "-"}</p>
      `,
    });

    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: "No se pudo enviar la solicitud. Intenta nuevamente.",
    };
  }
}
