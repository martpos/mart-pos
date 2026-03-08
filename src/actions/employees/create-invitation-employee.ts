"use server";

import { createServer } from "@/lib/supabase/server";
import { createServiceSupabase } from "@/lib/supabase/service";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import { PostgrestError } from "@supabase/supabase-js";
import { Resend } from "resend";

interface CreateInvitationEmployeeArgs {
  storeId: string;
  email: string;
  fullName: string;
  role: "admin" | "cashier";
  internalId: string;
  pinHash: string;
  lang: string;
  employee_id: string;
}

export async function createInvitationEmployeeAction(
  args: CreateInvitationEmployeeArgs,
): Promise<{
  data: string | null;
  error: PostgrestError | null;
  inviteError: string | null;
}> {
  const supabase = await createServer();
  const service = createServiceSupabase();
  const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

  try {
    const { data, error } = await supabase.rpc("create_invitation_employee", {
      p_store_id: args.storeId,
      p_email: args.email,
      p_full_name: args.fullName,
      p_role: args.role,
      p_internal_id: args.internalId,
      p_pin_hash: args.pinHash,
      p_employee_id: args.employee_id,
    });

    if (error || !data) {
      return { data: null, error, inviteError: null };
    }

    const siteConfig = getSiteConfig(args.lang);
    const redirectTo = `${siteConfig.url}/${args.lang}/auth/callback?next=/${args.lang}/accept-invitation/${data}`;

    // 1. Intentar invitar al usuario
    const { error: inviteError } = await service.auth.admin.inviteUserByEmail(
      args.email,
      { redirectTo },
    );

    // 2. Si el error es que el usuario ya existe:
    if (inviteError && inviteError.message.toLowerCase().includes("already")) {
      const { data: linkData, error: linkError } =
        await service.auth.admin.generateLink({
          type: "magiclink",
          email: args.email,
          options: { redirectTo },
        });

      if (linkError) {
        return { data, error: null, inviteError: linkError.message };
      }

      if (!resend) {
        return {
          data,
          error: null,
          inviteError: "EMAIL_PROVIDER_NOT_CONFIGURED",
        };
      }

      const actionLink = linkData?.properties?.action_link;
      if (!actionLink) {
        return { data, error: null, inviteError: "MAGIC_LINK_NOT_AVAILABLE" };
      }

      await resend.emails.send({
        from: "Mart POS <noreply@martpos.app>",
        to: args.email,
        subject: "Acceso a tu cuenta en Mart POS",
        html: `
          <h2>Accede a tu cuenta</h2>
          <p>Haz clic para continuar:</p>
          <a href="${actionLink}" style="display:inline-block;background:#111;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Ingresar</a>
        `,
      });

      return { data, error: null, inviteError: null };
    }

    return {
      data,
      error: null,
      inviteError: inviteError ? inviteError.message : null,
    };
  } catch (error: any) {
    return { data: null, error, inviteError: null };
  }
}
