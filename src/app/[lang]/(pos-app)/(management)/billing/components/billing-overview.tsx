"use server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { AlertCircle, CreditCard, TrendingUp } from "lucide-react";
import Link from "next/link";
import { cancelSubscription, getActivePlan, getPlanUsage } from "../actions";
import limits from "../plans-test.json";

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
      ? formatDistanceToNow(trialEnd, { locale: es, addSuffix: false })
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
      <div className="bg-card border border-border rounded-xl p-6 transition-colors">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
          <div className="space-y-5 flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-lg font-medium tracking-tight text-foreground">
                Tu plan: {plan.plan_name}
              </h2>
              <Badge
                variant={badgeVariant}
                className="font-mono text-xs capitalize px-2 py-0.5"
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

            <div className="space-y-4 text-sm text-muted-foreground">
              {plan.monthly_price && plan.monthly_price > 0 && (
                <div>
                  <Label className="text-xs uppercase text-muted-foreground mb-1 block">
                    Precio
                  </Label>
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-muted-foreground" />
                    <span className="font-mono font-semibold text-foreground">
                      ${plan.monthly_price}
                    </span>
                    <span>/ mes</span>
                  </div>
                </div>
              )}

              {periodEnd && !isScheduledCancel && (
                <div>
                  <Label className="text-xs uppercase text-muted-foreground mb-1 block">
                    {isTrial
                      ? "Fin del periodo de prueba"
                      : "Próxima renovación"}
                  </Label>
                  <div className="flex items-center gap-2">
                    <span className="text-foreground font-medium">
                      {format(periodEnd, "d MMM yyyy", { locale: es })}
                    </span>
                  </div>
                </div>
              )}

              {isScheduledCancel && cancelAt && (
                <div>
                  <Label className="text-xs uppercase text-orange-600 mb-1 block">
                    Cancelación programada
                  </Label>
                  <div className="flex items-start gap-2">
                    <div>
                      <span>
                        Activo hasta el{" "}
                        <span className="font-semibold">
                          {format(cancelAt, "d MMM yyyy 'a las' h:mm a", {
                            locale: es,
                          })}
                        </span>{" "}
                        Después de esta fecha, no se renovará automáticamente.
                      </span>
                      <p className="text-xs text-muted-foreground mt-1"></p>
                    </div>
                  </div>
                </div>
              )}

              {isTrial && trialEndsIn && (
                <div>
                  <Label className="text-xs uppercase text-yellow-600 mb-1 block">
                    Tiempo restante del trial
                  </Label>
                  <div className="flex items-center gap-2 ">
                    <span className="text-sm">{trialEndsIn}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            {!isFree &&
              (isTrial || isActive) &&
              !isScheduledCancel &&
              !isCanceled && (
                <form action={cancelSubscription}>
                  <Button
                    variant="ghost"
                    size="sm"
                    type="submit"
                    className={cn(
                      "transition-colors",
                      isTrial
                        ? "text-yellow-600 hover:text-yellow-800"
                        : "text-muted-foreground hover:text-destructive"
                    )}
                  >
                    {isTrial ? "Finalizar prueba" : "Cancelar suscripción"}
                  </Button>
                </form>
              )}

            {isScheduledCancel && (
              <Badge variant="secondary" className="text-xs px-2 py-1">
                Próxima expiración
              </Badge>
            )}

            {isCanceled && (
              <Button
                asChild
                variant="default"
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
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
