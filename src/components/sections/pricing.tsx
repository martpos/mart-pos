"use client";

import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import useWindowSize from "@/lib/hooks/use-window-size";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BorderBeam } from "../ui/border-beam";
import type { User } from "@supabase/supabase-js";
import { useQueryState } from "nuqs";
import { getPlans } from "@/lib/getPlans";

interface SubscriptionData {
  plan_name: string;
  status: string;
  trial_start: string | null;
  trial_end: string | null;
}

export default function PricingSection() {
  const [isMonthly, setIsMonthly] = useQueryState("monthly");
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(
    null
  );
  const { isDesktop } = useWindowSize();
  const supabase = createClient();
  const router = useRouter();

  const handleToggle = () => setIsMonthly(isMonthly === "true" ? null : "true");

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

  const plans = getPlans().filter((p) => p.name !== "free");

  const getButtonText = (planId: string) => {
    if (!user) return "Get Started";

    if (subscription?.plan_name?.toLowerCase() === planId) {
      return subscription.status === "trialing"
        ? "Manage Trial"
        : "Go to Billing";
    }

    if (planId === "pro" && !subscription?.trial_end) return "Start Free Trial";
    if (planId === "pro" && subscription?.trial_end) return "Upgrade Plan";

    return "Upgrade Plan";
  };

  const isTrialActive =
    subscription?.trial_start &&
    subscription?.trial_end &&
    new Date(subscription.trial_end) > new Date();

  return (
    <Section title="Pricing" subtitle="Choose the plan that's right for you">
      <div className="flex justify-center mb-10">
        <span className="mr-2">Monthly</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <Label>
            <Switch checked={!isMonthly} onCheckedChange={handleToggle} />
          </Label>
        </label>
        <span className="ml-2">Yearly 20% OFF</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 sm:2 gap-4">
        {plans.map((plan, index) => {
          const yearlyPrice = parseFloat(plan.yearly_price);
          const monthlyEquivalent = (yearlyPrice / 12).toFixed(2);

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
                <p className="text-base font-semibold text-muted-foreground">
                  {plan.name.toUpperCase()}
                </p>

                {/* 💰 Precio principal */}
                <p className="mt-6 flex items-center justify-center gap-x-2">
                  <span className="text-5xl font-bold tracking-tight text-foreground">
                    {isMonthly
                      ? `$${plan.monthly_price}`
                      : `$${plan.yearly_price}`}
                  </span>
                  <span className="text-sm font-semibold leading-6 tracking-wide text-muted-foreground">
                    / {isMonthly ? "month" : "year"}
                  </span>
                </p>

                {/* 🧮 Mostrar precio equivalente mensual si es anual */}
                {!isMonthly && (
                  <p className="text-xs text-muted-foreground mt-1">
                    ≈ ${monthlyEquivalent} / month
                  </p>
                )}

                <p className="text-xs leading-5 text-muted-foreground mt-1">
                  {isMonthly ? "billed monthly" : "billed annually"}
                </p>

                {/* Lista de features */}
                <ul className="mt-5 gap-2 text-start flex flex-col text-sm">
                  <li>
                    <Check className="inline mr-2 h-4 w-4 text-primary" />
                    Up to {plan.max_stores} Stores
                  </li>
                  <li>
                    <Check className="inline mr-2 h-4 w-4 text-primary" />
                    Up to {plan.max_cash_registers} Cash Registers
                  </li>
                  <li>
                    <Check className="inline mr-2 h-4 w-4 text-primary" />
                    Up to {plan.max_employees} Employees
                  </li>
                  <li>
                    <Check className="inline mr-2 h-4 w-4 text-primary" />
                    Up to {plan.max_categories} Categories
                  </li>
                  <li>
                    <Check className="inline mr-2 h-4 w-4 text-primary" />
                    {plan.max_products
                      ? `Up to ${plan.max_products} Products`
                      : "Unlimited Products"}
                  </li>
                  <li>
                    <Check className="inline mr-2 h-4 w-4 text-primary" />
                    {plan.max_stock_movements
                      ? `Up to ${plan.max_stock_movements} Stock Movements`
                      : "Unlimited Stock Movements"}
                  </li>
                  <li>
                    <Check className="inline mr-2 h-4 w-4 text-primary" />
                    {plan.max_sales_per_month
                      ? `Up to ${plan.max_sales_per_month} Sales / Month`
                      : "Unlimited Sales"}
                  </li>

                  {/* 🎨 Features visuales */}
                  {plan.employee_photo && (
                    <li>
                      <Clock className="inline mr-2 h-4 w-4 text-muted-foreground" />
                      Employee photo upload
                    </li>
                  )}
                  {plan.product_image && (
                    <li>
                      <Clock className="inline mr-2 h-4 w-4 text-muted-foreground" />
                      Product image gallery
                    </li>
                  )}
                  {plan.employee_cards && (
                    <li>
                      <Clock className="inline mr-2 h-4 w-4 text-muted-foreground" />
                      Employee ID cards (QR)
                    </li>
                  )}
                  {plan.watermark_free_receipts && (
                    <li>
                      <Clock className="inline mr-2 h-4 w-4 text-muted-foreground" />
                      Receipts without watermark
                    </li>
                  )}
                </ul>

                <hr className="w-full my-4" />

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

                {isTrialActive && plan.name === "pro" && (
                  <p className="mt-2 text-xs text-green-500">
                    Your free trial is currently active.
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
