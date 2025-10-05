import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { createServer } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token)
    return NextResponse.redirect(
      new URL("/login?error=missing_token", req.url)
    );

  try {
    // Verificar token
    const payload = jwt.verify(token, process.env.MARTPOS_INVITE_SECRET!);
    const invite = payload as {
      store_id: string;
      email: string;
      full_name: string;
      role: "admin" | "cashier";
    };

    const supabase = await createServer();

    // Crear empleado vinculado al usuario logueado
    const { data: employeeId, error } = await supabase.rpc(
      "accept_invitation",
      {
        p_store_id: invite.store_id,
        p_role: invite.role,
        p_full_name: invite.full_name,
      }
    );

    if (error) {
      console.error("❌ Error aceptando invitación:", error.message);
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(error.message)}`, req.url)
      );
    }

    console.log("✅ Invitación aceptada:", employeeId);

    // Redirigir al dashboard o tienda
    return NextResponse.redirect(
      new URL(`/stores/${invite.store_id}/overview`, req.url)
    );
  } catch (err: any) {
    console.error("⚠️ Token inválido:", err.message);
    return NextResponse.redirect(
      new URL("/login?error=invalid_or_expired_token", req.url)
    );
  }
}
