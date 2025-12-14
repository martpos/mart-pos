"use client";

import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import useWindowSize from "@/lib/hooks/use-window-size";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { IconCheck, IconClock } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BorderBeam } from "../ui/border-beam";
import type { User } from "@supabase/supabase-js";
import { getPlans } from "@/lib/getPlans";
import { useTranslation } from "react-i18next";
import Link from "next/link";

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
}

export default function PricingSection({
  billing,
  isSection = true,
}: PricingSectionProps) {
  const isMonthly = billing === "monthly";

  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(
    null
  );

  const { isDesktop } = useWindowSize();
  const supabase = createClient();
  const router = useRouter();
  const { t, i18n } = useTranslation("landing");
  const locale = i18n.language;

  useEffect(() => {
    const fetchUserAndPlan = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);

      if (data.user) {
        const { data: subData, error } = await supabase
          .rpc("get_subscription", {
            use_test_mode: process.env.SUPABASE_TEST_MODE || false,
          })
          .select("*")
          .single();

        if (!error && subData) {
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

  const handleSelectPlan = async (planName: string) => {
    const planParam = planName.toLowerCase();

    if (!user) {
      router.push(
        isMonthly
          ? `/signup?plan=${planParam}`
          : `/signup?plan=${planParam}-yearly`
      );
      return;
    }

    if (subscription?.plan_name?.toLowerCase() === planParam) {
      router.push(`/billing`);
      return;
    }

    router.push(
      isMonthly
        ? `/billing?plan=${planParam}`
        : `/billing?plan=${planParam}-yearly`
    );
  };

  const isColombia = locale === "es-CO";

  const plans = getPlans()
    .filter((p) => p.name !== "free")
    .filter((p) =>
      isColombia ? p.name.endsWith("_co") : !p.name.endsWith("_co")
    );

  const getButtonText = (planId: string) => {
    if (!user) return t("pricing.buttons.getStarted");

    if (subscription?.plan_name?.toLowerCase() === planId) {
      return subscription.status === "trialing"
        ? t("pricing.buttons.manageTrial")
        : t("pricing.buttons.goToBilling");
    }

    if (planId === "pro" && !subscription?.trial_end)
      return t("pricing.buttons.startTrial");

    return t("pricing.buttons.upgrade");
  };

  const isTrialActive =
    subscription?.trial_start &&
    subscription?.trial_end &&
    new Date(subscription.trial_end) > new Date();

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
      <div className="grid grid-cols-1 md:grid-cols-3 sm:2 gap-4">
        {plans.map((plan, index) => {
          const yearlyPrice = plan.yearly_price;
          const monthlyEquivalent = yearlyPrice / 12;
          const currency = plan.name.endsWith("_co") ? "COP" : "USD";
          const isPremiumYearly =
            plan.name.replaceAll("_co", "") === "premium" && !isMonthly;

          return (
            <motion.div
              key={plan.id}
              initial={{ y: 50, opacity: 1 }}
              whileInView={
                isDesktop
                  ? {
                      y: 0,
                      opacity: 1,
                      x:
                        index === plans.length - 1 ? -30 : index === 0 ? 30 : 0,
                      scale:
                        index === 0 || index === plans.length - 1 ? 0.94 : 1.0,
                    }
                  : {}
              }
              viewport={{ once: true }}
              transition={{
                duration: 1.6,
                type: "spring",
                stiffness: 100,
                damping: 30,
                delay: 0.4,
                opacity: { duration: 0.5 },
              }}
              className={cn(
                `rounded-2xl p-6 border bg-sidebar border-border text-center lg:flex lg:flex-col lg:justify-center relative`,
                index === 0 || index === plans.length - 1
                  ? "z-0 transform translate-x-0 translate-y-0 -translate-z-[50px] rotate-y-[10deg]"
                  : "z-10",
                index === 0 && "origin-right",
                index === plans.length - 1 && "origin-left",
                plan.name === "pro" && "md:shadow-sm"
              )}
            >
              <div>
                <p className="text-base uppercase font-semibold text-muted-foreground">
                  {plan.name.replaceAll("_co", "")}
                </p>

                {/* 💰 Precio principal */}
                <p className="mt-6 flex items-center justify-center gap-x-2">
                  <span className="text-3xl font-bold tracking-tight text-foreground">
                    {isPremiumYearly
                      ? "—"
                      : isMonthly
                        ? formatPrice(plan.monthly_price, currency)
                        : formatPrice(plan.yearly_price, currency)}
                  </span>

                  <span className="text-sm font-semibold leading-6 tracking-wide text-muted-foreground">
                    /{" "}
                    {isMonthly
                      ? t("pricing.duration.month")
                      : t("pricing.duration.year")}
                  </span>
                </p>

                {!isMonthly && !isPremiumYearly && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("pricing.duration.monthlyEquivalent", {
                      value: formatPrice(monthlyEquivalent, currency),
                    })}
                  </p>
                )}

                {/* 📌 Billed */}
                <p className="text-xs leading-5 text-muted-foreground mt-1">
                  {isMonthly
                    ? t("pricing.billing.monthly")
                    : t("pricing.billing.annually")}
                </p>

                {/* Lista de features */}
                <ul className="mt-5 gap-2 text-start flex flex-col text-sm">
                  <li>
                    <IconCheck className="inline mr-2 h-4 w-4 text-primary" />
                    {t("pricing.features.stores", {
                      value: plan.max_stores,
                    })}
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
                          value: plan.max_products,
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

                  {/* 🎨 Features visuales */}
                  {plan.employee_photo && (
                    <li>
                      <IconClock className="inline mr-2 h-4 w-4 text-muted-foreground" />
                      {t("pricing.features.employeePhoto")}
                    </li>
                  )}

                  {plan.product_image && (
                    <li>
                      <IconClock className="inline mr-2 h-4 w-4 text-muted-foreground" />
                      {t("pricing.features.productImage")}
                    </li>
                  )}

                  {plan.employee_cards && (
                    <li>
                      <IconClock className="inline mr-2 h-4 w-4 text-muted-foreground" />
                      {t("pricing.features.employeeCards")}
                    </li>
                  )}

                  {plan.watermark_free_receipts && (
                    <li>
                      <IconClock className="inline mr-2 h-4 w-4 text-muted-foreground" />
                      {t("pricing.features.watermarkFreeReceipts")}
                    </li>
                  )}
                </ul>

                <hr className="w-full my-4" />

                {isPremiumYearly ? (
                  <Link
                    href="/contact"
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "w-full mt-4 bg-primary text-white"
                    )}
                  >
                    {t("pricing.buttons.contactUs")}
                  </Link>
                ) : (
                  <button
                    onClick={() => handleSelectPlan(plan.name)}
                    className={cn(
                      buttonVariants({
                        variant: plan.name === "pro" ? "default" : "outline",
                      }),
                      "w-full mt-4"
                    )}
                  >
                    {getButtonText(plan.name)}
                  </button>
                )}

                {isTrialActive && plan.name === "pro" && (
                  <p className="mt-2 text-xs text-green-500">
                    {t("pricing.trial.active")}
                  </p>
                )}

                <p className="mt-6 text-xs leading-5 text-muted-foreground">
                  {plan.description}
                </p>
              </div>

              {plan.name === "pro" && (
                <>
                  <BorderBeam
                    duration={12}
                    size={500}
                    className="from-transparent via-red-500/59 to-transparent"
                  />
                  <BorderBeam
                    duration={12}
                    size={1500}
                    className="from-transparent via-blue-500/50 to-transparent"
                  />
                  <BorderBeam
                    duration={12}
                    size={500}
                    className="from-transparent via-yellow-500/50 to-transparent"
                  />
                </>
              )}
            </motion.div>
          );
        })}
      </div>
    </Section>
  );
}
