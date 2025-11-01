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
import { getPlans } from "@/lib/getPlans";
import { cn } from "@/lib/utils";
import { IconImageInPicture } from "@tabler/icons-react";
import {
  ArrowRightCircle,
  Cpu,
  Info,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { createCheckoutSession } from "../../actions";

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
  const [preview, setPreview] = useState<any>(null);
  const [isDowngrade, setIsDowngrade] = useState(false);
  const router = useRouter();

  const activePlan = activePlanData ?? null;

  const hasChangedThisMonth = useMemo(() => {
    if (!activePlan?.last_changed_at) return false;

    const lastChange = new Date(activePlan.last_changed_at);
    const now = new Date();

    const sameMonth =
      lastChange.getMonth() === now.getMonth() &&
      lastChange.getFullYear() === now.getFullYear();

    const totalChanges = Number(activePlan?.monthly_changes ?? 1);

    return sameMonth && totalChanges >= 3;
  }, [activePlan?.last_changed_at, activePlan?.monthly_changes]);

  const allPlans = getPlans();
  const visiblePlans = allPlans.filter((p) => p.name !== "free");
  const planNames = ["entrepreneur", "pro", "enterprise"];

  const currentPlanData = visiblePlans.find(
    (p) =>
      p.name.toLowerCase() === activePlan?.plan_name?.toLowerCase() ||
      p.stripe_price_id === activePlan?.stripe_price_id
  );

  const handleSelect = (plan: any) => {
    setSelectedPlan(plan);
    setPreview(null);

    const currentPrice = isYearly
      ? currentPlanData?.yearly_price
      : currentPlanData?.monthly_price;
    const newPrice = isYearly ? plan?.yearly_price : plan?.monthly_price;
    setIsDowngrade(newPrice < (currentPrice ?? 0));

    setOpen(true);
  };

  const handleConfirm = async (plan?: any, confirmed = false) => {
    const planToUse = plan ?? selectedPlan;

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append(
        "priceId",
        isYearly ? planToUse.stripe_yearly_price_id : planToUse.stripe_price_id
      );
      formData.append("isDowngrade", String(isDowngrade));
      if (confirmed) formData.append("confirmChange", "true");

      const result = await createCheckoutSession(formData);

      if (result?.preview && !confirmed) {
        setPreview(result.preview);
        setLoading(false);
        return;
      }

      if (result?.message && isDowngrade) {
        toast.info(result.message);
        router.refresh();
        return;
      }

      if (!result?.preview && confirmed) {
        toast.success(
          isDowngrade
            ? "Tu cambio a un plan inferior se aplicará al final del ciclo actual."
            : "Tu plan se ha actualizado exitosamente 🚀"
        );
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      toast.error(`${err}`);
    } finally {
      setLoading(false);
      if (confirmed) setOpen(false);
    }
  };

  const visualFeatures = [
    { key: "employee_photo", label: "Foto de empleados" },
    { key: "product_image", label: "Imagen de productos" },
    { key: "employee_cards", label: "Tarjetas de empleado (QR)" },
    { key: "watermark_free_receipts", label: "Recibos sin marca de agua" },
  ];

  return (
    <div className="space-y-5 flex flex-col gap-5">
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-1">
          <h2 className="text-md font-semibold">Planes y suscripciones</h2>
          <p className="text-muted-foreground text-sm">
            Administra, mejora o cambia tu suscripción cuando lo necesites.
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

      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-300 rounded-md p-4 text-amber-800">
          <ShieldCheck className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm leading-relaxed">
              <strong>Downgrades</strong> will take effect at the end of your
              current billing cycle. <br />
              <strong>Upgrades</strong> are applied immediately, and any
              difference will be charged automatically. <br />
              You can change your plan again after <strong>15 days</strong>.
            </p>
          </div>
        </div>

        {hasChangedThisMonth && (
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-300 rounded-md p-3 text-blue-800">
            <Info className="w-4 h-4" />
            <p className="text-sm font-medium">
              Alcanzaste el límite de 3 cambios de plan este mes. Podrás
              realizar un nuevo cambio a partir del próximo mes.
            </p>
          </div>
        )}
      </div>

      <div className="w-full hidden md:block overflow-x-auto">
        <div className="min-w-[800px] md:min-w-0">
          {" "}
          {/* 🔒 ancho mínimo para scroll en móviles */}
          <table className="w-[200vw] md:w-full border-separate border-spacing-x-3 text-sm">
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
                          disabled={!showSelectButton || hasChangedThisMonth}
                        >
                          {isCurrentPlan && !showSelectButton
                            ? "En uso"
                            : isSameProduct && isYearly !== isYearlyActive
                              ? "Cambiar ciclo"
                              : plan!.monthly_price <
                                  (currentPlanData?.monthly_price ?? 0)
                                ? "Bajar de plan"
                                : plan!.monthly_price >
                                    (currentPlanData?.monthly_price ?? 0)
                                  ? "Mejorar plan"
                                  : "Seleccionar"}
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
                        {plan?.[key] ?? "Ilimitado"}
                      </td>
                    );
                  })}
                </tr>
              ))}

              <tr className="*:py-4 *:pt-8">
                <td className="flex items-center gap-2 font-medium">
                  <IconImageInPicture className="size-4" />
                  <span>Características visuales</span>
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

              <tr className="*:pb-3 *:pt-8">
                <td className="flex items-center gap-2 font-medium">
                  <Sparkles className="size-4" />
                  <span>Precios</span>
                </td>
                {planNames.map((name) => (
                  <td
                    key={name}
                    className={`${name === "pro" ? "bg-muted px-4" : ""}`}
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
      </div>

      <div className="block md:hidden space-y-6">
        {visiblePlans.map((plan) => {
          const isYearlyActive =
            activePlan?.provider_price_id === plan?.stripe_yearly_price_id;
          const isSameProduct =
            plan?.stripe_product_id === activePlan?.stripe_product_id;
          const isCurrentPlan =
            isSameProduct &&
            (plan?.stripe_price_id === activePlan?.provider_price_id ||
              plan?.stripe_yearly_price_id === activePlan?.provider_price_id);
          const showSelectButton =
            !isCurrentPlan || (isSameProduct && isYearly !== isYearlyActive);

          const price = isYearly ? plan?.yearly_price : plan?.monthly_price;
          const suffix = isYearly ? "/año" : "/mes";

          return (
            <div
              key={plan.name}
              className="rounded-xl border border-border bg-card p-4 "
            >
              {/* 🏷 Header */}
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold capitalize">
                  {plan.name}
                </h3>
                {isCurrentPlan && (
                  <Badge className="bg-green-500 text-white">Actual</Badge>
                )}
              </div>

              {/* 💰 Precio */}
              <div className="mb-4">
                <span className="text-2xl font-bold">${price}</span>
                <span className="text-sm text-muted-foreground ml-1">
                  {suffix}
                </span>
              </div>

              {/* ⚙️ Capacidades */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Cpu className="size-4" />
                  <span>Capacidades</span>
                </div>
                <ul className="pl-5 text-sm list-disc text-muted-foreground space-y-1">
                  {[
                    "max_stores",
                    "max_cash_registers",
                    "max_employees",
                    "max_categories",
                    "max_products",
                    "max_stock_movements",
                    "max_sales_per_month",
                    "support_level",
                  ].map((key) => (
                    <li key={key}>
                      <span className="capitalize">
                        {key.replaceAll("_", " ")}:
                      </span>{" "}
                      <span className="text-foreground font-medium">
                        {plan?.[key] ?? "Ilimitado"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 🎨 Características visuales */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <IconImageInPicture className="size-4" />
                  <span>Características visuales</span>
                </div>
                <ul className="pl-5 text-sm list-disc text-muted-foreground space-y-1">
                  {visualFeatures.map(({ key, label }) => (
                    <li key={key} className="flex items-center gap-2">
                      {plan?.[key] ? "✓" : "✕"} {label}
                    </li>
                  ))}
                </ul>
              </div>

              {/* ✨ Botón */}
              <Button
                onClick={() => handleSelect(plan)}
                variant={isCurrentPlan ? "outline" : "default"}
                size="sm"
                disabled={!showSelectButton || hasChangedThisMonth}
                className="w-full"
              >
                {isCurrentPlan && !showSelectButton
                  ? "En uso"
                  : isSameProduct && isYearly !== isYearlyActive
                    ? "Cambiar ciclo"
                    : plan!.monthly_price <
                        (currentPlanData?.monthly_price ?? 0)
                      ? "Bajar de plan"
                      : plan!.monthly_price >
                          (currentPlanData?.monthly_price ?? 0)
                        ? "Mejorar plan"
                        : "Seleccionar"}
              </Button>
            </div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRightCircle className="w-5 h-5 text-primary" />
              Confirmar cambio de plan
            </DialogTitle>
          </DialogHeader>

          {preview && (
            <div className="mt-4 bg-muted p-3 rounded text-sm">
              <p className="font-medium">
                Diferencia estimada de costo:{" "}
                <strong>
                  ${(preview.amount_due / 100).toFixed(2)}{" "}
                  {preview.currency?.toUpperCase()}
                </strong>
              </p>
              <p className="mt-1 text-muted-foreground">
                A continuación se muestra el detalle del cálculo:
              </p>
              <ul className="list-disc pl-4 mt-2">
                {preview.lines.map((line: any, idx: number) => (
                  <li key={idx}>
                    {line.description}: ${(line.amount / 100).toFixed(2)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {selectedPlan && (
            <div className="space-y-4 mt-2">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Estás a punto de cambiar del plan{" "}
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
                .<br />
                {isDowngrade
                  ? "Este cambio se aplicará al final de tu ciclo de facturación actual."
                  : "Este cambio se aplicará de inmediato."}
              </p>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Volver
            </Button>
            <Button
              onClick={() =>
                preview
                  ? handleConfirm(selectedPlan, true)
                  : handleConfirm(selectedPlan)
              }
              disabled={loading}
            >
              {loading
                ? "Aplicando cambio..."
                : preview
                  ? "Confirmar cambio"
                  : "Ver costo estimado"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
