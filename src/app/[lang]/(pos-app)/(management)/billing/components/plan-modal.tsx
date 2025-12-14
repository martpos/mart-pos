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
import { getPlans } from "@/lib/getPlans";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  IconCalendar,
  IconCircleCheck,
  IconCrown,
  IconLoader,
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { createCheckoutSession } from "../actions";

const formatPrice = (value: number, currency: string) => {
  const formatted = new Intl.NumberFormat(
    currency === "COP" ? "es-CO" : "en-US",
    {
      style: "currency",
      currency,
      minimumFractionDigits: currency === "COP" ? 0 : 2,
    }
  ).format(value);

  return currency === "COP" ? `${formatted} COP` : formatted;
};

interface PlanModalProps {
  country: string | null;
}

export default function PlanModal({ country }: PlanModalProps) {
  const { t } = useTranslation("plan-modal");
  const supabase = createClient();
  const [subscription, setSubscription] = useState<any>(null);
  const [plan, setPlan] = useQueryState("plan");
  const [isOpenAlert, setIsOpenAlert] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isStartingTrial, setIsStartingTrial] = useState(false);
  const router = useRouter();
  const isColombia = country === "CO";

  const allPlans = getPlans();

  const visiblePlans = allPlans.filter((p) =>
    isColombia ? p.name.endsWith("_co") : !p.name.endsWith("_co")
  );

  const premiumPlans = isColombia
    ? [
        "entrepreneur_co",
        "pro_co",
        "premium_co",
        "trial",
        "entrepreneur_co-yearly",
        "pro_co-yearly",
        "premium_co-yearly",
      ]
    : [
        "entrepreneur",
        "pro",
        "enterprise",
        "trial",
        "entrepreneur-yearly",
        "pro-yearly",
        "enterprise-yearly",
      ];

  const planSelect = premiumPlans.find(
    (p) => p === (plan === "trial" ? "pro" : plan)
  );

  const planData = visiblePlans.find(
    (p) => p.name.toLowerCase() === planSelect?.replace("-yearly", "")
  );

  const isTrialPlan = plan === "trial";
  const isYearly = planSelect?.includes("yearly");

  const priceId = isYearly
    ? planData?.stripe_yearly_price_id
    : planData?.stripe_price_id;

  useEffect(() => {
    async function getSubscription() {
      const { data, error } = await supabase.rpc("get_subscription", {
        use_test_mode: process.env.SUPABASE_TEST_MODE || false,
      });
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
      toast.error(err.message || t("errors.checkout"));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartTrial = async () => {
    try {
      setIsStartingTrial(true);
      await createTrialSubscription();
      toast.success(t("messages.trial_started"));
      setIsOpenAlert(false);
      setPlan("");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || t("errors.trial"));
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
    { label: t("features.stores"), value: planData.max_stores },
    { label: t("features.cash_registers"), value: planData.max_cash_registers },
    { label: t("features.employees"), value: planData.max_employees },
    { label: t("features.categories"), value: planData.max_categories },
    { label: t("features.products"), value: planData.max_products },
    { label: t("features.sales"), value: planData.max_sales_per_month },
    { label: t("features.support"), value: planData.support_level },
  ];

  const badgeVariant = isCurrent
    ? "secondary"
    : isTrialing
      ? "outline"
      : "default";

  const badgeText = isCurrent
    ? t("badges.current")
    : isTrialing
      ? t("badges.trial")
      : t("badges.new");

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
    <AlertDialog open={isOpenAlert} onOpenChange={setIsOpenAlert}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="capitalize text-lg font-semibold flex flex-wrap items-center gap-2">
            {isTrialPlan ? (
              <>
                {t("trial.title")} {planData.name.replaceAll("_co", "")}
              </>
            ) : (
              planData.name.replaceAll("_co", "")
            )}
            {isYearly && <Badge variant="outline">{t("badges.yearly")}</Badge>}
            <Badge variant={badgeVariant}>{badgeText}</Badge>
          </AlertDialogTitle>

          <AlertDialogDescription className="text-muted-foreground text-sm">
            {isTrialPlan
              ? t("trial.description")
              : planData.description || t("messages.default_description")}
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
                    <IconCircleCheck className="h-4 w-4 text-green-500" />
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
              <IconCalendar className="w-4 h-4" />
              {isTrialing ? t("labels.trial_end") : t("labels.renews_on")}:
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
                {t("labels.annual_price")}:{" "}
                <span className="font-semibold text-foreground">
                  {formatPrice(
                    planData.yearly_price,
                    planData.name.endsWith("_co") ? "COP" : "USD"
                  )}
                </span>
              </p>
            ) : (
              <p>
                {t("labels.monthly_price")}:{" "}
                <span className="font-semibold text-foreground">
                  {formatPrice(
                    planData.monthly_price,
                    planData.name.endsWith("_co") ? "COP" : "USD"
                  )}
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
            {t("buttons.cancel")}
          </AlertDialogCancel>

          {isTrialPlan && !isTrialing ? (
            <RainbowButton
              onClick={handleStartTrial}
              disabled={isStartingTrial}
              className="rounded-md w-fit flex justify-center items-center gap-2"
            >
              {isStartingTrial ? (
                <>
                  <IconLoader className="w-4 h-4 mr-2 animate-spin" />
                  {t("buttons.activating")}
                </>
              ) : (
                t("buttons.start_trial")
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
                  <IconLoader className="w-4 h-4 mr-2 animate-spin" />
                  {t("buttons.processing")}
                </>
              ) : isCurrent ? (
                <>
                  <IconCrown className="w-4 h-4 mr-1" />
                  {t("buttons.active_plan")}
                </>
              ) : (
                t("buttons.subscribe")
              )}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
