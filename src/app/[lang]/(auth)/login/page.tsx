"use client";

import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCheckoutStore } from "@/hooks/use-checkout-store";
import { useDeviceLogStore } from "@/hooks/use-device-log";
import { useUserNetworkLogStore } from "@/hooks/use-user-network-log-store";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";
import { clearActiveStoreSessionAction } from "@/actions/store/clear-active-store-session";
import { clearPosEmployeeSessionAction } from "@/actions/employees";
import { IconUser, IconX } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useActionState, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { login, LoginState } from "./actions";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";

function maskEmail(email?: string | null) {
  if (!email) return "";
  const [name, domain] = email.split("@");
  if (!domain) return email;
  const maskedName =
    name.length > 2 ? name.slice(0, 2) + "*".repeat(name.length - 2) : name;
  const maskedDomain =
    domain.length > 5 ? domain.slice(0, 2) + "..." + domain.slice(-3) : domain;
  return `${maskedName}@${maskedDomain}`;
}

const initialState: LoginState = {
  data: { user: null, session: null, weakPassword: null },
  error: null,
  message: "POS",
  code: "unknown",
  title: "MART",
  type: "info",
};

function LoginInner() {
  const { t } = useTranslation("login");
  const [state, formAction, isPending] = useActionState(login, initialState);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isBannerVisible, setIsBannerVisible] = useState(true);
  const { setRegisterId, setStoreId } = useCheckoutStore();
  const router = useRouter();
  const { trackDeviceLog } = useDeviceLogStore();
  const { trackNetworkEvent } = useUserNetworkLogStore();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const supabase = createClient();
  const lang = useCurrentLocale(i18nConfig);

  useEffect(() => {
    async function checkUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      setAuthChecked(true);
    }
    void checkUser();
  }, [supabase]);

  useEffect(() => {
    if (!authChecked || !user) return;
    router.replace("/store/dashboard");
  }, [authChecked, router, user]);

  useEffect(() => {
    if (!hasSubmitted || isPending) return;

    const run = async () => {
      await clearClientPOSData();
      if (state.type === "error") {
        toast.error(state.title, { description: state.message });
        return;
      }

      if (state.type === "success") {
        toast.success(state.title, { description: state.message });
      }
      trackDeviceLog("login");
      trackNetworkEvent("login");

      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);

      setStoreId("");
      setRegisterId("");

      if (nextPath) {
        router.push(nextPath);
        return;
      }
      router.push(`/${lang}/store/dashboard`);
    };

    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state,
    router,
    hasSubmitted,
    isPending,
    setStoreId,
    setRegisterId,
    trackDeviceLog,
    trackNetworkEvent,
  ]);

  if (authChecked && user) {
    return null;
  }

  return (
    <div className="relative w-full flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      {/* Logged-in banner */}
      {user && isBannerVisible && (
        <div className="bg-muted absolute flex items-center justify-center top-0 w-full border-b border-border px-4 py-3 text-foreground animate-in fade-in slide-in-from-top duration-300">
          <div className="flex gap-10 md:items-center">
            <div className="flex gap-3 items-center">
              <div
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15"
                aria-hidden="true"
              >
                <IconUser className="opacity-80 text-primary" size={16} />
              </div>
              <div className="flex grow flex-col justify-between gap-10 md:flex-row md:items-center">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">
                    {t("banner.logged_in_as", { email: maskEmail(user.email) })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("banner.description")}
                  </p>
                </div>

                <div className="flex gap-2 max-md:flex-wrap">
                  <Button
                    size="sm"
                    className="text-sm"
                    variant="outline"
                    asChild
                  >
                    <Link href={"/store"}>{t("banner.go_to_pos")}</Link>
                  </Button>
                  <Button
                    size="sm"
                    className="text-sm"
                    variant="ghost"
                    onClick={async () => {
                      await clearClientPOSData();
                      await Promise.allSettled([
                        clearPosEmployeeSessionAction(),
                        clearActiveStoreSessionAction(),
                      ]);

                      await supabase.auth.signOut();
                      setUser(null);
                      toast(t("banner.signed_out"), {
                        description: t("banner.signed_out_desc"),
                      });
                    }}
                  >
                    {t("banner.sign_out")}
                  </Button>
                </div>
              </div>
            </div>

            <Button
              variant="ghost"
              className="group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"
              onClick={() => setIsBannerVisible(false)}
              aria-label={t("banner.close_banner")}
            >
              <IconX
                size={16}
                className="opacity-60 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Button>
          </div>
        </div>
      )}

      {/* Login Card */}
      <div className="flex w-full max-w-sm flex-col gap-6 mt-16">
        <Link
          href="/"
          className="flex items-center self-center gap-2 font-medium"
        >
          <Icons.logo className="w-auto h-8.75" />
          <Icons.logotipo className="w-auto h-5" />
        </Link>

        <div className="flex flex-col gap-6">
          <Card className="shadow-none transition-all duration-200">
            <CardHeader className="text-center">
              <CardTitle className="text-xl">{t("card.title")}</CardTitle>
              <CardDescription>{t("card.description")}</CardDescription>
            </CardHeader>

            <CardContent>
              <form
                action={(fd) => {
                  setHasSubmitted(true);
                  clearClientPOSData();
                  formAction(fd);
                }}
              >
                <div className="grid gap-6">
                  {/* Email */}
                  <div className="grid gap-3">
                    <Label htmlFor="email">{t("form.email_label")}</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder={t("form.email_placeholder") || ""}
                      disabled={isPending}
                    />
                  </div>

                  {/* Password */}
                  <div className="grid gap-3">
                    <div className="flex items-center">
                      <Label htmlFor="password">
                        {t("form.password_label")}
                      </Label>
                      <Link
                        href="/password_reset"
                        className="ml-auto text-sm underline-offset-4 hover:underline"
                      >
                        {t("form.forgot_password")}
                      </Link>
                    </div>

                    <Input
                      name="password"
                      id="password"
                      type="password"
                      placeholder={t("form.password_placeholder") || ""}
                      disabled={isPending}
                    />
                  </div>

                  {/* Login Button */}
                  <Button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2"
                    disabled={isPending}
                  >
                    {isPending ? (
                      <>
                        <Icons.spinner className="h-4 w-4 animate-spin" />
                        {t("form.button_loading")}
                      </>
                    ) : (
                      t("form.button_login")
                    )}
                  </Button>

                  {/* Signup link */}
                  <div className="text-center text-sm">
                    {t("form.no_account")}{" "}
                    <Link
                      href="/signup"
                      className="underline underline-offset-4 hover:text-primary"
                    >
                      {t("form.sign_up")}
                    </Link>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Legal */}
          <div className="text-muted-foreground text-center text-xs text-balance">
            {t("legal.tos_prefix")}{" "}
            <Link
              href="/legal/terms"
              className="underline underline-offset-4 hover:text-primary"
            >
              {t("legal.terms")}
            </Link>{" "}
            {t("legal.and")}{" "}
            <Link
              href="/legal/privacy"
              className="underline underline-offset-4 hover:text-primary"
            >
              {t("legal.privacy")}
            </Link>
            .
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="relative w-full flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
          <div className="flex w-full max-w-sm flex-col gap-6 mt-16">
            <Link
              href="/"
              className="flex items-center self-center gap-2 font-medium"
            >
              <Icons.logo className="w-auto h-8.75" />
              <Icons.logotipo className="w-auto h-5" />
            </Link>
            <Card className="shadow-none transition-all duration-200">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Iniciar sesión</CardTitle>
                <CardDescription>Validando acceso…</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      }
    >
      <LoginInner />
    </Suspense>
  );
}
