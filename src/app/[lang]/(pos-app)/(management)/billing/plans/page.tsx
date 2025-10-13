// app/(pos-app)/billing/plans/page.tsx
import plans from "../plans-test.json";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle } from "lucide-react";
import { createCheckoutSession, getActivePlan } from "../actions";

export default async function BillingPlans() {
    const { data: plan } = await getActivePlan();
   const activePlan = plan ?? null;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">💡 Planes disponibles</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          if (plan.name === "Free") return null;

          const isCurrentPlan =
            plan.name.toLowerCase() === activePlan?.plan_name?.toLowerCase();

          const isUpgrade =
            activePlan && plan.monthly_price > (activePlan.monthly_price ?? 0);

          const isDowngrade =
            activePlan && plan.monthly_price < (activePlan.monthly_price ?? 0);

          return (
            <div
              key={plan.id}
              className={`relative rounded-2xl border shadow-sm hover:shadow-lg transition-all p-6 ${
                isCurrentPlan ? "border-green-500" : "border-gray-200"
              }`}
            >
              {isCurrentPlan && (
                <Badge className="absolute top-4 right-4 bg-green-500 text-white">
                  Actual
                </Badge>
              )}

              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="text-gray-600 mt-1">{plan.description}</p>

              <div className="mt-4">
                <p className="text-3xl font-bold">
                  ${plan.monthly_price}
                  <span className="text-base font-normal">/mes</span>
                </p>
                <p className="text-sm mt-1">{plan.support_level}</p>
              </div>

              <form action={createCheckoutSession}>
                <input
                  type="hidden"
                  name="priceId"
                  value={plan.stripe_price_id ?? ""}
                />

                {!isCurrentPlan && (
                  <Button
                    type="submit"
                    disabled={isCurrentPlan}
                    className="mt-6 w-full py-2 rounded-lg"
                  >
                    {isCurrentPlan
                      ? "Plan actual"
                      : isUpgrade
                        ? "Mejorar plan"
                        : isDowngrade
                          ? "Cambiar a plan menor"
                          : "Seleccionar"}
                  </Button>
                )}
              </form>

              {/* Mostrar aviso de prorrateo si hay upgrade */}
              {isUpgrade && (
                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Se aplicará prorrateo
                  automático.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
