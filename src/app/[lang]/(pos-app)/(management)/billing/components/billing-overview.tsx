import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, TrendingUp, Calendar, CreditCard } from "lucide-react";
import { cancelSubscription, getActivePlan, getPlanUsage } from "../actions";
import limits from "../plans-test.json";

function getPlanLimits(planName: string) {
  return limits.find((p) => p.name.toLowerCase() === planName.toLowerCase());
}

function UsageBar({ used, limit }: { used: number; limit: number | null }) {
  if (limit === null) {
    return (
      <div className="flex items-center gap-2">
        <div className="text-muted-foreground text-xs font-mono">Unlimited</div>
      </div>
    );
  }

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

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 text-destructive-foreground p-4 rounded-lg flex items-start gap-3">
        <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-semibold text-sm">Error</p>
          <p className="text-sm opacity-90">{error}</p>
        </div>
      </div>
    );
  }

  const planLimits = getPlanLimits(plan.plan_name);
  const { data: usage, error: usageError } = await getPlanUsage();

  if (usageError) {
    return (
      <div className="bg-warning/10 border border-warning/20 text-foreground p-4 rounded-lg flex items-start gap-3">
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

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight">
                {plan.plan_name}
              </h2>
              <Badge
                variant={plan.status === "active" ? "default" : "destructive"}
                className="font-mono text-xs"
              >
                {plan.status}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <CreditCard className="w-4 h-4" />
                <span className="font-mono font-semibold text-foreground">
                  ${plan.monthly_price}
                </span>
                <span>/ mes</span>
              </div>

              {plan.current_period_end && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Renueva el</span>
                  <span className="font-medium text-foreground">
                    {format(new Date(plan.current_period_end), "d MMM yyyy", {
                      locale: es,
                    })}
                  </span>
                </div>
              )}
            </div>

            <p className="text-sm text-muted-foreground">
              {plan.support_level}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="font-medium bg-transparent"
            >
              Ver detalles
            </Button>
            <form action={cancelSubscription}>
              <Button
                variant="ghost"
                size="sm"
                type="submit"
                className="text-muted-foreground hover:text-destructive"
              >
                Cancelar plan
              </Button>
            </form>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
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
                      <Badge
                        variant="outline"
                        className="text-xs ml-1"
                      >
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
