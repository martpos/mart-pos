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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { AlertCircle, ArrowRightCircle, Cpu, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { createCheckoutSession } from "../../actions";
import plansData from "../../plans-test.json";

const plans = plansData as Plan[];

type Plan = {
  idx: number;
  id: string;
  name: string;
  description: string;
  monthly_price: string;
  yearly_price: string;
  stripe_price_id: string;
  stripe_yearly_price_id: string;
  max_stores: number;
  max_cash_registers: number;
  max_employees: number;
  max_categories: number;
  max_products: number;
  max_sales_per_month: number;
  support_level: string;
  stripe_product_id: string;
  [key: string]: string | number;
};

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

  const visiblePlans = plans.filter((p) => p.name !== "free");
  const planNames = ["entrepreneur", "pro", "enterprise"];

  return (
    <div className="space-y-8 flex flex-col gap-8">
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-1">
          <h2 className="text-md font-semibold">Planes</h2>
          <p className="text-muted-foreground text-sm">
            Administra tu suscripción y cambia de plan cuando quieras.
          </p>
        </div>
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

      <div className="overflow-x-auto">
        <table className="w-[200vw] md:w-full border-separate border-spacing-x-3">
          <thead className="sticky top-0 bg-background z-10">
            <tr className="*:py-4 *:text-left *:font-medium">
              <th className="lg:w-2/5"></th>
              {planNames.map((name, i) => {
                const plan = visiblePlans.find((p) => p.name === name);
                const isYearlyActive =
                  activePlan?.provider_price_id ===
                  plan?.stripe_yearly_price_id;

                const isSameProduct =
                  plan?.stripe_product_id === activePlan?.stripe_product_id;

                const isCurrentPlan =
                  isSameProduct &&
                  (plan?.stripe_price_id === activePlan?.provider_price_id ||
                    plan?.stripe_yearly_price_id ===
                      activePlan?.provider_price_id);

                const showSelectButton =
                  !isCurrentPlan ||
                  (isSameProduct && isYearly !== isYearlyActive);

                return (
                  <th
                    key={i}
                    className={`space-y-3 ${
                      name === "pro" ? "bg-muted rounded-t-md px-4" : ""
                    }`}
                  >
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex justify-between w-full items-center gap-2">
                        <span className="font-semibold capitalize">
                          {plan?.name}
                        </span>
                        {isCurrentPlan && (
                          <Badge className="bg-green-500 text-white">
                            Actual
                          </Badge>
                        )}
                      </div>
                      <Button
                        onClick={() => handleSelect(plan)}
                        variant={isCurrentPlan ? "outline" : "default"}
                        size="sm"
                        disabled={!showSelectButton}
                      >
                        {isCurrentPlan && !showSelectButton
                          ? "En uso"
                          : isSameProduct && isYearly !== isYearlyActive
                            ? "Cambiar ciclo"
                            : "Elegir"}
                      </Button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="text-sm">
            <tr className="*:py-3">
              <td className="flex items-center gap-2 font-medium">
                <Cpu className="size-4" />
                <span>Capacidades</span>
              </td>
              {planNames.map((name) => (
                <td
                  className={`${name === "pro" ? "bg-muted px-4" : ""}`}
                  key={name}
                ></td>
              ))}
            </tr>

            {[
              "max_stores",
              "max_cash_registers",
              "max_employees",
              "max_categories",
              "max_products",
              "max_sales_per_month",
              "support_level",
            ].map((key, idx) => (
              <tr key={idx} className={cn("*:border-b *:py-3")}>
                <td className="text-muted-foreground capitalize">
                  {key.replaceAll("_", " ")}
                </td>
                {planNames.map((name, i) => {
                  const plan = visiblePlans.find((p) => p.name === name);
                  return (
                    <td
                      key={i}
                      className={`${
                        name === "pro" ? "bg-muted border-none px-4" : ""
                      }`}
                    >
                      {plan?.[key] ?? "-"}
                    </td>
                  );
                })}
              </tr>
            ))}

            <tr className="*:pb-3 *:pt-8">
              <td className="flex items-center gap-2 font-medium">
                <Sparkles className="size-4" />
                <span>Precios</span>
              </td>
              {planNames.map((name) => (
                <td
                  className={`${name === "pro" ? "bg-muted px-4" : ""}`}
                  key={name}
                ></td>
              ))}
            </tr>

            <tr className="*:border-b *:py-3">
              <td className="text-muted-foreground">Precio</td>
              {planNames.map((name, i) => {
                const plan = visiblePlans.find((p) => p.name === name);
                const price = isYearly
                  ? plan?.yearly_price
                  : plan?.monthly_price;
                const suffix = isYearly ? "/año" : "/mes";
                return (
                  <td
                    key={i}
                    className={`${
                      name === "pro" ? "bg-muted border-none px-4" : ""
                    } font-medium`}
                  >
                    ${price}
                    <span className="text-muted-foreground text-xs">
                      {suffix}
                    </span>
                  </td>
                );
              })}
            </tr>

            <tr className="*:py-6">
              <td></td>
              {planNames.map((name, i) => (
                <td
                  className={`${
                    name === "pro" ? "bg-muted rounded-b-md px-4" : ""
                  }`}
                  key={i}
                ></td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Diálogo de confirmación */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRightCircle className="w-5 stroke-[1.5pxs] h-5 text-primary" />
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
