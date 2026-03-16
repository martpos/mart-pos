"use client";

import { clearPosEmployeeSessionAction } from "@/actions/employees";
import { clearActiveStoreSessionAction } from "@/actions/store/clear-active-store-session";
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
import { RainbowButton } from "@/components/ui/rainbow-button";
import { useDeviceLogStore } from "@/hooks/use-device-log";
import { useOnboardingStep } from "@/hooks/use-onboarding-step";
import { useUserNetworkLogStore } from "@/hooks/use-user-network-log-store";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { IconEye, IconEyeOff, IconLock } from "@tabler/icons-react";
import { AtSignIcon } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { signup, SingUpState } from "./actions";

const initialState: SingUpState = {
  data: { user: null, session: null },
  error: null,
  message: "POS",
  code: "unknown",
  title: "MART",
  type: "info",
};

export default function SignUpPage() {
  const { t } = useTranslation("signup");
  const [state, formAction, isPending] = useActionState(signup, initialState);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigation = useRouter();
  const supabase = createClient();
  const searchParams = useSearchParams();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";
  const { trackDeviceLog } = useDeviceLogStore();
  const { completeStep } = useOnboardingStep("signup");
  const { trackNetworkEvent } = useUserNetworkLogStore();

  const plan = searchParams.get("plan");
  const nextPath = searchParams.get("next");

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
    navigation.replace("/store/dashboard");
  }, [authChecked, navigation, user]);

  useEffect(() => {
    if (!hasSubmitted || isPending) return;

    const run = async () => {
      setHasSubmitted(false);
      await clearClientPOSData();
      await supabase.auth.signOut();
      setUser(null);

      if (state.type === "error") {
        toast.error(state.title, { description: state.message });
        return;
      }

      if (state.type === "success") {
        completeStep();
        trackDeviceLog("login");
        trackNetworkEvent("signup");

        await Promise.allSettled([
          clearPosEmployeeSessionAction(),
          clearActiveStoreSessionAction(),
        ]);

        toast.success(state.title, { description: state.message });
        if (state.data.session) {
          navigation.push(`/${lang}/setup`);
          return;
        }
        const nextQuery = nextPath
          ? `?next=${encodeURIComponent(nextPath)}`
          : "";
        navigation.push(`/${lang}/login${nextQuery}`);
        return;
      }

      if (state.type === "info") {
        trackDeviceLog("signup");
        toast(state.title, { description: state.message });
      }
    };

    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hasSubmitted,
    isPending,
    state,
    navigation,
    trackDeviceLog,
    completeStep,
    trackNetworkEvent,
  ]);

  if (authChecked && user) {
    return null;
  }

  return (
    <div className="relative grid min-h-screen w-full md:grid-cols-2 lg:grid-cols-[1fr_0.55fr]">
      <div className="h-full place-content-center p-8">
        <div className="mx-auto flex h-full flex-col items-center justify-center gap-6 sm:w-xs">
          <Link
            href="/"
            className="z-10 block w-max rounded-md p-2 transition hover:bg-muted"
          >
            <Logo className="h-4.5" />
          </Link>

          <h1 className="text-center font-semibold text-xl">
            {t("header.title")}
          </h1>

          <form
            action={(fd) => {
              setHasSubmitted(true);
              if (plan) fd.set("plan", plan);
              fd.set("lang", lang);
              void clearClientPOSData();
              formAction(fd);
            }}
            className="w-full space-y-3"
          >
            <div className="space-y-2">
              <Label htmlFor="email">{t("form.email_label")}</Label>
              <InputGroup>
                <InputGroupInput
                  id="email"
                  type="email"
                  name="email"
                  placeholder={t("form.email_placeholder") || ""}
                  disabled={isPending}
                  autoComplete="email"
                />
                <InputGroupAddon align="inline-start">
                  <AtSignIcon />
                </InputGroupAddon>
              </InputGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t("form.password_label")}</Label>
              <div className="relative">
                <IconLock className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  name="password"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("form.password_placeholder") || ""}
                  minLength={6}
                  required
                  disabled={isPending}
                  autoComplete="new-password"
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-3 z-10 -translate-y-1/2 cursor-pointer text-muted-foreground transition hover:text-foreground disabled:cursor-not-allowed"
                  onClick={() => setShowPassword((current) => !current)}
                  disabled={isPending}
                  aria-label={
                    showPassword
                      ? t("form.hide_password")
                      : t("form.show_password")
                  }
                >
                  {showPassword ? (
                    <IconEyeOff className="size-4" />
                  ) : (
                    <IconEye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {plan === "trial" ? (
              <RainbowButton disabled={isPending} className="w-full">
                {isPending ? (
                  <>
                    <Icons.spinner className="h-4 w-4 animate-spin" />
                    {t("form.button_creating")}
                  </>
                ) : (
                  t("form.button_create")
                )}
              </RainbowButton>
            ) : (
              <Button
                type="submit"
                className="w-full cursor-pointer"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Icons.spinner className="h-4 w-4 animate-spin" />
                    {t("form.button_creating")}
                  </>
                ) : (
                  t("form.button_create")
                )}
              </Button>
            )}
          </form>

          <p className="w-full text-center text-muted-foreground text-xs">
            {t("legal.prefix")}{" "}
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
          </p>

          <div className="text-center text-sm">
            {t("footer.have_account")}{" "}
            <Link
              href="/login"
              className="underline underline-offset-4 hover:text-primary"
            >
              {t("footer.login")}
            </Link>
          </div>
        </div>
      </div>

      <div className="hidden size-full flex-col overflow-hidden border-l md:flex">
        <div className="px-10 pt-16 text-center">
          <h2 className="text-balance font-bold text-2xl">
            {t("showcase.title")}
          </h2>
          <p className="mt-4 text-pretty text-muted-foreground">
            {t("showcase.description")}
          </p>
        </div>

        <div className="relative size-full overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-background via-background/75 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-background via-background/80 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-background via-background/70 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-background via-background/70 to-transparent" />

          <div className="absolute -inset-x-[50%] grid grid-cols-3 gap-4 overflow-hidden px-4 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_85%,transparent)]">
            <div className="space-y-4 pt-8">
              <SkeletonTile className="h-44 bg-foreground/4" />
              <SkeletonTile className="h-52 bg-foreground/2" />
              <SkeletonTile className="h-44 bg-foreground/4" />
              <SkeletonTile className="h-52 bg-foreground/2" />
            </div>

            <div className="space-y-4 pt-16">
              <SkeletonTile className="h-30 bg-foreground/4" />
              <figure className="relative overflow-hidden rounded-xl border border-border/70 bg-background px-6 py-8 dark:border-white/15 dark:ring-1 dark:ring-white/8">
                <div className="pointer-events-none absolute top-0 left-0 hidden h-36 w-36 -translate-x-8 -translate-y-8 rounded-full blur-3xl dark:block dark:bg-[radial-gradient(circle,rgba(255,255,255,0.3),rgba(255,255,255,0.1)_40%,transparent_76%)]" />
                <div className="pointer-events-none absolute inset-0 hidden rounded-[inherit] dark:block dark:bg-[linear-gradient(135deg,rgba(255,255,255,0.08),transparent_22%,transparent_72%,rgba(255,255,255,0.04))]" />
                <blockquote className="text-xl leading-tight">
                  &quot;
                  <span className="font-medium">
                    {t("showcase.brand")}
                  </span>{" "}
                  {t("showcase.quote")}&quot;
                </blockquote>
                <figcaption className="mt-6">
                  <div className="space-y-0.5">
                    <cite className="font-medium text-foreground text-sm not-italic">
                      {t("showcase.author")}
                    </cite>
                    <div className="text-muted-foreground text-xs">
                      {t("showcase.role")}
                    </div>
                  </div>
                </figcaption>
              </figure>
              <SkeletonTile className="h-44 bg-foreground/4" />
              <SkeletonTile className="h-60 bg-foreground/4" />
              <SkeletonTile className="h-36 bg-foreground/4" />
            </div>

            <div className="space-y-4 pt-10">
              <SkeletonTile className="h-52 bg-foreground/4" />
              <SkeletonTile className="h-44 bg-foreground/2" />
              <SkeletonTile className="h-60 bg-foreground/4" />
              <SkeletonTile className="h-44 bg-foreground/2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SkeletonTile({ className }: { className?: string }) {
  return <div className={cn("rounded-xl", className)} />;
}
