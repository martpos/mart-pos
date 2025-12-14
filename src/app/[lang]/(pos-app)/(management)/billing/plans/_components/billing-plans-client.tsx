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
  IconArrowRightCircle,
  IconCpu,
  IconInfoCircle,
  IconSparkles,
  IconShieldCheck,
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { createCheckoutSession } from "../../actions";
import { useTranslation } from "react-i18next";

interface BillingPlansClientProps {
  activePlanData?: any;
  country: string | null;
}

const formatPrice = (value: number, currency: string) => {
  return new Intl.NumberFormat(currency === "COP" ? "CO" : "US", {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "COP" ? 0 : 2,
  }).format(value);
};

export default function BillingPlansClient({
  activePlanData,
  country,
}: BillingPlansClientProps) {
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isYearly, setIsYearly] = useState(false);
  const [preview, setPreview] = useState<any>(null);
  const [isDowngrade, setIsDowngrade] = useState(false);
  const router = useRouter();
  const { t } = useTranslation("billing-plans");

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
  const isColombia = country === "CO";

  const visiblePlans = allPlans
    .filter((p) => p.name !== "free")
    .filter((p) =>
      isColombia ? p.name.endsWith("_co") : !p.name.endsWith("_co")
    );

  const planNames = isColombia
    ? ["entrepreneur_co", "pro_co", "premium_co"]
    : ["entrepreneur", "pro", "enterprise"];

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
          isDowngrade ? t("dialog.apply_downgrade") : t("dialog.apply_upgrade")
        );
        router.refresh();
      }
    } catch (err) {
      console.log(err);
      toast.error(`${err}`);
    } finally {
      setLoading(false);
      if (confirmed) setOpen(false);
    }
  };

  const visualFeatures = [
    { key: "employee_photo", label: t("features.employee_photo") },
    { key: "product_image", label: t("features.product_image") },
    { key: "employee_cards", label: t("features.employee_cards") },
    {
      key: "watermark_free_receipts",
      label: t("features.watermark_free_receipts"),
    },
  ];

  return (
    <div className="space-y-5 flex flex-col gap-5">
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-1">
          <h2 className="text-md font-semibold">{t("title")}</h2>
          <p className="text-muted-foreground text-sm">{t("description")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Label
            htmlFor="billing-cycle"
            className="text-sm text-muted-foreground"
          >
            {isYearly ? t("billing_cycle.yearly") : t("billing_cycle.monthly")}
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
          <IconShieldCheck className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm leading-relaxed">{t("notice.content")}</p>
          </div>
        </div>

        {hasChangedThisMonth && (
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-300 rounded-md p-3 text-blue-800">
            <IconInfoCircle className="w-4 h-4" />
            <p className="text-sm font-medium">{t("limit_reached")}</p>
          </div>
        )}
      </div>

      {/* 🧱 Tabla de planes */}
      <div className="w-full hidden md:block overflow-x-auto">
        <div className="min-w-[800px] md:min-w-0">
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
                            {plan?.name.replaceAll("_co", "")}
                          </span>
                          {isCurrentPlan && (
                            <Badge className="bg-green-500 text-white">
                              {t("badges.current")}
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
                            ? t("buttons.current")
                            : isSameProduct && isYearly !== isYearlyActive
                              ? t("buttons.change_cycle")
                              : plan!.monthly_price <
                                  (currentPlanData?.monthly_price ?? 0)
                                ? t("buttons.downgrade")
                                : plan!.monthly_price >
                                    (currentPlanData?.monthly_price ?? 0)
                                  ? t("buttons.upgrade")
                                  : t("buttons.select")}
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
                  <IconCpu className="size-4" />
                  <span>{t("table.headers.capabilities")}</span>
                </td>
                {planNames.map((name) => (
                  <td
                    key={name}
                    className={`${name === "pro" ? "bg-muted px-4" : ""}`}
                  />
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
                        {plan?.[key] ?? t("table.unlimited")}
                      </td>
                    );
                  })}
                </tr>
              ))}

              {/* Características visuales */}
              <tr className="*:py-4 *:pt-8">
                <td className="flex items-center gap-2 font-medium">
                  <IconImageInPicture className="size-4" />
                  <span>{t("table.headers.visual_features")}</span>
                </td>
                {planNames.map((name) => (
                  <td
                    key={name}
                    className={`${name === "pro" ? "bg-muted px-4" : ""}`}
                  />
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

              {/* Precios */}
              <tr className="*:pb-3 *:pt-8">
                <td className="flex items-center gap-2 font-medium">
                  <IconSparkles className="size-4" />
                  <span>{t("table.headers.pricing")}</span>
                </td>
                {planNames.map((name) => (
                  <td
                    key={name}
                    className={`${name === "pro" ? "bg-muted px-4" : ""}`}
                  />
                ))}
              </tr>

              <tr className="*:border-b *:py-3">
                <td className="text-muted-foreground">
                  {t("table.headers.price")}
                </td>
                {planNames.map((name, i) => {
                  const plan = visiblePlans.find((p) => p.name === name);
                  const price = isYearly
                    ? plan?.yearly_price
                    : plan?.monthly_price;
                  const suffix = isYearly
                    ? t("table.per_year")
                    : t("table.per_month");
                  return (
                    <td
                      key={i}
                      className={`${
                        name === "pro"
                          ? "bg-muted border-none rounded-b-md px-4"
                          : ""
                      } font-medium`}
                    >
                      {formatPrice(
                        price ?? 0,
                        name.endsWith("_co") ? "COP" : "USD"
                      )}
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

      {/* 💬 Diálogo de confirmación */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <IconArrowRightCircle className="w-5 h-5 text-primary" />
              {t("dialog.title")}
            </DialogTitle>
          </DialogHeader>

          {preview && (
            <div className="mt-4 bg-muted p-3 rounded text-sm">
              <p className="font-medium">
                {t("dialog.cost_difference")}:{" "}
                <strong>
                  ${(preview.amount_due / 100).toFixed(2)}{" "}
                  {preview.currency?.toUpperCase()}
                </strong>
              </p>
              <p className="mt-1 text-muted-foreground">
                {t("dialog.cost_detail")}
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
                {t("dialog.changing_from", {
                  current: currentPlanData?.name || "actual",
                  next: selectedPlan.name,
                  price: `$${isYearly ? selectedPlan.yearly_price : selectedPlan.monthly_price}${isYearly ? t("table.per_year") : t("table.per_month")}`,
                })}
                <br />
                {isDowngrade
                  ? t("dialog.apply_downgrade")
                  : t("dialog.apply_upgrade")}
              </p>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("dialog.buttons.back")}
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
                ? t("dialog.buttons.applying")
                : preview
                  ? t("dialog.buttons.confirm")
                  : t("dialog.buttons.view_cost")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
