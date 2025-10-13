import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { cancelSubscription, getActivePlan, getPlanUsage } from "./actions";
import limits from "./plans-test.json"; // 👈 JSON con límites

// 🧮 Función para obtener límites del plan actual
function getPlanLimits(planName: string) {
  return limits.find((p) => p.name.toLowerCase() === planName.toLowerCase());
}

function UsageBar({ used, limit }: { used: number; limit: number | null }) {
  // 💡 Si el límite es infinito, no mostrar barra de progreso
  if (limit === null) {
    return (
      <div className="flex items-center gap-2">
        <div className="text-gray-400 text-xs italic">Ilimitado</div>
      </div>
    );
  }

  const percentage = Math.min((used / limit) * 100, 100);
  const color =
    percentage < 70
      ? "bg-green-500"
      : percentage < 90
        ? "bg-yellow-500"
        : "bg-red-500";

  return (
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div
        className={`${color} h-2 rounded-full transition-all`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}


export default async function BillingOverview({
  storeId,
}: {
  storeId: string;
}) {
  const { data: plan, error } = await getActivePlan();

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-red-500" />
        <div>
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const planLimits = getPlanLimits(plan.plan_name);

  // 🧩 Llamar a la función SQL real
  const { data: usage, error: usageError } = await getPlanUsage(storeId);

  if (usageError) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-yellow-500" />
        <div>
          <p className="font-semibold">Error al cargar el uso del plan</p>
          <p className="text-sm">{usageError}</p>
        </div>
      </div>
    );
  }

  if (!usage) {
    return (
      <p className="text-gray-500 text-sm">
        No se pudo obtener información de uso del plan.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {/* 🧾 Información del plan */}
      <div className="bg-white p-6 rounded-2xl shadow-sm flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">
            Plan actual: <span className="text-primary">{plan.plan_name}</span>
          </h2>
          <p className="text-gray-600">
            💰 {plan.monthly_price} / mes — {plan.support_level}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Estado:{" "}
            <span
              className={
                plan.status === "active" ? "text-green-600" : "text-red-600"
              }
            >
              {plan.status}
            </span>
          </p>
          {plan.current_period_end && (
            <p className="text-sm text-gray-500">
              Próxima renovación:{" "}
              {format(new Date(plan.current_period_end), "PPP", { locale: es })}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <Button variant="outline">Ver detalles</Button>
          <form action={cancelSubscription}>
            <Button variant="destructive" type="submit">
              Cancelar
            </Button>
          </form>
        </div>
      </div>

      {/* 📊 Uso y límites del plan */}
      <div className="bg-white p-6 rounded-2xl shadow-sm">
        <h3 className="text-xl font-semibold mb-4">📈 Uso del plan</h3>
        <p className="text-sm text-gray-500 mb-6">
          Aquí puedes ver el estado actual de tus recursos y cuánto te queda
          antes de alcanzar los límites.
        </p>

        <div className="space-y-5">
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
          ].map(({ label, used, limit }) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex justify-between text-sm font-medium mb-1">
                  <span>{label}</span>
                  <span>
                    {used} / {limit === null ? "∞" : limit}
                  </span>
                </div>
                <UsageBar used={used} limit={limit!} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
