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
          .rpc("get_subscription")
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
      if (isMonthly) {
        router.push(`/signup?plan=${planParam}`);
      } else {
        router.push(`/signup?plan=${planParam}-yearly`);
      }
      return;
    }

    if (subscription?.plan_name?.toLowerCase() === planParam) {
      router.push(`/billing`);
      return;
    }

    if (isMonthly) {
      router.push(`/billing?plan=${planParam}`);
    } else {
      router.push(`/billing?plan=${planParam}-yearly`);
    }
  };

  const pricing = [
    {
      name: "EMPRENDEDOR",
      id: "entrepreneur",
      price: "$9.99",
      period: "month",
      yearlyPrice: "$95.99",
      features: [
        "1 Store",
        "Up to 2 Cash Registers",
        "Up to 3 Employees",
        "Up to 20 Categories",
        "Up to 500 Products",
        "Up to 2,000 Monthly Stock Movements",
        "Up to 5,000 Monthly Sales",
      ],
      featuresSoon: [],
      description: "Para pequeños negocios familiares.",
      isPopular: false,
    },
    {
      name: "PRO",
      id: "pro",
      price: "$19.99",
      period: "month",
      yearlyPrice: "$190.99",
      features: [
        "Up to 2 Stores",
        "Up to 5 Cash Registers per Store",
        "Up to 10 Employees per Store",
        "Up to 100 Categories per Store",
        "Up to 25,000 Products per Store",
        "Unlimited Stock Movements",
        "Unlimited Sales",
      ],
      featuresSoon: [
        "Agregar imagen a un producto",
        "Agregar foto de empleado",
        "Tarjetas de empleados",
        "Cambio rápido de empleado con tarjeta",
      ],
      description: "Ideal para negocios en crecimiento.",
      isPopular: true,
    },
    {
      name: "ENTERPRISE",
      id: "enterprise",
      price: "$49.99",
      period: "month",
      yearlyPrice: "$479.99",
      features: [
        "Up to 5 Stores",
        "Up to 20 Cash Registers per Store",
        "Up to 30 Employees per Store",
        "Up to 250 Categories per Store",
        "Unlimited Products",
        "Unlimited Stock Movements",
        "Unlimited Monthly Sales",
      ],
      featuresSoon: [
        "Agregar imagen a un producto",
        "Agregar foto de empleado",
        "Tarjetas de empleados",
        "Cambio rápido de empleado con tarjeta",
      ],
      description: "Para empresas con múltiples sucursales.",
      isPopular: false,
    },
  ];

  // ⚙️ Determinar el texto dinámico del botón
  const getButtonText = (planId: string) => {
    if (!user) return "Get Started";

    // Si tiene el mismo plan activo
    if (subscription?.plan_name?.toLowerCase() === planId) {
      if (subscription.status === "trialing") return "Manage Trial";
      return "Go to Billing";
    }

    // Si tiene un trial disponible (trial_end === null y plan distinto)
    if (planId === "pro" && !subscription?.trial_end) return "Start Free Trial";

    // Si ya tuvo trial o está en plan activo
    if (planId === "pro" && subscription?.trial_end) return "Upgrade Plan";

    return "Upgrade Plan";
  };

  // 🧠 Determinar si está en trial activo
  const isTrialActive =
    subscription?.trial_start &&
    subscription?.trial_end &&
    new Date(subscription.trial_end) > new Date();

  return (
    <Section title="Pricing" subtitle="Choose the plan that's right for you">
      {/* 💰 Toggle mensual/anual */}
      <div className="flex justify-center mb-10">
        <span className="mr-2">Monthly</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <Label>
            <Switch checked={!isMonthly} onCheckedChange={handleToggle} />
          </Label>
        </label>
        <span className="ml-2">Yearly</span>
      </div>

      {/* 🧱 Cards de planes */}
      <div className="grid grid-cols-1 md:grid-cols-3 sm:2 gap-4">
        {pricing.map((plan, index) => (
          <motion.div
            key={index}
            initial={{ y: 50, opacity: 1 }}
            whileInView={
              isDesktop
                ? {
                    y: 0,
                    opacity: 1,
                    x:
                      index === pricing.length - 1 ? -30 : index === 0 ? 30 : 0,
                    scale:
                      index === 0 || index === pricing.length - 1 ? 0.94 : 1.0,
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
              index === 0 || index === pricing.length - 1
                ? "z-0 transform translate-x-0 translate-y-0 -translate-z-[50px] rotate-y-[10deg]"
                : "z-10",
              index === 0 && "origin-right",
              index === pricing.length - 1 && "origin-left",
              plan.isPopular && "md:shadow-sm"
            )}
          >
            <div>
              <p className="text-base font-semibold text-muted-foreground">
                {plan.name}
              </p>
              <p className="mt-6 flex items-center justify-center gap-x-2">
                <span className="text-5xl font-bold tracking-tight text-foreground">
                  {isMonthly ? plan.price : plan.yearlyPrice}
                </span>
                <span className="text-sm font-semibold leading-6 tracking-wide text-muted-foreground">
                  / {isMonthly ? plan.period : "year"}
                </span>
              </p>

              <p className="text-xs leading-5 text-muted-foreground">
                {isMonthly ? "billed monthly" : "billed annually"}
              </p>

              <ul className="mt-5 gap-2 flex flex-col">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center">
                    <Check className="mr-2 h-4 w-4 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
                {plan.featuresSoon.map((feature, idx) => (
                  <li key={idx} className="flex items-center">
                    <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <hr className="w-full my-4" />

              <button
                onClick={() => handleSelectPlan(plan.id)}
                className={cn(
                  buttonVariants({
                    variant: plan.isPopular ? "default" : "outline",
                  }),
                  "w-full mt-4"
                )}
              >
                {getButtonText(plan.id)}
              </button>

              {isTrialActive && plan.id === "pro" && (
                <p className="mt-2 text-xs text-green-500">
                  Your free trial is currently active.
                </p>
              )}

              <p className="mt-6 text-xs leading-5 text-muted-foreground">
                {plan.description}
              </p>
            </div>

            {plan.isPopular && (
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
        ))}
      </div>
    </Section>
  );
}
