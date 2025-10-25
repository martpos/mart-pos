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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface BillingPlansClientProps {
  activePlanData?: any;
}

export default function BillingPlansClient({
  activePlanData,
}: BillingPlansClientProps) {
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isYearly, setIsYearly] = useState(false);
  const router = useRouter();

  const activePlan = activePlanData ?? null;

  const handleSelect = (plan: any) => {
    setSelectedPlan(plan);
    setOpen(true);
  };

  const handleConfirm = async (plan?: any) => {
    const planToUse = plan ?? selectedPlan;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append(
        "priceId",
        isYearly ? planToUse.stripe_yearly_price_id : planToUse.stripe_price_id
      );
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
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Planes disponibles</h2>

        <div className="flex items-center gap-2">
          <Label
            htmlFor="billing-cycle"
            className="text-sm text-muted-foreground"
          >
            {isYearly ? "Anual" : "Mensual"}
          </Label>
          <Switch
            id="billing-cycle"
            checked={isYearly}
            onCheckedChange={setIsYearly}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          if (plan.name === "Free") return null;
          const isYearlyActive =
            activePlan?.provider_price_id === plan.stripe_yearly_price_id;
          const isMonthlyActive =
            activePlan?.provider_price_id === plan.stripe_price_id;
          const isSameProduct =
            plan.stripe_product_id === activePlan?.stripe_product_id;
          const isCurrentPlan =
            isSameProduct &&
            (plan.stripe_price_id === activePlan?.stripe_price_id ||
              plan.stripe_yearly_price_id === activePlan?.stripe_price_id);

          const isUpgrade =
            activePlan && plan.monthly_price > (activePlan.monthly_price ?? 0);
          const isDowngrade =
            activePlan && plan.monthly_price < (activePlan.monthly_price ?? 0);

          const displayPrice = isYearly
            ? plan.yearly_price
            : plan.monthly_price;
          const priceSuffix = isYearly ? "/año" : "/mes";

          const showSelectButton =
            !isCurrentPlan || (isSameProduct && isYearly !== isYearlyActive);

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
                  {isYearlyActive
                    ? "Actual (Anual)"
                    : isMonthlyActive
                      ? "Actual (Mensual)"
                      : "Actual"}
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
                  ${displayPrice}
                  <span className="text-base font-normal text-muted-foreground">
                    {priceSuffix}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {plan.support_level}
                </p>
              </div>

              {showSelectButton && (
                <Button
                  onClick={() => handleSelect(plan)}
                  className="mt-6 w-full rounded-lg"
                  variant={isUpgrade ? "default" : "outline"}
                >
                  {isSameProduct && isYearly !== isYearlyActive
                    ? "Cambiar ciclo"
                    : isUpgrade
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
                al plan <strong>{selectedPlan.name}</strong> por{" "}
                <strong>
                  $
                  {isYearly
                    ? selectedPlan.yearly_price
                    : selectedPlan.monthly_price}
                  {isYearly ? "/año" : "/mes"}
                </strong>
                .
              </p>

              {activePlan?.plan_name?.toLowerCase() ===
                selectedPlan.name.toLowerCase() &&
                isYearly && (
                  <div className="mt-3 flex items-start gap-2 rounded-md border border-green-200 bg-green-50 p-3">
                    <AlertCircle className="w-5 h-5 text-green-500 mt-0.5" />
                    <div className="text-sm text-green-800 leading-snug">
                      <strong>
                        Estás cambiando de facturación mensual a anual.
                      </strong>{" "}
                      Tu suscripción anual comenzará de inmediato con el nuevo
                      ciclo de facturación.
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
