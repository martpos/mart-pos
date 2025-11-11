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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const supabase = createClient();
  const lang = useCurrentLocale(i18nConfig);
  const { state } = useSidebar();

  const [plan, setPlan] = React.useState<string | null>(null);
  const [trialUsed, setTrialUsed] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [activating, setActivating] = React.useState<boolean>(false);
  const router = useRouter();

  // ✅ Centralizamos la función de obtener suscripción
  const fetchSubscription = React.useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    });

    if (!error && data && data.length > 0) {
      const sub = data[0];
      setPlan(sub.plan_name || "free");
      setTrialUsed(!!(sub.trial_start || sub.trial_end));
    }
    setLoading(false);
  }, [supabase]);

  React.useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const handleActivateTrial = async () => {
    try {
      setActivating(true);
      const url = await createTrialSubscription();

      await new Promise((r) => setTimeout(r, 1000));

      await fetchSubscription();

      router.refresh();
      router.push("/billing");
      toast.success("Prueba gratuita activada correctamente");

      if (!url) throw new Error("No se pudo generar la sesión de Stripe.");
    } catch (err: any) {
      toast.error(err.message || "Error al activar la prueba gratuita");
    } finally {
      setActivating(false);
    }
  };

  const data = {
    user: {
      name: "Account",
      email: "m@example.com",
      avatar: "/avatars/shadcn.jpg",
    },
    navMain: [
      { title: "Checkout", url: `/${lang}/pos`, icon: IconCashRegister },
      { title: "Stores", url: `/${lang}/stores`, icon: IconBuildingStore },
      {
        title: "Search invoice",
        url: `/${lang}/search-invoice`,
        icon: IconFileSearch,
      },
      { title: "Billing", url: `/${lang}/billing`, icon: IconCreditCard },
      { title: "Settings", url: `/${lang}/settings`, icon: IconSettings },
    ],
  };

  return (
    <Sidebar variant="sidebar" collapsible="icon" {...props}>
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
              <Link href="/pos">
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

      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>

      <SidebarFooter>
        <div className="px-2">
          <AnimatePresence mode="wait">
            {!loading && (
              <>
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
                    <Card className="dark:bg-popover">
                      <CardHeader>
                        <CardTitle>
                          {activating
                            ? "Activando prueba..."
                            : "Comienza una prueba gratuita"}
                        </CardTitle>
                        <CardDescription>
                          Desbloquea funciones avanzadas por 14 días sin pagar
                          nada.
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
                          {activating ? "Activando..." : "Iniciar prueba"}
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
                    <Card>
                      <CardHeader>
                        <CardTitle>Mejora tu plan</CardTitle>
                        <CardDescription>
                          Ya usaste tu prueba gratuita. Obtén acceso ilimitado
                          con el{" "}
                          <span className="font-semibold text-foreground">
                            Plan Pro
                          </span>
                          .
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button className="w-full" asChild>
                          <Link href={`/${lang}/billing?plan=pro`}>
                            Upgrade to Pro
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
