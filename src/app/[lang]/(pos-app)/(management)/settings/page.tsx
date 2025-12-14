import { ChooseTheme } from "@/components/choose-theme";
import { LanguageChanger } from "@/components/language-changer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import { IconBuildingStore } from "@tabler/icons-react";
import {
  IconGlobe,
  IconLogout2,
  IconPalette,
  IconUser,
} from "@tabler/icons-react";
import { ButtonLogout } from "./_components/button-logout";
import { CreateStoreDialog } from "./_components/create-store-dialog";
import initTranslations from "@/i18n";
import { PrinterAgentCard } from "./_components/mpos-core-card";
import { headers } from "next/headers";

function resolveCurrency(country: string) {
  switch (country) {
    case "CO":
      return "COP";
    case "MX":
      return "MXN";
    case "ES":
      return "EUR";
    case "AR":
      return "ARS";
    case "CL":
      return "CLP";
    default:
      return "USD";
  }
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const h = await headers();

  const country = h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "US";

  const currency = resolveCurrency(country);

  const { lang } = await params;
  const supabase = await createServer();
  const { t } = await initTranslations(lang, ["settings"]);

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;

  const { data: plan } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("plan_name")
    .single();

  const { data: businessStatus } = await supabase.rpc(
    "check_user_business_status"
  );

  const businessId = businessStatus?.business_id || null;
  const last_sign_in_at = user?.last_sign_in_at;
  const email_verified = user?.user_metadata.email_verified;

  return (
    <div className="min-h-screen w-full bg-background">
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-xl font-bold text-foreground">
            {t("settings.page.title")}
          </h1>
          <p className="text-muted-foreground">
            {t("settings.page.description")}
          </p>
        </div>

        <div className="space-y-6 w-full">
          {/* ACCOUNT SECTION */}
          <Card>
            <CardContent>
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                  <IconUser className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {t("settings.sections.account.title")}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.sections.account.description")}
                  </p>
                </div>
              </div>

              {/* PRINTER AGENT SECTION */}

              <div className="space-y-6">
                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      {t("settings.sections.account.email_label")}
                    </p>
                    <p className="text-sm text-foreground font-medium break-all">
                      {user?.email || t("settings.sections.account.loading")}
                    </p>
                  </div>
                </div>

                {/* Last login */}
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      {t("settings.sections.account.last_login_label")}
                    </p>
                    <p className="text-sm text-foreground font-medium">
                      {last_sign_in_at
                        ? new Date(last_sign_in_at).toLocaleString(lang, {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : t("settings.sections.account.no_data")}
                    </p>
                  </div>
                </div>

                {/* Verification */}
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      {t("settings.sections.account.verified_label")}
                    </p>
                    <div className="mt-1.5">
                      {email_verified ? (
                        <Badge variant="green">
                          {t("settings.ui.badges.verified")}
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
                        >
                          {t("settings.ui.badges.not_verified")}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <PrinterAgentCard />

          {/* LANGUAGE SECTION */}
          <Card>
            <CardContent>
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                  <IconGlobe className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {t("settings.sections.language.title")}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.sections.language.description")}
                  </p>
                </div>
              </div>
              <div className="ml-[52px]">
                <LanguageChanger />
              </div>
            </CardContent>
          </Card>

          {/* APPEARANCE SECTION */}
          <Card>
            <CardContent>
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                  <IconPalette className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {t("settings.sections.appearance.title")}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.sections.appearance.description")}
                  </p>
                </div>
              </div>
              <div className="ml-[52px]">
                <ChooseTheme />
              </div>
            </CardContent>
          </Card>

          {/* STORE SECTION */}
          {plan?.plan_name !== "free" && (
            <Card>
              <CardContent>
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg">
                    <IconBuildingStore className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">
                      {t("settings.sections.store.title")}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.sections.store.description")}
                    </p>
                  </div>
                </div>

                <div className="ml-[52px]">
                  {businessId ? (
                    <CreateStoreDialog
                      businessId={businessId}
                      country={country}
                      currency={currency}
                    />
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      {t("settings.sections.store.no_business")}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* SESSION SECTION */}
          <Card>
            <CardContent>
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-destructive/10">
                  <IconLogout2 className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {t("settings.sections.session.title")}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.sections.session.description")}
                  </p>
                </div>
              </div>
              <div className="ml-[52px]">
                <ButtonLogout />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
