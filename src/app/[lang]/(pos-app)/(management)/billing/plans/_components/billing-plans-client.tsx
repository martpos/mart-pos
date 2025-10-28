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
import { ArrowRightCircle, Cpu, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { createCheckoutSession } from "../../actions";

import { getPlans } from "@/lib/getPlans";
import { IconImageInPicture } from "@tabler/icons-react";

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

  // ✅ Obtenemos los planes dinámicamente
  const allPlans = getPlans();
  const visiblePlans = allPlans.filter((p) => p.name !== "free");
  const planNames = ["entrepreneur", "pro", "enterprise"];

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
      toast.error(`Error starting plan change: ${err}`);
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  const currentPlanData = visiblePlans.find(
    (p) =>
      p.name.toLowerCase() === activePlan?.plan_name?.toLowerCase() ||
      p.stripe_price_id === activePlan?.stripe_price_id
  );

  // 🔹 Lista de visual features
  const visualFeatures = [
    { key: "employee_photo", label: "Employee photo" },
    { key: "product_image", label: "Product image" },
    { key: "employee_cards", label: "Employee cards (QR)" },
    { key: "watermark_free_receipts", label: "Receipts without watermark" },
  ];

  return (
    <div className="space-y-8 flex flex-col gap-8">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-1">
          <h2 className="text-md font-semibold">Plans</h2>
          <p className="text-muted-foreground text-sm">
            Manage or upgrade your subscription anytime.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Label
            htmlFor="billing-cycle"
            className="text-sm text-muted-foreground"
          >
            {isYearly ? "Yearly" : "Monthly"}
          </Label>
          <Switch
            id="billing-cycle"
            checked={isYearly}
            onCheckedChange={setIsYearly}
          />
        </div>
      </div>

      {/* Tabla comparativa */}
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
                            Current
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
                          ? "In use"
                          : isSameProduct && isYearly !== isYearlyActive
                            ? "Change cycle"
                            : "Select"}
                      </Button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="text-sm">
            {/* Capacidades */}
            <tr className="*:py-3">
              <td className="flex items-center gap-2 font-medium">
                <Cpu className="size-4" />
                <span>Capacities</span>
              </td>
              {planNames.map((name) => (
                <td
                  key={name}
                  className={`${name === "pro" ? "bg-muted px-4" : ""}`}
                ></td>
              ))}
            </tr>

            {[
              "max_stores",
              "max_cash_registers",
              "max_employees",
              "max_categories",
              "max_products",
              "max_stock_movements",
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
                      {plan?.[key] ?? "Unlimited"}
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* 🎨 Funcionalidades visuales */}
            <tr className="*:py-4 *:pt-8">
              <td className="flex items-center gap-2 font-medium">
                <IconImageInPicture className="size-4" />
                <span>Visual Features</span>
              </td>
              {planNames.map((name) => (
                <td
                  key={name}
                  className={`${name === "pro" ? "bg-muted px-4" : ""}`}
                ></td>
              ))}
            </tr>

            {visualFeatures.map(({ key, label }) => (
              <tr key={key} className="*:border-b *:py-3">
                <td className="text-muted-foreground">{label}</td>
                {planNames.map((name) => {
                  const plan = visiblePlans.find((p) => p.name === name);
                  const value = plan?.[key];
                  return (
                    <td
                      key={name}
                      className={`text-center ${
                        name === "pro" ? "bg-muted border-none px-4" : ""
                      }`}
                    >
                      {value ? "✓" : "✕"}
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* 💰 Precios */}
            <tr className="*:pb-3 *:pt-8">
              <td className="flex items-center gap-2 font-medium">
                <Sparkles className="size-4" />
                <span>Pricing</span>
              </td>
              {planNames.map((name) => (
                <td
                  key={name}
                  className={`${name === "pro" ? "bg-muted px-4" : ""}`}
                ></td>
              ))}
            </tr>

            <tr className="*:border-b *:py-3">
              <td className="text-muted-foreground">Price</td>
              {planNames.map((name, i) => {
                const plan = visiblePlans.find((p) => p.name === name);
                const price = isYearly
                  ? plan?.yearly_price
                  : plan?.monthly_price;
                const suffix = isYearly ? "/year" : "/month";
                return (
                  <td
                    key={i}
                    className={`${
                      name === "pro"
                        ? "bg-muted border-none rounded-b-md px-4"
                        : ""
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
          </tbody>
        </table>
      </div>

      {/* Modal de confirmación */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRightCircle className="w-5 stroke-[1.5pxs] h-5 text-primary" />
              Confirm plan change
            </DialogTitle>
          </DialogHeader>

          {selectedPlan && (
            <div className="space-y-4 mt-2">
              <p className="text-sm text-muted-foreground">
                You are about to switch from{" "}
                <strong className="text-foreground">
                  {currentPlanData?.name || "current plan"}
                </strong>{" "}
                to <strong>{selectedPlan.name}</strong> for{" "}
                <strong>
                  $
                  {isYearly
                    ? selectedPlan.yearly_price
                    : selectedPlan.monthly_price}
                  {isYearly ? "/year" : "/month"}
                </strong>
                .
              </p>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => handleConfirm()} disabled={loading}>
              {loading ? "Processing..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
