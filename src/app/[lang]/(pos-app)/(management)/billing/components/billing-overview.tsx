"use server";

import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  TrendingUp,
  Calendar,
  CreditCard,
  Timer,
  Clock,
} from "lucide-react";
import { cancelSubscription, getActivePlan, getPlanUsage } from "../actions";
import limits from "../plans-test.json";
import Link from "next/link";

function getPlanLimits(planName: string) {
  return limits.find((p) => p.name.toLowerCase() === planName.toLowerCase());
}

function UsageBar({ used, limit }: { used: number; limit: number | null }) {
  if (limit === null)
    return (
      <div className="flex items-center gap-2">
        <div className="text-muted-foreground text-xs font-mono">Unlimited</div>
      </div>
    );

  const percentage = Math.min((used / limit) * 100, 100);
  const getColorClasses = () => {
    if (percentage >= 90) return "bg-destructive";
    if (percentage >= 70) return "bg-warning";
    return "bg-foreground";
  };

  return (
    <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
      <div
        className={`${getColorClasses()} h-full rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export default async function BillingOverview() {
  const { data: plan, error } = await getActivePlan();
  const { data: usage, error: usageError } = await getPlanUsage();
  console.log(plan);

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 text-destructive-foreground p-4 rounded-md flex items-start gap-3">
        <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-semibold text-sm">Error</p>
          <p className="text-sm opacity-90">{error}</p>
        </div>
      </div>
    );
  }

  const planLimits = getPlanLimits(plan.plan_name);

  if (usageError) {
    return (
      <div className="bg-warning/10 border border-warning/20 text-foreground p-4 rounded-md flex items-start gap-3">
        <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-warning" />
        <div>
          <p className="font-semibold text-sm">Unable to load usage data</p>
          <p className="text-sm text-muted-foreground">{usageError}</p>
        </div>
      </div>
    );
  }

  if (!usage) {
    return (
      <p className="text-muted-foreground text-sm">
        No usage information available.
      </p>
    );
  }

  const now = new Date();
  const trialEnd = plan.trial_end ? new Date(plan.trial_end) : null;
  const cancelAt = plan.canceled_at ? new Date(plan.canceled_at) : null;
  const periodEnd = plan.current_period_end
    ? new Date(plan.current_period_end)
    : null;

  const isTrial = trialEnd && trialEnd > now;
  const isScheduledCancel = cancelAt && cancelAt > now;
  const isCanceled = cancelAt && cancelAt <= now;
  const isActive =
    plan.status === "active" && !isTrial && !isScheduledCancel && !isCanceled;
  const isFree = plan.plan_name?.toLowerCase() === "free";

  const trialEndsIn =
    isTrial && trialEnd
      ? formatDistanceToNow(trialEnd, { locale: es, addSuffix: true })
      : null;
  const badgeVariant = isActive
    ? "default"
    : isTrial
      ? "outline"
      : isScheduledCancel
        ? "secondary"
        : isCanceled
          ? "destructive"
          : "secondary";

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="bg-card border border-border rounded-md p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight">
                {plan.plan_name}
              </h2>
              <Badge
                variant={badgeVariant}
                className="font-mono text-xs capitalize"
              >
                {isTrial
                  ? "Trial activo"
                  : isScheduledCancel
                    ? "Cancelación programada"
                    : isCanceled
                      ? "Cancelado"
                      : "Activo"}
              </Badge>
            </div>

            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              {plan.monthly_price && plan.monthly_price > 0 && (
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  <span className="font-mono font-semibold text-foreground">
                    ${plan.monthly_price}
                  </span>
                  <span>/ mes</span>
                </div>
              )}

              {periodEnd && !isScheduledCancel && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {isTrial ? "Finaliza el" : "Renueva el"}{" "}
                    <span className="font-medium text-foreground">
                      {format(periodEnd, "d MMM yyyy", { locale: es })}
                    </span>
                  </span>
                </div>
              )}

              {isScheduledCancel && cancelAt && (
                <div className="flex items-start gap-2 text-orange-600">
                  <Clock className="w-4 h-4 mt-0.5" />
                  <div>
                    <span>
                      Tu plan actual estará activo hasta el{" "}
                      <span className="font-semibold">
                        {format(cancelAt, "d MMM yyyy 'a las' h:mm a", {
                          locale: es,
                        })}
                      </span>
                      .
                    </span>
                    <p className="text-xs text-muted-foreground">
                      Después de esta fecha, no se renovará automáticamente.
                    </p>
                  </div>
                </div>
              )}

              {isTrial && trialEndsIn && (
                <div className="flex items-center gap-2 text-yellow-600">
                  <Timer className="w-4 h-4" />
                  <span className="text-sm">Termina {trialEndsIn}</span>
                </div>
              )}
            </div>

            <p className="text-sm text-muted-foreground">
              {plan.support_level || "Soporte básico incluido"}
            </p>
          </div>

          <div className="flex gap-2">
            {!isFree &&
              (isTrial || isActive) &&
              !isScheduledCancel &&
              !isCanceled && (
                <form action={cancelSubscription}>
                  <Button
                    variant="ghost"
                    size="sm"
                    type="submit"
                    className={
                      isTrial
                        ? "text-yellow-600 hover:text-yellow-800"
                        : "text-muted-foreground hover:text-destructive"
                    }
                  >
                    {isTrial ? "Finalizar prueba" : "Cancelar suscripción"}
                  </Button>
                </form>
              )}

            {isScheduledCancel && (
              <Badge
                variant="outline"
                className="text-xs text-orange-600 border-orange-500 bg-orange-50"
              >
                Cancelación programada
              </Badge>
            )}

            {isCanceled && (
              <Button
                asChild
                variant="default"
                size="sm"
                className="bg-green-600 text-white hover:bg-green-700"
              >
                <Link href="/billing">Reactivar plan</Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-md p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold tracking-tight">Uso del plan</h3>
        </div>

        <p className="text-sm text-muted-foreground mb-6">
          Monitorea el uso de tus recursos y límites del plan actual.
        </p>

        <div className="grid gap-6">
          {[
            {
              label: "Tiendas",
              used: usage.stores,
              limit: planLimits?.max_stores,
            },
            {
              label: "Cajas registradoras",
              used: usage.cashRegisters,
              limit: planLimits?.max_cash_registers,
            },
            {
              label: "Empleados",
              used: usage.employees,
              limit: planLimits?.max_employees,
            },
            {
              label: "Categorías",
              used: usage.categories,
              limit: planLimits?.max_categories,
            },
            {
              label: "Productos",
              used: usage.products,
              limit: planLimits?.max_products,
            },
            {
              label: "Movimientos de stock",
              used: usage.stockMovements,
              limit: planLimits?.max_stock_movements,
            },
            {
              label: "Ventas mensuales",
              used: usage.monthlySales,
              limit: planLimits?.max_sales_per_month,
            },
          ].map(({ label, used, limit }) => {
            const percentage = limit ? Math.min((used / limit) * 100, 100) : 0;
            const isNearLimit = percentage >= 70;
            return (
              <div key={label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {used.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">/</span>
                    <span className="text-xs font-medium">
                      {limit === null ? "∞" : limit?.toLocaleString()}
                    </span>
                    {isNearLimit && limit && (
                      <Badge variant="outline" className="text-xs ml-1">
                        {percentage.toFixed(0)}%
                      </Badge>
                    )}
                  </div>
                </div>
                <UsageBar used={used} limit={limit!} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
