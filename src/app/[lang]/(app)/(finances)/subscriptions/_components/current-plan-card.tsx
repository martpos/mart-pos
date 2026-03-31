"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useBillingSubscriptionQuery } from "@/hooks/use-billing-data";
import { useUserBusinessStatus } from "@/hooks/pos/use-user-business-status";
import { cn } from "@/lib/utils";
import { IconCheck, IconClockHour4, IconCreditCard, IconX } from "@tabler/icons-react";
import { format } from "date-fns";
import { enUS, es } from "date-fns/locale";
import type { Locale } from "date-fns";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

const statusBadge: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
  trialing: "bg-amber-500/10 text-amber-700 border-amber-500/30",
  past_due: "bg-rose-500/10 text-rose-700 border-rose-500/30",
  unpaid: "bg-rose-500/10 text-rose-700 border-rose-500/30",
  canceled: "bg-slate-500/10 text-slate-700 border-slate-500/30",
};

function formatDate(date: Date | null, locale: Locale, notAvailable: string) {
  if (!date) return notAvailable;
  return format(date, "dd MMM yyyy", { locale });
}

function CurrentPlanCardSkeleton() {
  return (
    <>
      <Card className="overflow-hidden border border-border bg-card shadow-none">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-7 w-36" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-4 w-full max-w-xl" />
            </div>
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="space-y-3">
            <Skeleton className="h-5 w-32" />
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="py-4">
        <Separator />
      </div>
    </>
  );
}

export function CurrentPlanCard() {
  const { i18n, t } = useTranslation("app-subscriptions");
  const locale = i18n.language.startsWith("es") ? es : enUS;

  const employeeId = useUserBusinessStatus((state) => state.employee_id);
  const isLoaded = useUserBusinessStatus((state) => state.isLoaded);
  const hasHydrated = useUserBusinessStatus((state) => state._hasHydrated);
  const fetchStatus = useUserBusinessStatus((state) => state.fetchStatus);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const enabled = hasHydrated && isLoaded && !!employeeId;
  const { data, isLoading, error } = useBillingSubscriptionQuery(
    enabled ? employeeId : null,
  );

  if (!enabled || isLoading) {
    return <CurrentPlanCardSkeleton />;
  }

  if (error || !data) {
    return (
      <>
        <Card className="border-rose-300/50 bg-rose-50/60">
          <CardContent className="py-5 text-sm text-rose-700">
            {error?.message || t("currentPlan.errors.loadFailed")}
          </CardContent>
        </Card>
        <div className="py-4">
          <Separator />
        </div>
      </>
    );
  }

  const notAvailable = t("currentPlan.common.notAvailable");
  const tierCode = (data.tier.code || "").toLowerCase();
  const planName =
    tierCode === "starter"
      ? t("plans.tierNames.starter")
      : tierCode === "business"
        ? t("plans.tierNames.business")
        : tierCode === "enterprise"
          ? t("plans.tierNames.enterprise")
          : (data.tier.name || data.tier.code || "-").replaceAll("_", " ");
  const status = data.subscription.status || "-";
  const billingInterval =
    data.tier.billing_interval === "year"
      ? t("plans.period.year")
      : data.tier.billing_interval === "month"
        ? t("plans.period.month")
        : data.tier.billing_interval || notAvailable;

  const trialEnd = data.subscription.trial_end
    ? new Date(data.subscription.trial_end)
    : null;
  const periodEnd = data.subscription.current_period_end
    ? new Date(data.subscription.current_period_end)
    : null;
  const cancelAt = data.subscription.cancel_at
    ? new Date(data.subscription.cancel_at)
    : null;
  const canceledAt = data.subscription.canceled_at
    ? new Date(data.subscription.canceled_at)
    : null;

  const isTrial =
    status === "trialing" || (!!trialEnd && trialEnd.getTime() > Date.now());

  const isCancelScheduled = Boolean(
    data.subscription.cancel_at_period_end || cancelAt,
  );

  const nextRelevantDate = trialEnd || cancelAt || periodEnd || canceledAt || null;
  const badgeClass = statusBadge[status] || "bg-muted text-foreground border-border";

  return (
    <>
      <Card className="overflow-hidden border border-border bg-card shadow-none">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <IconCreditCard className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-xl font-semibold capitalize tracking-tight">
                  {planName}
                </CardTitle>
                <Badge variant="outline" className="capitalize">
                  {billingInterval}
                </Badge>
                {isTrial && (
                  <Badge className="border border-amber-500/30 bg-amber-500/10 text-amber-700">
                    {t("currentPlan.common.trial")}
                  </Badge>
                )}
              </div>
              {data.tier.description && (
                <p className="mt-2 text-sm text-muted-foreground max-w-xl">
                  {data.tier.description}
                </p>
              )}
            </div>

            <Badge className={cn("capitalize border", badgeClass)}>{status}</Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="grid gap-3">
            <div>
              <p className="text-sm font-medium">
                {t("currentPlan.billingCycle.title")}
              </p>
              <div className="mt-3 space-y-2 text-sm">
                {isTrial && trialEnd && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">
                      {t("currentPlan.billingCycle.trialEnd")}
                    </span>
                    <span className="font-medium">
                      {formatDate(trialEnd, locale, notAvailable)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">
                    {t("currentPlan.billingCycle.autoRenewal")}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {isCancelScheduled ? (
                      <>
                        <IconX className="h-4 w-4 text-rose-500" />
                        {t("currentPlan.billingCycle.disabled")}
                      </>
                    ) : (
                      <>
                        <IconCheck className="h-4 w-4 text-emerald-500" />
                        {t("currentPlan.billingCycle.active")}
                      </>
                    )}
                  </span>
                </div>

                {isCancelScheduled ? (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">
                      {t("currentPlan.billingCycle.cancellation")}
                    </span>
                    <span className="font-medium">
                      {data.subscription.cancel_at_period_end && periodEnd
                        ? formatDate(periodEnd, locale, notAvailable)
                        : formatDate(cancelAt, locale, notAvailable)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">
                      {t("currentPlan.billingCycle.nextRenewal")}
                    </span>
                    <span className="font-medium">
                      {formatDate(periodEnd, locale, notAvailable)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">
                    {t("currentPlan.billingCycle.estimatedEnd")}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <IconClockHour4 className="h-4 w-4 text-muted-foreground" />
                    {formatDate(nextRelevantDate, locale, notAvailable)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="py-4">
        <Separator />
      </div>
    </>
  );
}
