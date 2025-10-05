import jwt from "jsonwebtoken";
import { redirect } from "next/navigation";

export default async function AcceptInvitePage({
  searchParams,
  params,
}: {
  searchParams: Promise<{ token?: string }>;
  params: Promise<{
    lang: string;
  }>;
}) {
  const { token } = await searchParams;
  const { lang } = await params;
  if (!token) redirect("/login?error=missing_token");

  try {
    const payload = jwt.verify(token, process.env.MARTPOS_INVITE_SECRET!);
    const invite = payload as {
      store_id: string;
      email: string;
      role: "admin" | "cashier";
    };

    return (
      <div className="max-w-md mx-auto py-12 text-center">
        <h1 className="text-2xl font-bold mb-2">Invitación a Mart POS</h1>
        <p className="text-muted-foreground mb-6">
          Has sido invitado como <b>{invite.role}</b> en una tienda Mart POS.
        </p>
        <form
          action={`/${lang}/api/accept-employee-invitation?token=${token}`}
          method="POST"
        >
          <button className="mt-6 px-4 py-2 bg-black text-white rounded-md hover:bg-zinc-800 transition">
            Aceptar invitación
          </button>
        </form>
      </div>
    );
  } catch {
    redirect("/login?error=invalid_token");
  }
}
