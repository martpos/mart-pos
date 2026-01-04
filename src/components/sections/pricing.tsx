"use client";

import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { getPlans } from "@/lib/getPlans";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { User } from "@supabase/supabase-js";
import { IconCheck, IconClock } from "@tabler/icons-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const formatPrice = (value: number, currency: string) => {
  return new Intl.NumberFormat(currency === "COP" ? "CO" : "US", {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "COP" ? 0 : 2,
  }).format(value);
};

interface SubscriptionData {
  plan_name: string;
  status: string;
  trial_start: string | null;
  trial_end: string | null;
}

interface PricingSectionProps {
  billing: "monthly" | "yearly";
  isSection?: boolean;
  country: string;
}

export default function PricingSection({
  billing,
  isSection = true,
  country,
}: PricingSectionProps) {
  const isMonthly = billing === "monthly";

  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(
    null
  );

  const supabase = createClient();
  const router = useRouter();
  const { t, i18n } = useTranslation("landing");
  const locale = i18n.language;

  useEffect(() => {
    const fetchUserAndPlan = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);

      if (data.user) {
        const { data: subData } = await supabase
          .rpc("get_subscription", {
            use_test_mode: process.env.SUPABASE_TEST_MODE || false,
          })
          .select("*")
          .single();

        if (subData) {
          setSubscription({
            plan_name: subData.plan_name,
            status: subData.status,
            trial_start: subData.trial_start,
            trial_end: subData.trial_end,
          });
        }
      }
    };

    fetchUserAndPlan();
  }, [supabase]);

  const handleSelectPlan = (planName: string) => {
    const plan = planName.toLowerCase().replaceAll("_co", "");
    const planParam = country === "CO" ? `${plan}_co` : plan;

    if (!user) {
      router.push(
        isMonthly
          ? `/signup?plan=${planParam}`
          : `/signup?plan=${planParam}-yearly`
      );
      return;
    }

    if (subscription?.plan_name?.toLowerCase() === planParam) {
      router.push("/billing");
      return;
    }

    router.push(
      isMonthly
        ? `/billing?plan=${planParam}`
        : `/billing?plan=${planParam}-yearly`
    );
  };

  const isColombia = locale === "es-CO";

  const plans = getPlans("core", "both").filter((p) => {
    if (p.name === "free") return true;
    return isColombia ? p.name.endsWith("_co") : !p.name.endsWith("_co");
  });

  const getButtonText = (plan: string) => {
    if (plan === "free") {
      return t("pricing.buttons.startTrial");
    }

    if (plan.replaceAll("_co", "") === "pro") {
      return t("pricing.buttons.upgrade");
    }
  };

  const isTrialActive =
    subscription?.trial_end && new Date(subscription.trial_end) > new Date();

  return (
    <Section
      title={isSection ? t("pricing.title") : undefined}
      subtitle={isSection ? t("pricing.subtitle") : undefined}
    >
      {isSection && (
        <div className="flex justify-center mb-10">
          <span className="mr-2">{t("pricing.toggle.monthly")}</span>
          <Label className="relative inline-flex items-center cursor-pointer">
            <Switch
              checked={!isMonthly}
              onCheckedChange={() =>
                router.push(isMonthly ? "/pricing/yearly" : "/pricing/monthly")
              }
            />
          </Label>
          <span className="ml-2">{t("pricing.toggle.yearly")}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {plans.map((plan, index) => {
          const currency = plan.name.endsWith("_co") ? "COP" : "USD";
          const price = isMonthly ? plan.monthly_price : plan.yearly_price;

          return (
            <motion.div
              key={plan.id}
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={cn(
                "relative rounded-2xl p-6 border bg-sidebar border-border flex flex-col text-center",
                plan.name.replaceAll("_co", "") === "pro" &&
                  "ring-1 ring-primary/80"
              )}
            >
              <p className="text-sm uppercase tracking-wide font-semibold text-muted-foreground">
                {plan.name.replaceAll("_co", "")}
              </p>

              <p className="mt-6 flex justify-center items-end gap-2">
                <span
                  className={cn(
                    "font-bold tracking-tight",
                    plan.name === "pro" ? "text-4xl" : "text-3xl"
                  )}
                >
                  {formatPrice(price, currency)}
                </span>
                <span className="text-sm text-muted-foreground">
                  /
                  {isMonthly
                    ? t("pricing.duration.month")
                    : t("pricing.duration.year")}
                </span>
              </p>

              <ul className="mt-6 pb-10 text-sm text-start space-y-2">
                {/* Límites numéricos */}
                <li>
                  <IconCheck className="inline mr-2 h-4 w-4 text-primary" />
                  {t("pricing.features.stores", { value: plan.max_stores })}
                </li>

                <li>
                  <IconCheck className="inline mr-2 h-4 w-4 text-primary" />
                  {t("pricing.features.registers", {
                    value: plan.max_cash_registers,
                  })}
                </li>

                <li>
                  <IconCheck className="inline mr-2 h-4 w-4 text-primary" />
                  {t("pricing.features.employees", {
                    value: plan.max_employees,
                  })}
                </li>

                <li>
                  <IconCheck className="inline mr-2 h-4 w-4 text-primary" />
                  {t("pricing.features.categories", {
                    value: plan.max_categories,
                  })}
                </li>

                <li>
                  <IconCheck className="inline mr-2 h-4 w-4 text-primary" />
                  {plan.max_products
                    ? t("pricing.features.products", {
                        value: plan.max_products.toLocaleString(),
                      })
                    : t("pricing.features.products_unlimited")}
                </li>

                <li>
                  <IconCheck className="inline mr-2 h-4 w-4 text-primary" />
                  {plan.max_stock_movements
                    ? t("pricing.features.stockMovements", {
                        value: plan.max_stock_movements,
                      })
                    : t("pricing.features.stockMovements_unlimited")}
                </li>

                <li>
                  <IconCheck className="inline mr-2 h-4 w-4 text-primary" />
                  {plan.max_sales_per_month
                    ? t("pricing.features.sales", {
                        value: plan.max_sales_per_month,
                      })
                    : t("pricing.features.sales_unlimited")}
                </li>

                {/* Features booleanas */}
                {plan.employee_photo && (
                  <li>
                    <IconClock
                      className={cn(
                        "inline mr-2 h-4 w-4",
                        plan.employee_photo
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    />
                    {t("pricing.features.employeePhoto")}
                  </li>
                )}

                {plan.product_image && (
                  <li>
                    <IconClock
                      className={cn(
                        "inline mr-2 h-4 w-4",
                        plan.product_image
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    />
                    {t("pricing.features.productImage")}
                  </li>
                )}

                {plan.employee_cards && (
                  <li>
                    <IconClock
                      className={cn(
                        "inline mr-2 h-4 w-4",
                        plan.employee_cards
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    />
                    {t("pricing.features.employeeCards")}
                  </li>
                )}

                {plan.watermark_free_receipts && (
                  <li>
                    <IconClock
                      className={cn(
                        "inline mr-2 h-4 w-4",
                        plan.watermark_free_receipts
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    />
                    {t("pricing.features.watermarkFreeReceipts")}
                  </li>
                )}
              </ul>

              <button
                onClick={() => handleSelectPlan(plan.name)}
                className={cn(
                  buttonVariants({
                    variant:
                      plan.name.replaceAll("_co", "") === "pro"
                        ? "default"
                        : "outline",
                  }),
                  "mt-auto w-full"
                )}
              >
                {getButtonText(plan.name)}
              </button>

              {isTrialActive && plan.name === "pro" && (
                <p className="mt-2 text-xs text-green-500">
                  {t("pricing.trial.active")}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>
    </Section>
  );
}
