"use client";

import { clearPosEmployeeSessionAction } from "@/actions/employees";
import { clearActiveStoreSessionAction } from "@/actions/store/clear-active-store-session";
import { getStoreBusinessOverviewAction } from "@/actions/store/get-store-business-overview";
import { getStoresAction } from "@/actions/store/get-store";
import { FloatingPaths } from "@/components/floating-paths";
import { Icons } from "@/components/icons";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCheckoutStore } from "@/hooks/use-checkout-store";
import { useDeviceLogStore } from "@/hooks/use-device-log";
import { useUserNetworkLogStore } from "@/hooks/use-user-network-log-store";
import { useStoreEnvironment } from "@/hooks/pos/use-store-environment";
import i18nConfig from "@/i18n-config";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";
import {
  IconEye,
  IconEyeOff,
  IconLock,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { useCurrentLocale } from "next-i18n-router/client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AtSignIcon, ChevronLeftIcon } from "lucide-react";
import { Suspense, useActionState, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { login, LoginState } from "./actions";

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

async function syncRecommendedEnvironmentOnLogin() {
  const { data: stores, error: storesError } = await getStoresAction();
  if (storesError || !Array.isArray(stores) || stores.length === 0) return;

  const primaryStore = stores[0];
  if (!primaryStore?.id) return;

  const { data: overview, error: overviewError } =
    await getStoreBusinessOverviewAction(primaryStore.id);
  if (overviewError || !overview) return;

  const recommendedEnvironment =
    overview.recommended_environment === "live" ? "production" : "sandbox";
  useStoreEnvironment
    .getState()
    .setEnvironment(primaryStore.id, recommendedEnvironment);
}

function LoginInner() {
  const { t } = useTranslation("login");
  const [state, formAction, isPending] = useActionState(login, initialState);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isBannerVisible, setIsBannerVisible] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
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
      await syncRecommendedEnvironmentOnLogin();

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
    <main className="relative w-full overflow-hidden bg-background lg:grid lg:min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      {user && isBannerVisible && (
        <div className="absolute inset-x-0 top-0 z-30 flex justify-center border-b border-border/70 bg-background/90 px-4 py-3 text-foreground backdrop-blur">
          <div className="flex w-full max-w-5xl gap-4 md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15"
                aria-hidden="true"
              >
                <IconUser className="text-primary opacity-80" size={16} />
              </div>
              <div className="flex grow flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">
                    {t("banner.logged_in_as", { email: maskEmail(user.email) })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("banner.description")}
                  </p>
                </div>

                <div className="flex gap-2 max-md:flex-wrap">
                  <Button size="sm" className="text-sm" variant="outline" asChild>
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
              className="group size-8 shrink-0 p-0 hover:bg-transparent"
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

      <section className="relative hidden h-full select-none flex-col border-r bg-secondary p-10 dark:bg-secondary/20 lg:flex">
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-background" />
        <div className="absolute inset-0">
          <FloatingPaths position={1} />
          <FloatingPaths position={-1} />
        </div>
        <Logo className="z-10 mr-auto h-4.5" />
        <div className="z-10 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-xl">&ldquo;{t("hero.quote")}&rdquo;</p>
            <footer className="font-mono font-semibold text-sm">
              ~ {t("hero.author")}
            </footer>
          </blockquote>
        </div>
      </section>

      <section className="relative flex min-h-screen flex-col justify-center px-8">
        <div
          aria-hidden
          className="absolute inset-0 isolate -z-10 opacity-60 contain-strict"
        >
          <div className="absolute top-0 right-0 h-320 w-140 -translate-y-87.5 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,--theme(--color-foreground/.06)_0,hsla(0,0%,55%,.02)_50%,--theme(--color-foreground/.01)_80%)]" />
          <div className="absolute top-0 right-0 h-320 w-60 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,--theme(--color-foreground/.04)_0,--theme(--color-foreground/.01)_80%,transparent_100%)] [translate:5%_-50%]" />
          <div className="absolute top-0 right-0 h-320 w-60 -translate-y-87.5 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,--theme(--color-foreground/.04)_0,--theme(--color-foreground/.01)_80%,transparent_100%)]" />
        </div>

        <Button
          asChild
          variant="ghost"
          className="absolute top-7 left-5"
        >
          <Link href="/">
            <ChevronLeftIcon data-icon="inline-start" />
            {t("form.back_home")}
          </Link>
        </Button>

        <div className="mx-auto space-y-4 sm:w-sm">
          <Logo className="h-4.5 lg:hidden" />
          <div className="flex flex-col space-y-1">
            <h1 className="font-bold text-2xl tracking-wide">
              {t("card.title")}
            </h1>
            <p className="text-base text-muted-foreground">
              {t("card.description")}
            </p>
          </div>

          <form
            className="space-y-4"
            action={(fd) => {
              setHasSubmitted(true);
              clearClientPOSData();
              formAction(fd);
            }}
          >
            <Label htmlFor="email">{t("form.email_label")}</Label>
            <InputGroup>
              <InputGroupInput
                id="email"
                name="email"
                placeholder={t("form.email_placeholder") || ""}
                type="email"
                maxLength={50}
                autoComplete="email"
                disabled={isPending}
              />
              <InputGroupAddon align="inline-start">
                <AtSignIcon />
              </InputGroupAddon>
            </InputGroup>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t("form.password_label")}</Label>
                <Link
                  href="/password_reset"
                  className="ml-auto text-sm underline-offset-4 hover:underline"
                >
                  {t("form.forgot_password")}
                </Link>
              </div>
              <div className="relative">
                <IconLock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  name="password"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("form.password_placeholder") || ""}
                  maxLength={50}
                  autoComplete="current-password"
                  disabled={isPending}
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground transition hover:text-foreground disabled:cursor-not-allowed"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Ocultar contrasena" : "Mostrar contrasena"}
                  disabled={isPending}
                >
                  {showPassword ? (
                    <IconEyeOff className="size-4" />
                  ) : (
                    <IconEye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              className="w-full cursor-pointer"
              type="submit"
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
          </form>
          <p className="text-center text-sm">
            {t("form.no_account")}{" "}
            <Link
              href="/signup"
              className="underline underline-offset-4 hover:text-primary"
            >
              {t("form.sign_up")}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen w-full items-center justify-center bg-background px-6">
          <div className="w-full max-w-md rounded-4xl border border-border/70 bg-background/85 p-7 shadow-[0_24px_90px_-55px_rgba(15,23,42,0.85)] backdrop-blur">
            <div className="space-y-6">
              <Logo className="h-5 [&_img:first-child]:h-10 [&_img:last-child]:h-6" />
              <div className="space-y-3">
                <div className="h-3 w-24 rounded-full bg-muted" />
                <div className="h-9 w-52 rounded-full bg-muted" />
                <div className="h-4 w-full rounded-full bg-muted" />
                <div className="h-4 w-4/5 rounded-full bg-muted" />
              </div>
              <div className="space-y-3">
                <div className="h-11 w-full rounded-xl bg-muted" />
                <div className="h-11 w-full rounded-xl bg-muted" />
                <div className="h-11 w-full rounded-xl bg-muted" />
              </div>
            </div>
          </div>
        </main>
      }
    >
      <LoginInner />
    </Suspense>
  );
}
