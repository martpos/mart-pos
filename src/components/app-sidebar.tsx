"use client";

import { createTrialSubscription } from "@/actions";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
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
import { useCheckoutStore } from "@/hooks/use-checkout-store";
import { useRefreshStore } from "@/hooks/use-refresh";
import i18nConfig from "@/i18n-config";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  IconBuildingStore,
  IconCashRegister,
  IconChecklist,
  IconCreditCard,
  IconFileSearch,
  IconLoader2,
  IconSettings,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCurrentLocale } from "next-i18n-router/client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ProgressCashClosedModal } from "./onboarding/cash-closed-modal";
import { FirstProductModal } from "./onboarding/first-product-modal";
import { ProgressFirstSaleModal } from "./onboarding/first-sale-modal";
import { ProgressTasks } from "./onboarding/progress-tasks";
import { SecondProductModal } from "./onboarding/second-product-modal";
import { ProgressSecondSaleModal } from "./onboarding/second-sale-modal";
import { WelcomeModal } from "./onboarding/welcome-modal";
import { RainbowButton } from "./ui/rainbow-button";
import { Separator } from "./ui/separator";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const supabase = createClient();
  const lang = useCurrentLocale(i18nConfig);
  const { state } = useSidebar();
  const router = useRouter();
  const { t } = useTranslation("sidebar");
  const storeId = useCheckoutStore((s) => s.storeId);
  const registerId = useCheckoutStore((s) => s.cashRegisterId);
  const [progress, setProgress] = React.useState<{
    productsCompleted: number;
    productsTotal: number;
    salesCompleted: number;
    salesTotal: number;
    closedCashRegisterCompleted: number;
    closedCashRegisterTotal: number;
    lastSaleDate: string;
    lastProductDate: string;
    lastCashClosedDate: string;
  }>({
    productsCompleted: 0,
    productsTotal: 5,
    salesCompleted: 0,
    salesTotal: 3,
    closedCashRegisterCompleted: 0,
    closedCashRegisterTotal: 1,
    lastSaleDate: "",
    lastProductDate: "",
    lastCashClosedDate: "",
  });

  const [plan, setPlan] = React.useState<string | null>(null);
  const [trialUsed, setTrialUsed] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [activating, setActivating] = React.useState<boolean>(false);
  const refreshKey = useRefreshStore((state) => state.refreshKey);

  const fetchProgress = React.useCallback(async () => {
    try {
      const { data, error } = await supabase.rpc("get_user_progress");

      if (error) throw error;
      if (!data) return;

      setProgress({
        productsCompleted: data.products?.completed || 0,
        productsTotal: 5,
        salesCompleted: data.sales?.completed || 0,
        salesTotal: 3,
        closedCashRegisterCompleted: data.cash_register?.completed || 0,
        closedCashRegisterTotal: 1,
        lastSaleDate: data.sales?.last_completed_at,
        lastProductDate: data.products?.last_created_at,
        lastCashClosedDate: data.cash_register?.last_closed_at,
      });
    } catch (err: any) {
      console.error("Error fetching progress:", err.message || err);
    }
  }, [supabase]);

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
    console.log("first");
  }, []);

  React.useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  React.useEffect(() => {
    fetchProgress();
  }, [fetchProgress, refreshKey]);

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

  const checkoutUrl = React.useMemo(() => {
    if (storeId && registerId) {
      return `/${lang}/checkout/${storeId}/${registerId}`;
    }

    if (storeId) {
      return `/${lang}/checkout/${storeId}`;
    }

    return `/${lang}/checkout`;
  }, [storeId, registerId, lang]);

  const storeUrl = React.useMemo(() => {
    if (storeId) {
      return `/${lang}/stores/${storeId}`;
    }

    return `/${lang}/stores`;
  }, [storeId, lang]);

  const data = {
    user: {
      name: t("user.label"),
      email: t("user.email_placeholder"),
    },
    navMain: [
      {
        title: t("nav.checkout"),
        url: checkoutUrl,
        icon: IconCashRegister,
      },
      {
        title: t("nav.stores"),
        url: storeUrl,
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

  const allTasksCompleted =
    progress.productsCompleted >= progress.productsTotal &&
    progress.salesCompleted >= progress.salesTotal &&
    progress.closedCashRegisterCompleted >= progress.closedCashRegisterTotal;

  return (
    <Sidebar variant="sidebar" collapsible="icon" {...props}>
      <SidebarHeader
        className={cn({
          "border-b p-[7.5px]": state === "expanded",
        })}
      >
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="data-[slot=sidebar-menu-button]:!p-1 hover:bg-transparent">
              <Image
                src={"/logo-light.svg"}
                alt="Logo"
                width={29}
                height={29}
                className="invert dark:invert-0"
              />
              <Image
                src={"/mart-pos-logotipo-light.svg"}
                alt="Logo"
                width={99}
                height={99}
                className="invert dark:invert-0"
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>

      <SidebarFooter>
        <React.Suspense fallback={null}>
          {!loading && (
            <>
              {progress.productsCompleted === 0 &&
                progress.salesCompleted === 0 &&
                progress.closedCashRegisterCompleted === 0 && (
                  <WelcomeModal
                    productsCompleted={progress.productsCompleted}
                    salesCompleted={progress.salesCompleted}
                    closedCashCompleted={progress.closedCashRegisterCompleted}
                    loading={loading}
                  />
                )}

              {progress.productsCompleted === 1 && (
                <FirstProductModal
                  lastProductDate={progress.lastProductDate}
                  productsCompleted={progress.productsCompleted}
                />
              )}

              {progress.productsCompleted === 2 && (
                <SecondProductModal
                  lastProductDate={progress.lastProductDate}
                  productsCompleted={progress.productsCompleted}
                />
              )}

              {progress.salesCompleted === 1 && (
                <ProgressFirstSaleModal
                  lastSaleDate={progress.lastSaleDate}
                  storeId={storeId!}
                />
              )}

              {progress.salesCompleted === 2 && (
                <ProgressSecondSaleModal
                  salesCompleted={progress.salesCompleted}
                  lastSaleDate={progress.lastSaleDate}
                />
              )}

              {progress.closedCashRegisterCompleted === 1 && (
                <ProgressCashClosedModal
                  closedCashCompleted={progress.closedCashRegisterCompleted}
                  lastCashClosedDate={progress.lastCashClosedDate}
                />
              )}
              {!allTasksCompleted && state !== "expanded" && (
                <div className="relative w-full flex flex-col space-y-5 justify-center items-center">
                  <HoverCard open={undefined} onOpenChange={() => {}}>
                    <HoverCardTrigger asChild>
                      <div className="h-8 w-8 flex items-center cursor-pointer justify-center">
                        <IconChecklist className="w-5 h-5" />
                      </div>
                    </HoverCardTrigger>

                    <HoverCardContent
                      side="right"
                      align="end"
                      className="w-fit border-0 bg-transparent h-fit m-0 rounded-lg p-0"
                    >
                      <ProgressTasks
                        productsCompleted={progress.productsCompleted}
                        productsTotal={progress.productsTotal}
                        salesCompleted={progress.salesCompleted}
                        salesTotal={progress.salesTotal}
                        closedCashRegisterCompleted={
                          progress.closedCashRegisterCompleted
                        }
                        closedCashRegisterTotal={
                          progress.closedCashRegisterTotal
                        }
                      />
                    </HoverCardContent>
                  </HoverCard>

                  <Separator />
                </div>
              )}

              {!allTasksCompleted && state === "expanded" && (
                <div className="ml-2">
                  <ProgressTasks
                    productsCompleted={progress.productsCompleted}
                    productsTotal={progress.productsTotal}
                    salesCompleted={progress.salesCompleted}
                    salesTotal={progress.salesTotal}
                    closedCashRegisterCompleted={
                      progress.closedCashRegisterCompleted
                    }
                    closedCashRegisterTotal={progress.closedCashRegisterTotal}
                  />
                </div>
              )}

              {allTasksCompleted && (
                <div className="px-2">
                  <AnimatePresence mode="wait">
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
                        className={cn("block", {
                          hidden: state !== "expanded",
                        })}
                      >
                        <Card className="bg-background">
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
                        className={cn("block", {
                          hidden: state !== "expanded",
                        })}
                      >
                        <Card className="bg-background">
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
                  </AnimatePresence>
                </div>
              )}
            </>
          )}
          <NavUser user={data.user} />
        </React.Suspense>
      </SidebarFooter>
    </Sidebar>
  );
}
