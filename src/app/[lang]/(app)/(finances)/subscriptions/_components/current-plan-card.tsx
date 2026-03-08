"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useBillingSubscriptionQuery } from "@/hooks/use-billing-data";
import { useUserBusinessStatus } from "@/hooks/pos/use-user-business-status";
import {
  IconCalendarClock,
  IconCheck,
  IconClockHour4,
  IconCreditCard,
  IconX,
} from "@tabler/icons-react";
import { format, formatDistanceToNowStrict } from "date-fns";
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

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function formatDate(date: Date | null, locale: Locale) {
  if (!date) return "N/A";
  return format(date, "dd MMM yyyy", { locale });
}

export function CurrentPlanCard() {
  const { i18n } = useTranslation();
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

  if (isLoading) {
    return (
      <>
        <div className="h-36 rounded-xl border bg-card/40 animate-pulse" />
        <div className="py-4">
          <Separator />
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <Card className="border-rose-300/50 bg-rose-50/60">
          <CardContent className="py-5 text-sm text-rose-700">
            {error?.message || "No se pudo cargar la suscripción."}
          </CardContent>
        </Card>
        <div className="py-4">
          <Separator />
        </div>
      </>
    );
  }

  const planName = (data.tier.name || data.tier.code || "-").replaceAll("_", " ");
  const status = data.subscription.status || "-";

  const trialStart = data.subscription.trial_start
    ? new Date(data.subscription.trial_start)
    : null;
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
    status === "trialing" ||
    (!!trialStart && !!trialEnd && trialEnd.getTime() > Date.now());

  const trialProgress =
    isTrial && trialStart && trialEnd
      ? clamp(
          ((Date.now() - trialStart.getTime()) /
            (trialEnd.getTime() - trialStart.getTime())) *
            100,
          0,
          100,
        )
      : 0;

  const trialRemaining =
    isTrial && trialEnd
      ? formatDistanceToNowStrict(trialEnd, { addSuffix: true, locale })
      : null;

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
                  {data.tier.billing_interval || "N/A"}
                </Badge>
                {isTrial && (
                  <Badge className="border border-amber-500/30 bg-amber-500/10 text-amber-700">
                    Trial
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
              <p className="text-sm font-medium">Ciclo de facturación</p>
              <div className="mt-3 space-y-2 text-sm">
                {isTrial && trialEnd && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Fin del trial</span>
                    <span className="font-medium">{formatDate(trialEnd, locale)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Renovación automática</span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {isCancelScheduled ? (
                      <>
                        <IconX className="h-4 w-4 text-rose-500" />
                        Desactivada
                      </>
                    ) : (
                      <>
                        <IconCheck className="h-4 w-4 text-emerald-500" />
                        Activa
                      </>
                    )}
                  </span>
                </div>

                {isCancelScheduled ? (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Cancelación</span>
                    <span className="font-medium">
                      {data.subscription.cancel_at_period_end && periodEnd
                        ? formatDate(periodEnd, locale)
                        : formatDate(cancelAt, locale)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Próxima renovación</span>
                    <span className="font-medium">{formatDate(periodEnd, locale)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Fin estimado</span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <IconClockHour4 className="h-4 w-4 text-muted-foreground" />
                    {formatDate(nextRelevantDate, locale)}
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
