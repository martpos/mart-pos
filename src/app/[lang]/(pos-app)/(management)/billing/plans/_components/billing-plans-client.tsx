"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AlertCircle, ArrowRight, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { createCheckoutSession } from "../../actions";
import plans from "../../plans-test.json";

interface BillingPlansClientProps {
  activePlanData?: any;
}

export default function BillingPlansClient({
  activePlanData,
}: BillingPlansClientProps) {
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const activePlan = activePlanData ?? null;

  console.log(activePlan);

  const handleSelect = (plan: any) => {
    const isUpgrade =
      activePlan && plan.monthly_price > (activePlan.monthly_price ?? 0);
    const isDowngrade =
      activePlan && plan.monthly_price < (activePlan.monthly_price ?? 0);

    if (isUpgrade || isDowngrade) {
      setSelectedPlan(plan);
      setOpen(true);
      return;
    }

    handleConfirm(plan);
  };

  const handleConfirm = async (plan?: any) => {
    const planToUse = plan ?? selectedPlan;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("priceId", planToUse.stripe_price_id);
      await createCheckoutSession(formData);
      router.refresh();
    } catch (err) {
      toast.error(`Error al iniciar el cambio de plan. ${err}`);
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  const currentPlanData = plans.find(
    (p) =>
      p.name.toLowerCase() === activePlan?.plan_name?.toLowerCase() ||
      p.stripe_price_id === activePlan?.stripe_price_id
  );

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Planes disponibles</h2>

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
              className={`relative rounded-2xl border p-6 shadow-sm transition-all hover:shadow-md ${
                isCurrentPlan
                  ? "border-green-500 bg-green-50/40"
                  : "border-border bg-background"
              }`}
            >
              {isCurrentPlan && (
                <Badge className="absolute top-4 right-4 bg-green-500 text-primary-foreground">
                  Actual
                </Badge>
              )}

              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-bold">{plan.name}</h3>
                {!isCurrentPlan && plan.name === "Pro" && (
                  <Badge className="bg-primary text-primary-foreground">
                    <Star className="w-3 h-3 mr-1" /> Popular
                  </Badge>
                )}
              </div>

              <p className="text-muted-foreground mb-3">{plan.description}</p>

              <div className="mt-2">
                <p className="text-3xl font-bold">
                  ${plan.monthly_price}
                  <span className="text-base font-normal text-muted-foreground">
                    /mes
                  </span>
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {plan.support_level}
                </p>
              </div>

              {!isCurrentPlan && (
                <Button
                  onClick={() => handleSelect(plan)}
                  className="mt-6 w-full rounded-lg"
                  variant={isUpgrade ? "default" : "outline"}
                >
                  {isUpgrade
                    ? "Mejorar plan"
                    : isDowngrade
                      ? "Cambiar a plan menor"
                      : "Seleccionar"}
                </Button>
              )}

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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRight className="w-5 h-5 text-primary" />
              Confirmar cambio de plan
            </DialogTitle>
          </DialogHeader>

          {selectedPlan && (
            <div className="space-y-4 mt-2">
              <p className="text-sm text-muted-foreground">
                Estás por cambiar de tu plan{" "}
                <strong className="text-foreground">
                  {currentPlanData?.name || "actual"}
                </strong>{" "}
                al plan <strong>{selectedPlan.name}</strong> por
                <strong>${selectedPlan.monthly_price}/mes</strong>.
              </p>

              <div className="border rounded-lg overflow-hidden text-sm">
                <div className="grid grid-cols-3 bg-muted/50 font-medium border-b px-3 py-2">
                  <span></span>
                  <span className="text-center">Actual</span>
                  <span className="text-center">Nuevo</span>
                </div>

                {[
                  { key: "max_stores", label: "Tiendas" },
                  { key: "max_cash_registers", label: "Cajas" },
                  { key: "max_employees", label: "Empleados" },
                  { key: "max_products", label: "Productos" },
                  { key: "max_categories", label: "Categorías" },
                  { key: "max_sales_per_month", label: "Ventas/mes" },
                ].map(({ key, label }) => (
                  <div
                    key={key}
                    className="grid grid-cols-3 items-center border-t px-3 py-1.5"
                  >
                    <span>{label}</span>
                    <span className="text-center text-muted-foreground">
                      {(currentPlanData as Record<string, any>)?.[key] ?? "—"}
                    </span>
                    <span
                      className={`text-center font-medium ${
                        Number((selectedPlan as Record<string, any>)[key]) >
                        Number((currentPlanData as Record<string, any>)?.[key])
                          ? "text-green-600"
                          : Number((selectedPlan as Record<string, any>)[key]) <
                              Number(
                                (currentPlanData as Record<string, any>)?.[key]
                              )
                            ? "text-red-600"
                            : ""
                      }`}
                    >
                      {(selectedPlan as Record<string, any>)[key] ?? "—"}
                    </span>
                  </div>
                ))}
              </div>

              {Number(selectedPlan.monthly_price) >
                Number(currentPlanData?.monthly_price ?? 0) && (
                <div className="mt-3 flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 p-3">
                  <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div className="text-sm text-blue-800 leading-snug">
                    <strong>Estás mejorando tu plan.</strong> El cambio se
                    aplicará de inmediato y Stripe ajustará el cobro
                    automáticamente según los días restantes de tu ciclo actual.
                  </div>
                </div>
              )}

              {Number(selectedPlan.monthly_price) <
                Number(currentPlanData?.monthly_price ?? 0) && (
                <div className="mt-3 flex items-start gap-2 rounded-md border border-yellow-200 bg-yellow-50 p-3">
                  <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div className="text-sm text-yellow-800 leading-snug">
                    <strong>Estás reduciendo tu plan.</strong> El cambio se
                    aplicará al final del ciclo actual, y Stripe te otorgará un
                    crédito por los días no utilizados.
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => handleConfirm()} disabled={loading}>
              {loading ? "Procesando..." : "Confirmar cambio"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
