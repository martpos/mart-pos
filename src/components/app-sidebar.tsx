"use client";

import {
  IconBuildingStore,
  IconCashRegister,
  IconCreditCard,
  IconFileSearch,
  IconSettings,
  IconLoader2,
} from "@tabler/icons-react";
import * as React from "react";
import Image from "next/image";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createTrialSubscription } from "@/actions";
import { RainbowButton } from "./ui/rainbow-button";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const supabase = createClient();
  const lang = useCurrentLocale(i18nConfig);
  const { state } = useSidebar();
  const router = useRouter();
  const { t } = useTranslation("sidebar");

  const [plan, setPlan] = React.useState<string | null>(null);
  const [trialUsed, setTrialUsed] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [activating, setActivating] = React.useState<boolean>(false);

  const fetchSubscription = React.useCallback(async () => {
    setLoading(true);

    const { data } = await supabase.rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    });

    if (data?.length > 0) {
      const sub = data[0];
      setPlan(sub.plan_name || "free");
      setTrialUsed(!!(sub.trial_start || sub.trial_end));
    }

    setLoading(false);
  }, [supabase]);

  React.useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  // --------------------------------------
  // Activar prueba gratuita
  // --------------------------------------
  const handleActivateTrial = async () => {
    try {
      setActivating(true);

      const url = await createTrialSubscription();
      await new Promise((r) => setTimeout(r, 1000));

      await fetchSubscription();

      router.refresh();
      router.push(`/${lang}/billing`);
      toast.success(t("trial.activated_success"));

      if (!url) throw new Error("Stripe session missing");
    } catch (err: any) {
      toast.error(err.message || t("trial.error"));
    } finally {
      setActivating(false);
    }
  };

  // --------------------------------------
  // Navegación
  // --------------------------------------
  const data = {
    user: {
      name: t("user.label"),
      email: t("user.email_placeholder"),
      avatar: "/avatars/shadcn.jpg",
    },
    navMain: [
      { title: t("nav.checkout"), url: `/${lang}/pos`, icon: IconCashRegister },
      {
        title: `${t("nav.checkout")}1`,
        url: `/${lang}/checkout`,
        icon: IconCashRegister,
      },
      {
        title: t("nav.stores"),
        url: `/${lang}/stores`,
        icon: IconBuildingStore,
      },
      {
        title: t("nav.search_invoice"),
        url: `/${lang}/search-invoice`,
        icon: IconFileSearch,
      },
      {
        title: t("nav.billing"),
        url: `/${lang}/billing`,
        icon: IconCreditCard,
      },
      {
        title: t("nav.settings"),
        url: `/${lang}/settings`,
        icon: IconSettings,
      },
    ],
  };

  return (
    <Sidebar variant="sidebar" collapsible="icon" {...props}>
      {/* -------------------------------------- HEADER -------------------------------------- */}
      <SidebarHeader
        className={cn({
          "border-b p-[7.5px]": state === "expanded",
        })}
      >
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1 hover:bg-transparent"
            >
              <Link href={`/${lang}/pos`}>
                <Image
                  src={"/logo-ligth.svg"}
                  alt="Logo"
                  width={29}
                  height={29}
                  className="invert dark:invert-0"
                />
                <Image
                  src={"/mart-pos-logotipo-ligth.svg"}
                  alt="Logo"
                  width={99}
                  height={99}
                  className="invert dark:invert-0"
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* -------------------------------------- CONTENIDO -------------------------------------- */}
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>

      {/* -------------------------------------- FOOTER -------------------------------------- */}
      <SidebarFooter>
        <div className="px-2">
          <AnimatePresence mode="wait">
            {!loading && (
              <>
                {/* ---------------- PRUEBA GRATIS ---------------- */}
                {plan === "free" && !trialUsed && (
                  <motion.div
                    key="trial"
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: {
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                      },
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.97,
                      y: -10,
                      transition: { duration: 0.25, ease: "easeInOut" },
                    }}
                    className={cn("block", { hidden: state !== "expanded" })}
                  >
                    <Card className="dark:bg-popover">
                      <CardHeader>
                        <CardTitle>
                          {activating
                            ? t("trial.activating")
                            : t("trial.title")}
                        </CardTitle>
                        <CardDescription>
                          {t("trial.description")}
                        </CardDescription>
                      </CardHeader>

                      <CardContent>
                        <RainbowButton
                          className="rounded-md w-full flex justify-center items-center gap-2"
                          onClick={handleActivateTrial}
                          disabled={activating}
                        >
                          {activating && (
                            <IconLoader2 className="w-4 h-4 animate-spin" />
                          )}
                          {activating
                            ? t("trial.activating_button")
                            : t("trial.button")}
                        </RainbowButton>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {/* ---------------- UPGRADE ---------------- */}
                {plan === "free" && trialUsed && (
                  <motion.div
                    key="upgrade"
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: {
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                      },
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.97,
                      y: -10,
                      transition: { duration: 0.25, ease: "easeInOut" },
                    }}
                    className={cn("block", { hidden: state !== "expanded" })}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle>{t("upgrade.title")}</CardTitle>
                        <CardDescription>
                          {t("upgrade.description")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button className="w-full" asChild>
                          <Link href={`/${lang}/billing?plan=pro`}>
                            {t("upgrade.button")}
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </>
            )}
          </AnimatePresence>
        </div>

        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
