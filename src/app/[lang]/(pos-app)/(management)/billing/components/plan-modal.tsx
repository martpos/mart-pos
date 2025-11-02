"use client";

import { createTrialSubscription } from "@/actions";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar, CheckCircle2, Crown, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createCheckoutSession } from "../actions";
import { getPlans } from "@/lib/getPlans";

export default function PlanModal() {
  const supabase = createClient();
  const [subscription, setSubscription] = useState<any>(null);
  const [plan, setPlan] = useQueryState("plan");
  const [isOpenAlert, setIsOpenAlert] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isStartingTrial, setIsStartingTrial] = useState(false);
  const router = useRouter();

  const premiumPlans = [
    "entrepreneur",
    "enterprise",
    "pro",
    "trial",
    "entrepreneur-yearly",
    "enterprise-yearly",
    "pro-yearly",
  ];

  const planSelect = premiumPlans.find(
    (p) => p === (plan === "trial" ? "pro" : plan)
  );
  const isTrialPlan = plan === "trial";
  const isYearly = planSelect?.includes("yearly");

  const planData = getPlans().find(
    (p) => p.name.toLowerCase() === planSelect?.replace("-yearly", "")
  );

  const priceId = isYearly
    ? planData?.stripe_yearly_price_id
    : planData?.stripe_price_id;

  useEffect(() => {
    async function getSubscription() {
      const { data, error } = await supabase.rpc("get_subscription", {
        use_test_mode: process.env.SUPABASE_TEST_MODE || false,
      });
      console.log(data);
      if (!error && data?.[0]) setSubscription(data[0]);
      setLoading(false);
    }
    getSubscription();
  }, [supabase]);

  useEffect(() => {
    if (planData) setIsOpenAlert(true);
  }, [planData]);

  if (!planData) return null;

  const handleContinue = async () => {
    if (!priceId || isProcessing) return;
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append("priceId", priceId);

      const currentPlan = getPlans().find(
        (p) =>
          p.stripe_price_id === subscription?.stripe_price_id ||
          p.stripe_yearly_price_id === subscription?.stripe_price_id
      );

      const currentAmount = isYearly
        ? currentPlan?.yearly_price
        : currentPlan?.monthly_price;
      const newAmount = isYearly
        ? planData?.yearly_price
        : planData?.monthly_price;

      const isDowngrade = newAmount < currentAmount!;
      formData.append("isDowngrade", String(isDowngrade));

      await createCheckoutSession(formData);
    } catch (err: any) {
      toast.error(err.message || "Error al iniciar la prueba gratuita");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartTrial = async () => {
    try {
      setIsStartingTrial(true);
      await createTrialSubscription();
      toast.success("Tu prueba gratuita ha comenzado 🎉");
      setIsOpenAlert(false);
      setPlan("");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Error al iniciar la prueba gratuita");
    } finally {
      setIsStartingTrial(false);
    }
  };

  const isCurrent =
    subscription?.stripe_price_id === priceId ||
    subscription?.price_id === priceId;

  const isTrialing = subscription?.status === "trialing";
  const periodEnd = subscription?.current_period_end
    ? new Date(subscription.current_period_end)
    : null;

  const features = [
    { label: "Tiendas disponibles", value: planData.max_stores },
    { label: "Cajas registradoras", value: planData.max_cash_registers },
    { label: "Empleados", value: planData.max_employees },
    { label: "Categorías de productos", value: planData.max_categories },
    { label: "Productos totales", value: planData.max_products },
    { label: "Ventas mensuales", value: planData.max_sales_per_month },
    { label: "Nivel de soporte", value: planData.support_level },
  ];

  const badgeVariant = isCurrent
    ? "secondary"
    : isTrialing
      ? "outline"
      : "default";

  const badgeText = isCurrent
    ? "Plan actual"
    : isTrialing
      ? "Trial activo"
      : "Nuevo plan";

  if (loading) return null;

  if (
    subscription &&
    plan === "trial" &&
    subscription.trial_end !== null &&
    subscription.trial_start !== null
  ) {
    return null;
  }

  return (
    planData && (
      <AlertDialog open={isOpenAlert} onOpenChange={setIsOpenAlert}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="capitalize text-lg font-semibold flex flex-wrap items-center gap-2">
              {isTrialPlan ? (
                <>Prueba gratuita: {planData.name}</>
              ) : (
                planData.name
              )}
              {isYearly && <Badge variant="outline">Anual</Badge>}
              <Badge variant={badgeVariant}>{badgeText}</Badge>
            </AlertDialogTitle>

            <AlertDialogDescription className="text-muted-foreground text-sm">
              {isTrialPlan
                ? "Obtén acceso gratuito al plan Pro durante 14 días. No se requiere tarjeta de crédito."
                : planData.description ||
                  "Disfruta de todas las funciones del plan seleccionado."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="mt-4 space-y-2 text-sm">
            {features.map(
              (f) =>
                f.value && (
                  <div
                    key={f.label}
                    className="flex items-center justify-between rounded-md bg-muted/40 p-2"
                  >
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="font-medium">{f.label}</span>
                    </div>
                    <span className="text-foreground/90 font-mono text-xs">
                      {f.value}
                    </span>
                  </div>
                )
            )}
          </div>

          {subscription.plan_name !== "free" && periodEnd && (
            <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {isTrialing ? "Tu trial finaliza el" : "Renueva el"}:
              </div>
              <span className="font-medium text-foreground">
                {format(periodEnd, "d MMM yyyy", { locale: es })}
              </span>
            </div>
          )}

          {!isTrialPlan && (
            <div className="mt-4 text-right text-sm">
              {isYearly ? (
                <p>
                  Precio anual:{" "}
                  <span className="font-semibold text-foreground">
                    ${planData.yearly_price}
                  </span>
                </p>
              ) : (
                <p>
                  Precio mensual:{" "}
                  <span className="font-semibold text-foreground">
                    ${planData.monthly_price}
                  </span>
                </p>
              )}
            </div>
          )}

          <AlertDialogFooter className="mt-5">
            <AlertDialogCancel
              onClick={() => {
                setPlan("");
              }}
              disabled={isProcessing || isStartingTrial}
            >
              Cancelar
            </AlertDialogCancel>

            {isTrialPlan && !isTrialing ? (
              <RainbowButton
                onClick={handleStartTrial}
                disabled={isStartingTrial}
                className="rounded-md w-fit flex justify-center items-center gap-2"
              >
                {isStartingTrial ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Activando...
                  </>
                ) : (
                  <>Iniciar prueba</>
                )}
              </RainbowButton>
            ) : (
              <Button
                disabled={isCurrent || isProcessing}
                onClick={handleContinue}
                className="min-w-[140px] flex justify-center"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : isCurrent ? (
                  <>
                    <Crown className="w-4 h-4 mr-1" />
                    Plan activo
                  </>
                ) : (
                  "Suscribirse"
                )}
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  );
}
