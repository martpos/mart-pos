"use server";

import { createServiceSupabase } from "@/lib/supabase/service";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import { PostgrestError } from "@supabase/supabase-js";
import { Resend } from "resend";

interface ResendInvitationArgs {
  employeeId?: string;
  email?: string;
  lang: string;
}

export async function resendEmployeeInvitationAction(
  args: ResendInvitationArgs,
): Promise<{ error: PostgrestError | null; message?: string }> {
  const service = createServiceSupabase();
  const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

  try {
    let employeeId = args.employeeId || null;
    let email = args.email?.trim().toLowerCase() || null;

    if (!employeeId) {
      if (!email) {
        return {
          error: { message: "EMAIL_REQUIRED" } as PostgrestError,
        };
      }

      const { data, error } = await service
        .from("employees")
        .select("id,email,invitation_status")
        .eq("email", email)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error || !data) {
        return {
          error:
            error || ({ message: "INVITATION_NOT_FOUND" } as PostgrestError),
        };
      }

      if (data.invitation_status !== "pending") {
        return {
          error: { message: "INVITATION_NOT_PENDING" } as PostgrestError,
        };
      }

      employeeId = data.id;
      email = data.email;
    }

    if (!email) {
      const { data, error } = await service
        .from("employees")
        .select("email,invitation_status")
        .eq("id", employeeId)
        .maybeSingle();

      if (error || !data) {
        return {
          error:
            error || ({ message: "INVITATION_NOT_FOUND" } as PostgrestError),
        };
      }

      if (data.invitation_status !== "pending") {
        return {
          error: { message: "INVITATION_NOT_PENDING" } as PostgrestError,
        };
      }

      email = data.email;
    }

    const siteConfig = getSiteConfig(args.lang);
    const redirectTo = `${siteConfig.url}/${args.lang}/auth/callback?next=/${args.lang}/accept-invitation/${employeeId}`;

    const { error: inviteError } = await service.auth.admin.inviteUserByEmail(
      email ?? "",
      { redirectTo },
    );

    if (inviteError) {
      if (inviteError.message?.toLowerCase().includes("already")) {
        const { data: linkData, error: linkError } =
          await service.auth.admin.generateLink({
            type: "magiclink",
            email: email ?? "",
            options: { redirectTo },
          });

        if (linkError) {
          return { error: linkError as any };
        }

        if (!resend) {
          return {
            error: {
              message: "EMAIL_PROVIDER_NOT_CONFIGURED",
            } as PostgrestError,
          };
        }

        const actionLink = linkData?.properties?.action_link;
        if (!actionLink) {
          return {
            error: { message: "MAGIC_LINK_NOT_AVAILABLE" } as PostgrestError,
          };
        }

        await resend.emails.send({
          from: "Mart POS <noreply@martpos.app>",
          to: email ?? "",
          subject: "Acceso a tu cuenta en Mart POS",
          html: `
            <h2>Accede a tu cuenta</h2>
            <p>Haz clic para continuar:</p>
            <a href="${actionLink}" style="display:inline-block;background:#111;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Ingresar</a>
          `,
        });

        return { error: null };
      }
      return { error: inviteError as any };
    }

    return { error: null };
  } catch (error: any) {
    return { error };
  }
}
