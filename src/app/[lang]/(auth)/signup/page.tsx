"use client";

import { Icons } from "@/components/icons";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { CometCard } from "@/components/ui/comet-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { IconUserFilled } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { signup, SingUpState } from "./actions";
import { useTranslation } from "react-i18next";
import { useDeviceLogStore } from "@/hooks/use-device-log";
import { useOnboardingStep } from "@/hooks/use-onboarding-step";
import { useUserNetworkLogStore } from "@/hooks/use-user-network-log-store";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { clearPosEmployeeSessionAction } from "@/actions/employees";
import { clearActiveStoreSessionAction } from "@/actions/store/clear-active-store-session";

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

  function maskEmail(email?: string | null) {
    if (!email) return "";
    const [name, domain] = email.split("@");
    if (!domain) return email;
    const maskedName =
      name.length > 2 ? name.slice(0, 2) + "*".repeat(name.length - 6) : name;
    const maskedDomain =
      domain.length > 5
        ? domain.slice(0, 2) + "..." + domain.slice(-3)
        : domain;
    return `${maskedName}@${maskedDomain}`;
  }

  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      {/* LEFT SIDE FORM */}
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <Icons.logo className="w-auto h-8.75" />
            <Icons.logotipo className="w-auto h-5" />
          </Link>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-8">
          <div className="w-full max-w-xs">
            <form
              action={(fd) => {
                setHasSubmitted(true);
                if (plan) fd.set("plan", plan);
                fd.set("lang", lang);
                void clearClientPOSData();
                formAction(fd);
              }}
              className={cn("flex flex-col gap-6")}
            >
              {/* HEADER */}
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-semibold">{t("header.title")}</h1>
                <p className="text-muted-foreground text-sm text-balance">
                  {t("header.subtitle")}
                </p>
              </div>

              {/* FORM FIELDS */}
              <div className="grid gap-6">
                {/* Email */}
                <div className="grid gap-3">
                  <Label htmlFor="email">{t("form.email_label")}</Label>
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder={t("form.email_placeholder") || ""}
                    disabled={isPending}
                  />
                </div>

                {/* Password */}
                <div className="grid gap-3">
                  <Label htmlFor="password">{t("form.password_label")}</Label>
                  <Input
                    name="password"
                    id="password"
                    type="password"
                    placeholder={t("form.password_placeholder") || ""}
                    minLength={6}
                    required
                    disabled={isPending}
                  />
                </div>

                {/* BUTTONS */}
                {plan === "trial" ? (
                  <RainbowButton disabled={isPending}>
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
                    className="w-full flex items-center justify-center gap-2"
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
              </div>

              {/* FOOTER */}
              <div className="text-center text-sm">
                {t("footer.have_account")}{" "}
                <Link
                  href="/login"
                  className="underline underline-offset-4 hover:text-primary"
                >
                  {t("footer.login")}
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE CARD */}
      <div className="bg-neutral-200 dark:bg-neutral-900 flex items-center w-full justify-center relative max-lg:hidden">
        <CometCard className="w-fit relative shadow-none">
          <div
            className="my-10 flex w-80 flex-col items-stretch rounded-2xl dark:bg-neutral-950 bg-neutral-100 p-4"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="mx-2 flex-1">
              <div className="relative mt-2 aspect-3/4 w-full flex items-center justify-center">
                <IconUserFilled className="fill-neutral-500 dark:fill-neutral-700 w-40 h-40" />
              </div>
            </div>

            <div className="mt-2 flex shrink-0 items-center justify-between p-4 font-mono text-primary">
              <div className="text-xs">
                {user ? maskEmail(user.email) : t("sidebar.your_name")}
              </div>
              <div className="text-xs text-primary opacity-50">
                {user ? t("sidebar.you") : t("sidebar.visitor")}
              </div>
            </div>
          </div>

          {/* Rainbow animation only for trial */}
          {plan === "trial" && (
            <>
              <BorderBeam
                duration={6}
                size={400}
                className="from-transparent via-red-500/50 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={1}
                size={400}
                borderWidth={2}
                className="from-transparent via-orange-500/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={2}
                size={400}
                borderWidth={2}
                className="from-transparent via-yellow-400/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={3}
                size={400}
                borderWidth={2}
                className="from-transparent via-green-500/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={4}
                size={400}
                borderWidth={2}
                className="from-transparent via-cyan-400/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={5}
                size={400}
                borderWidth={2}
                className="from-transparent via-blue-500/20 to-transparent"
              />
              <BorderBeam
                duration={6}
                delay={6}
                size={400}
                borderWidth={2}
                className="from-transparent via-violet-500/20 to-transparent"
              />
            </>
          )}
        </CometCard>
      </div>
    </div>
  );
}
