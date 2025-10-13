"use server";

import { createServerActionClient } from "@/lib/supabase/service";
import { revalidatePath } from "next/cache";
import { Resend } from "resend";
import jwt from "jsonwebtoken";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { createServer } from "@/lib/supabase/server";

const resend = new Resend(process.env.RESEND_API_KEY);
const INVITE_SECRET = process.env.MARTPOS_INVITE_SECRET!;

type InviteEmployeeInput = {
  storeId: string;
  full_name: string;
  email: string;
  role: "admin" | "cashier";
};

export async function inviteEmployeeAction({
  storeId,
  full_name,
  email,
  role,
}: InviteEmployeeInput) {
  const supabase_service_role = createServerActionClient();
  const supabase = await createServer();

  let authUserId: string | null = null;
  let userExists = false;
  let inviteUrl = "";
  let employeeCreated = false;

  try {
    // 🧩 Validar si ya existe un empleado con ese email en la tienda
    const { data: exists, error: existsError } = await supabase
      .rpc("check_employee_exists_with_role", {
        p_store_id: storeId,
        p_email: email,
      })
      .select("already_exists, existing_role, current_user_role")
      .single();

    if (existsError) {
      console.error("⚠️ Error verificando empleado:", existsError.message);
      return {
        type: "error",
        message: existsError.message,
      };
    }

    if (exists?.current_user_role !== "owner") {
      return {
        type: "error",
        message: `No tienes permisos para agregar empleados en esta tienda.`,
      };
    }

    if (exists?.already_exists) {
      return {
        type: "error",
        message: `El empleado con email ${email} ya existe como ${exists.existing_role} en esta tienda.`,
      };
    }

    // 2️⃣ Intentar crear el usuario
    const { data: newUser, error: createError } =
      await supabase_service_role.auth.admin.createUser({
        email,
        password: "MartPOS123*",
        email_confirm: true,
      });

    // 🟢 Caso 1: usuario nuevo creado correctamente
    if (!createError && newUser?.user?.id) {
      authUserId = newUser.user.id;

      const { error: rpcError } = await supabase.rpc("invite_employee", {
        p_store_id: storeId,
        p_email: email,
        p_role: role,
        p_full_name: full_name,
        p_auth_user_id: authUserId,
      });

      if (rpcError) {
        console.error("❌ Error RPC invite_employee:", rpcError.message);
        console.log(rpcError);
        return {
          type: "error",
          message: rpcError.message,
        };
      } else {
        employeeCreated = true;
      }
    }

    // 🔴 Caso 2: ya existía el usuario en Auth

    console.log(createError);
    if (createError?.code === "email_exists") {
      userExists = true;

      // Creamos token de invitación sin buscar auth_user_id
      const token = jwt.sign(
        {
          store_id: storeId,
          email,
          role,
          full_name,
          type: "invite",
        },
        INVITE_SECRET,
        { expiresIn: "7d" }
      );

      inviteUrl = `${siteConfig.url}/invite-employee?token=${token}`;

      // ✉️ Enviar correo de invitación
      try {
        await resend.emails.send({
          from: "Mart POS <noreply@martpos.app>",
          to: email,
          subject: `Invitación a unirte a Mart POS`,
          html: `
            <h2>¡Hola ${full_name}!</h2>
            <p>Has sido invitado como <b>${role}</b> en Mart POS.</p>
            <p>Para aceptar la invitación y vincular tu cuenta, haz clic aquí:</p>
            <a href="${inviteUrl}"
               style="display:inline-block;background:#111;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">
               Aceptar invitación
            </a>
            <p>Este enlace caduca en 7 días.</p>
          `,
        });
        console.log("📧 Invitación enviada a:", email);
      } catch (mailErr: any) {
        console.error("⚠️ Error enviando correo:", mailErr.message);
      }
    }

    // 3️⃣ Revalidar cache (no crítico)
    try {
      revalidatePath(`/stores/${storeId}/employees`);
    } catch {
      console.warn("⚠️ No se pudo revalidar ruta.");
    }

    // 4️⃣ Resumen final
    if (employeeCreated) {
      return {
        type: "success",
        message: `Empleado ${full_name} creado correctamente.`,
      };
    }

    if (userExists) {
      return {
        type: "info",
        message: `El usuario ${email} ya existía, se envió una invitación para vincular su cuenta.`,
      };
    }

    return {
      type: "warning",
      message: ``,
    };
  } catch (err: any) {
    console.error("❌ Error general:", err.message);
    return {
      type: "error",
      message: err.message || "Error inesperado al crear invitación.",
    };
  }
}
