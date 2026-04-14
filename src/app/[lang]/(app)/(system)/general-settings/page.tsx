import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import {
  CardTitle as TypoCardTitle,
  PageTitle,
  Text,
} from "@/components/common/typography";
import { LogoutSessionButton } from "./_components/logout-session-button";
import { ThemeModeSelector } from "./_components/theme-mode-selector";
import initTranslations from "@/i18n";
import { LanguageSelector } from "./_components/language-selector";
import { DeviceSecuritySettingsCard } from "./_components/device-security-settings-card";
import { SwitchStoreCard } from "./_components/switch-store-card";
import { getActiveStoreSessionAction, getStoresAction } from "@features/stores";

function formatDateTime(
  value: string | null | undefined,
  notAvailable: string,
  locale: string,
) {
  if (!value) return notAvailable;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return notAvailable;

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function maskEmail(email: string | null | undefined, notAvailable: string) {
  const value = String(email || "").trim();
  if (!value || !value.includes("@")) return notAvailable;
  const [name, domain] = value.split("@");
  if (!domain) return notAvailable;
  if (name.length <= 2) return `${name[0] || "*"}***@${domain}`;
  return `${name.slice(0, 2)}***@${domain}`;
}

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["app-general-settings"]);
  const supabase = await createServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const { data: stores } = await getStoresAction();
  const { data: activeStore } = await getActiveStoreSessionAction();
  const storeCount = Array.isArray(stores) ? stores.length : 0;

  const notAvailable = t("common.notAvailable");
  const email = maskEmail(user?.email, notAvailable);
  const locale =
    lang === "es-CO"
      ? "es-CO"
      : lang === "es"
        ? "es-ES"
        : lang === "fr"
          ? "fr-FR"
          : lang === "pt"
            ? "pt-BR"
            : "en-US";
  const lastSignIn = formatDateTime(user?.last_sign_in_at, notAvailable, locale);
  const createdAt = formatDateTime(user?.created_at, notAvailable, locale);
  const provider =
    user?.app_metadata?.provider ||
    user?.app_metadata?.providers?.[0] ||
    "email";
  const isVerified =
    !!user?.confirmed_at || !!user?.user_metadata?.email_verified;

  return (
    <div className="mx-auto w-full p-4 sm:p-6">
      <div className="mb-6">
        <PageTitle>{t("page.title")}</PageTitle>
        <Text variant="muted">{t("page.description")}</Text>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <TypoCardTitle>{t("account.title")}</TypoCardTitle>
            <Text variant="muted">
              {t("account.description")}
            </Text>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Text variant="caption">{t("account.email")}</Text>
              <Text weight="medium">{email}</Text>
            </div>

            <div>
              <Text variant="caption">{t("account.lastSignIn")}</Text>
              <Text weight="medium">{lastSignIn}</Text>
            </div>

            <div>
              <Text variant="caption">{t("account.provider")}</Text>
              <Text weight="medium" className="capitalize">
                {String(provider)}
              </Text>
            </div>

            <div>
              <Text variant="caption">{t("account.createdAt")}</Text>
              <Text weight="medium">{createdAt}</Text>
            </div>

            <div>
              <Text variant="caption">
                {t("account.verificationStatus")}
              </Text>
              <Badge
                className={
                  isVerified
                    ? "mt-1 border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "mt-1"
                }
                variant="secondary"
              >
                {isVerified
                  ? t("account.verified")
                  : t("account.unverified")}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <TypoCardTitle>{t("language.title")}</TypoCardTitle>
            <Text variant="muted">
              {t("language.description")}
            </Text>
          </CardHeader>
          <CardContent>
            <LanguageSelector />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <TypoCardTitle>{t("appearance.title")}</TypoCardTitle>
            <Text variant="muted">
              {t("appearance.description")}
            </Text>
          </CardHeader>
          <CardContent>
            <ThemeModeSelector />
          </CardContent>
        </Card>

        <DeviceSecuritySettingsCard />

        {storeCount > 1 ? (
          <Card>
            <CardHeader>
              <TypoCardTitle>{t("storeSwitcher.title")}</TypoCardTitle>
              <Text variant="muted">
                {t("storeSwitcher.description")}
              </Text>
            </CardHeader>
            <CardContent>
              <SwitchStoreCard activeStoreName={activeStore?.name} />
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <TypoCardTitle>{t("session.title")}</TypoCardTitle>
            <Text variant="muted">
              {t("session.description")}
            </Text>
          </CardHeader>
          <CardContent>
            <LogoutSessionButton />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
