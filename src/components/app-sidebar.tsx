"use client";

import {
  IconBuildingStore,
  IconCashRegister,
  IconCreditCard,
  IconFileSearch,
  IconSettings,
  IconCrown,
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createTrialSubscription } from "@/actions";
import { useRouter } from "next/navigation";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const supabase = createClient();
  const lang = useCurrentLocale(i18nConfig);
  const { state } = useSidebar();
  const router = useRouter();

  const [plan, setPlan] = React.useState<string | null>(null);
  const [trialUsed, setTrialUsed] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(true);

  React.useEffect(() => {
    const fetchSubscription = async () => {
      setLoading(true);
      const { data, error } = await supabase.rpc("get_subscription");

      if (error) {
      } else if (data && data.length > 0) {
        const sub = data[0];
        setPlan(sub.plan_name || "Free");
        if (sub.trial_start || sub.trial_end) setTrialUsed(true);
      }
      setLoading(false);
    };
    fetchSubscription();
  }, [supabase]);

  const [, startTransition] = React.useTransition();

  const handleActivateTrial = () => {
    startTransition(async () => {
      try {
        const url = await createTrialSubscription();
        router.push("/billing");
        if (!url) throw new Error("No se pudo generar la sesión de Stripe.");
      } catch (err: any) {
        toast.error(err.message || "Error al activar la prueba gratuita");
      }
    });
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
              className="data-[slot=sidebar-menu-button]:!p-1"
            >
              <a href="#">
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
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>

      <SidebarFooter>
        {plan === "Free" && !trialUsed && (
          <Card className="text-center border-2 border-dashed border-primary/40 shadow-sm bg-gradient-to-b from-background to-muted/30">
            <CardHeader className="space-y-1">
              <CardTitle className="text-base font-semibold flex items-center justify-center gap-1.5">
                <IconCrown className="h-5 w-5 text-yellow-500" />
                {loading ? "Cargando..." : "✨ Prueba el plan Pro"}
              </CardTitle>

              <CardDescription className="text-sm text-muted-foreground">
                Desbloquea funciones avanzadas sin pagar nada durante 7 días.
              </CardDescription>
            </CardHeader>

            <CardContent className="pb-4">
              <Button
                onClick={handleActivateTrial}
                disabled={loading}
                size="sm"
                className="gap-2 font-medium bg-gradient-to-r from-yellow-400 to-amber-500 text-black hover:opacity-90 transition-all"
              >
                <IconCrown className="h-4 w-4" />
                Activar prueba gratuita (7 días)
              </Button>
            </CardContent>

            <CardFooter className="flex justify-center text-[11px] text-muted-foreground italic">
              * No se requiere tarjeta de crédito
            </CardFooter>
          </Card>
        )}

        {plan === "Free" && trialUsed && (
          <Card className="text-center border border-border shadow-sm bg-gradient-to-b from-background to-muted/20">
            <CardHeader className="space-y-1">
              <CardTitle className="text-base font-semibold flex items-center justify-center gap-1.5">
                <IconCrown className="h-5 w-5 text-yellow-500" />
                Mejora tu plan
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                Obtén acceso ilimitado con el{" "}
                <span className="font-medium text-foreground">Plan Pro</span>.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Button
                size="sm"
                asChild
                className="gap-2 font-medium bg-gradient-to-r from-yellow-400 to-amber-500 text-black hover:opacity-90 transition-all"
              >
                <a href={`/${lang}/billing`}>
                  <IconCreditCard className="h-4 w-4" />
                  Upgrade to Pro
                </a>
              </Button>
            </CardContent>

            <CardFooter className="flex justify-center text-[11px] text-muted-foreground">
              Desde solo{" "}
              <span className="ml-1 font-semibold text-foreground">
                $19.99/mes
              </span>
            </CardFooter>
          </Card>
        )}

        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
