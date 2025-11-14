import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import initTranslations from "@/i18n";
import jwt from "jsonwebtoken";
import { redirect } from "next/navigation";

export default async function AcceptInvitePage({
  searchParams,
  params,
}: {
  searchParams: Promise<{ token?: string }>;
  params: Promise<{ lang: string }>;
}) {
  const { token } = await searchParams;
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["accept-invite"]);

  if (!token) redirect(`/${lang}/login?error=missing_token`);

  try {
    const payload = jwt.verify(token, process.env.MARTPOS_INVITE_SECRET!);
    const invite = payload as {
      store_id: string;
      email: string;
      role: "admin" | "cashier";
    };

    return (
      <div className="min-h-screen flex flex-col gap-8 items-center justify-center px-4">
        {/* ----------------------------- LOGO ----------------------------- */}
        <div
          title="brand-logo"
          className="relative mr-6 flex items-center space-x-2"
        >
          <Icons.logo className="w-auto h-[35px]" />
          <Icons.logotipo className="w-auto h-[20px]" />
        </div>

        {/* ----------------------------- CARD ----------------------------- */}
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>{t("title")}</CardTitle>

            <CardDescription>
              {t("description.before_role")}{" "}
              <span className="font-medium">
                {invite.role === "admin"
                  ? t("roles.admin")
                  : t("roles.cashier")}
              </span>{" "}
              {t("description.after_role")}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              action={`/${lang}/api/accept-employee-invitation?token=${token}`}
              method="POST"
            >
              <Button type="submit" className="w-full mt-4">
                {t("accept_button")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  } catch {
    redirect(`/${lang}/login?error=invalid_token`);
  }
}
