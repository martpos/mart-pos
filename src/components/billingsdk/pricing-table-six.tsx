"use client";

import {
  BarChart3,
  Boxes,
  Building2,
  Camera,
  ClipboardList,
  Crown,
  Gauge,
  Image as ImageIcon,
  LifeBuoy,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { IconCheck } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export interface PlanProps {
  id: string;
  title: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  formattedPrice: string;
  formattedCompareAtPrice?: string;
  periodLabel?: string;
  includes: Array<{
    label: string;
    iconKey?: string;
  }>;
  capacity: string[];
  isFeatured?: boolean;
  isCustom?: boolean;
  isCurrent?: boolean;
  hideButton?: boolean;
  disabled?: boolean;
  buttonText?: string;
  contactHref?: string;
}

export interface PricingTableSixProps {
  plans: PlanProps[];
  onPlanSelect: (planId: string) => void;
}

const gradientFrom = [
  "from-neutral-300/40",
  "from-blue-600/90",
  "from-neutral-300/40",
];

const includeIconPool: LucideIcon[] = [
  LockKeyhole,
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  LifeBuoy,
  Camera,
  ImageIcon,
  ShieldCheck,
  Users,
  Store,
  Gauge,
  ScanLine,
  Crown,
];

const includeIconMap: Record<string, LucideIcon> = {
  pos: ScanLine,
  inventory: Boxes,
  pin: ShieldCheck,
  realtime: Gauge,
  unlimited_sales: BarChart3,
  customers: Users,
  suppliers: Store,
  roles: LockKeyhole,
  reports: BarChart3,
  inventory_history: ClipboardList,
  employee_photos: Camera,
  product_gallery: ImageIcon,
  multi_store: Building2,
  consolidated_reports: BarChart3,
  centralized_control: LockKeyhole,
  audit_logs: ClipboardList,
  priority_support: LifeBuoy,
  crown: Crown,
};

function resolveIncludeIcon(
  iconKey: string | undefined,
  index: number,
): LucideIcon {
  if (iconKey && includeIconMap[iconKey]) {
    return includeIconMap[iconKey];
  }
  return includeIconPool[index % includeIconPool.length];
}

export function PricingTableSix({ plans, onPlanSelect }: PricingTableSixProps) {
  const { t } = useTranslation("app-subscriptions");
  const hasTwoPlans = plans.length === 2;

  return (
    <section className="px-16 py-4">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <h2 className="text-foreground mx-auto max-w-4xl text-4xl leading-tight font-bold tracking-tight">
            {t("plans.hero.title")}
            <span className="block font-light italic">
              {t("plans.hero.subtitle")}
            </span>
          </h2>
        </div>

        <div
          className={`grid gap-6 md:grid-cols-2 lg:gap-7 ${
            hasTwoPlans
              ? "lg:grid-cols-[repeat(2,minmax(0,22rem))] lg:justify-center"
              : "lg:grid-cols-3"
          }`}
        >
          {plans.map((plan, index) => (
            <div
              key={plan.id}
              className={`relative mx-auto w-full max-w-[22rem] rounded-3xl border bg-gradient-to-b p-6 transition-all duration-300 ${
                gradientFrom[index] || gradientFrom[gradientFrom.length - 1]
              } via-primary-foreground/10 to-primary-foreground from-[0%] via-[40%] to-[100%] ${
                plan.isFeatured ? "border-border scale-[1.02]" : "border-border"
              }`}
            >
              {plan.isFeatured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 transform">
                  <div className="bg-primary text-primary-foreground rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap">
                    Recomendado
                  </div>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-foreground text-xl font-bold">
                  {plan.title}
                </h3>
                <p className="text-foreground/85 mt-2 min-h-11 text-sm leading-relaxed">
                  {plan.description}
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline">
                  <motion.span
                    className="text-foreground text-4xl font-bold"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {plan.formattedPrice}
                  </motion.span>
                  {plan.formattedCompareAtPrice && (
                    <span className="text-muted-foreground ml-3 text-sm line-through">
                      {plan.formattedCompareAtPrice}
                    </span>
                  )}
                  <span className="text-muted-foreground ml-2 text-sm">
                    {plan.periodLabel || t("plans.period.default")}
                  </span>
                </div>
              </div>

              {!plan.hideButton && (
                <div className="mb-8">
                  {plan.contactHref ? (
                    <Button
                      asChild
                      className={`h-12 w-full rounded-xl border-0 font-medium transition-all duration-200 hover:cursor-pointer ${
                        plan.isFeatured
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "bg-foreground/80 text-primary-foreground hover:bg-foreground/70"
                      }`}
                    >
                      <a href={plan.contactHref}>
                        {plan.buttonText || t("plans.actions.contactSales")}
                      </a>
                    </Button>
                  ) : (
                    <Button
                      variant={plan.isCurrent ? "outline" : "default"}
                      className={`h-12 w-full rounded-xl border font-medium transition-all duration-200 hover:cursor-pointer ${
                        plan.isFeatured
                          ? plan.isCurrent
                            ? ""
                            : "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                          : plan.isCurrent
                            ? ""
                            : "bg-foreground/80 text-primary-foreground border-primary-foreground hover:bg-foreground/70"
                      }`}
                      onClick={() => onPlanSelect(plan.id)}
                      disabled={plan.disabled}
                    >
                      {plan.buttonText || t("plans.actions.selectPlan")}
                    </Button>
                  )}
                </div>
              )}

              <div>
                <h4 className="text-muted-foreground mb-4 text-sm font-medium">
                  {t("plans.sections.includes")}
                </h4>
                <ul className="space-y-3">
                  {plan.includes.map((item, idx) => {
                    const Icon = resolveIncludeIcon(item.iconKey, idx);
                    return (
                      <li key={idx} className="flex items-start">
                        <Icon className="text-foreground mt-0.5 mr-3 h-4 w-4 flex-shrink-0" />
                        <span className="text-foreground text-sm leading-relaxed">
                          {item.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="my-6 border-t border-border/60" />

              <div>
                <h4 className="text-muted-foreground mb-4 text-sm font-medium">
                  {t("plans.sections.capacity")}
                </h4>
                <ul className="space-y-2">
                  {plan.capacity.map((item, idx) => (
                    <li key={idx} className="flex items-start">
                      <IconCheck className="text-foreground mt-0.5 mr-3 h-4 w-4 flex-shrink-0" />
                      <span className="text-foreground text-sm leading-relaxed">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
