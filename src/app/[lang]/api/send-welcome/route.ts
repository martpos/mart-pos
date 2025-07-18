import { NextRequest } from "next/server";
import { WelcomeWaitlistEmail } from "@/components/email/welcome-waitlist-email";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { email } = body;

    if (!email) {
      return Response.json(
        { error: "El campo 'email' es requerido" },
        { status: 400 }
      );
    }

    const { data, error } = await resend.emails.send({
      from: "Mart POS <hello@martpos.app>",
      to: email,
      subject: "🚀 Estás en la lista de espera de Mart POS",
      react: WelcomeWaitlistEmail(),
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json({ success: true, data });
  } catch (error) {
    return Response.json(
      { error: `Error al procesar el correo ${error}` },
      { status: 500 }
    );
  }
}
