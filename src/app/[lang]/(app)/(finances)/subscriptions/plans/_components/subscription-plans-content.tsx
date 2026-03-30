"use client";

import {
  PricingTableSix,
  type PlanProps,
} from "@/components/billingsdk/pricing-table-six";
import {
  useBillingSubscriptionQuery,
  useBillingTiersQuery,
} from "@/hooks/use-billing-data";
import { useUserBusinessStatus } from "@/hooks/pos/use-user-business-status";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { createPlanCheckoutSession } from "../actions";

interface SubscriptionPlansContentProps {
  country: string | null;
  lang: string;
}

type PlanCopyMap = Record<
  string,
  {
    subtitle: string;
    cta: string;
    includes?: Array<{
      label: string;
      iconKey?: string;
    }>;
  }
>;

const formatTierName = (value: string) =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^\w/, (char) => char.toUpperCase());

const formatFieldName = (value: string) =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^\w/, (char) => char.toUpperCase());

function getPriceValue(price: Record<string, unknown> | null, yearly: boolean) {
  if (!price) return null;
  const candidates = yearly
    ? ["yearly", "annual", "year", "amount_yearly", "yearly_price"]
    : ["monthly", "month", "amount_monthly", "monthly_price"];
  for (const key of candidates) {
    const value = price[key];
    if (typeof value === "number") return value;
  }
  return null;
}

function getNumeric(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function formatMoney(amount: number, currency: string) {
  const hasDecimals = !Number.isInteger(amount);
  return new Intl.NumberFormat(currency === "COP" ? "es-CO" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount);
}

function getIncludedItems(
  tierCode: string,
  entitlements: Record<string, unknown>,
  t: (key: string) => string,
  planCopyByCode: PlanCopyMap,
): Array<{ label: string; iconKey?: string }> {
  const copyIncludes = planCopyByCode[tierCode]?.includes;
  if (copyIncludes?.length) return copyIncludes;

  const items: Array<{ label: string; iconKey?: string }> = [
    { label: t("plans.fallback.salesOperation"), iconKey: "pos" },
    { label: t("plans.fallback.basicInventory"), iconKey: "inventory" },
    { label: t("plans.fallback.coreReports"), iconKey: "reports" },
  ];
  const featureLabels: Record<string, string> = {
    employee_photos: t("plans.fallback.employeePhotos"),
    product_image_gallery: t("plans.fallback.productImageGallery"),
  };

  const features = entitlements.features as Record<string, unknown> | undefined;
  if (features && typeof features === "object") {
    Object.entries(features).forEach(([key, value]) => {
      if (value === true) {
        items.push({
          label: featureLabels[key] || formatFieldName(key),
          iconKey: key,
        });
      }
    });
  }

  const deduped = Array.from(
    new Map(items.map((item) => [item.label, item])).values(),
  );
  return deduped.slice(0, 6);
}

function getCapacityItems(
  entitlements: Record<string, unknown>,
  t: (key: string) => string,
): string[] {
  const limits = (entitlements.limits || {}) as Record<string, unknown>;
  const labels: Record<string, string> = {
    stores: t("plans.capacityLabels.stores"),
    employees: t("plans.capacityLabels.employees"),
    registers: t("plans.capacityLabels.registers"),
    products: t("plans.capacityLabels.products"),
    categories: t("plans.capacityLabels.categories"),
    sales_per_month: t("plans.capacityLabels.sales"),
  };
  const order = [
    "stores",
    "employees",
    "registers",
    "products",
    "categories",
    "sales_per_month",
  ];

  return order.map((key) => {
    const value = limits[key];
    const parsed =
      typeof value === "number"
        ? value.toLocaleString()
        : value === null
          ? t("usage.unlimited")
          : "-";
    return `${labels[key]} ${parsed}`;
  });
}

export function SubscriptionPlansContent({
  country,
  lang,
}: SubscriptionPlansContentProps) {
  const { t } = useTranslation("app-subscriptions");
  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);
  const planCopyByCode = useMemo<PlanCopyMap>(
    () => ({
      starter: {
        subtitle: t("plans.copy.starter.subtitle"),
        cta: t("plans.copy.starter.cta"),
        includes: [
          { label: t("plans.copy.starter.includes.pos"), iconKey: "pos" },
          {
            label: t("plans.copy.starter.includes.inventory"),
            iconKey: "inventory",
          },
          { label: t("plans.copy.starter.includes.pin"), iconKey: "pin" },
          {
            label: t("plans.copy.starter.includes.realtime"),
            iconKey: "realtime",
          },
        ],
      },
      business: {
        subtitle: t("plans.copy.business.subtitle"),
        cta: t("plans.copy.business.cta"),
        includes: [
          {
            label: t("plans.copy.business.includes.unlimitedSales"),
            iconKey: "unlimited_sales",
          },
          {
            label: t("plans.copy.business.includes.customers"),
            iconKey: "customers",
          },
          {
            label: t("plans.copy.business.includes.suppliers"),
            iconKey: "suppliers",
          },
          { label: t("plans.copy.business.includes.roles"), iconKey: "roles" },
          {
            label: t("plans.copy.business.includes.reports"),
            iconKey: "reports",
          },
          {
            label: t("plans.copy.business.includes.inventoryHistory"),
            iconKey: "inventory_history",
          },
          {
            label: t("plans.copy.business.includes.employeePhotos"),
            iconKey: "employee_photos",
          },
          {
            label: t("plans.copy.business.includes.productGallery"),
            iconKey: "product_gallery",
          },
        ],
      },
      enterprise: {
        subtitle: t("plans.copy.enterprise.subtitle"),
        cta: t("plans.copy.enterprise.cta"),
        includes: [
          {
            label: t("plans.copy.enterprise.includes.businessPlus"),
            iconKey: "crown",
          },
          {
            label: t("plans.copy.enterprise.includes.unlimitedSales"),
            iconKey: "unlimited_sales",
          },
          {
            label: t("plans.copy.enterprise.includes.multiStore"),
            iconKey: "multi_store",
          },
          {
            label: t("plans.copy.enterprise.includes.branchReports"),
            iconKey: "consolidated_reports",
          },
          {
            label: t("plans.copy.enterprise.includes.centralizedControl"),
            iconKey: "centralized_control",
          },
          {
            label: t("plans.copy.enterprise.includes.auditLogs"),
            iconKey: "audit_logs",
          },
          {
            label: t("plans.copy.enterprise.includes.prioritySupport"),
            iconKey: "priority_support",
          },
          {
            label: t("plans.copy.enterprise.includes.employeePhotos"),
            iconKey: "employee_photos",
          },
          {
            label: t("plans.copy.enterprise.includes.productGallery"),
            iconKey: "product_gallery",
          },
        ],
      },
    }),
    [t],
  );

  const employeeId = useUserBusinessStatus((state) => state.employee_id);
  const isLoaded = useUserBusinessStatus((state) => state.isLoaded);
  const hasHydrated = useUserBusinessStatus((state) => state._hasHydrated);
  const fetchStatus = useUserBusinessStatus((state) => state.fetchStatus);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const normalizedCountry = useMemo(() => {
    const value = (country || "US").toUpperCase();
    return value === "CO" ? "CO" : "US";
  }, [country]);

  const { data: subscriptionData } = useBillingSubscriptionQuery(
    hasHydrated && isLoaded ? employeeId : null,
  );
  const {
    data: tiers,
    isLoading,
    error,
  } = useBillingTiersQuery(normalizedCountry);

  const paidTierCodes = new Set(["business", "enterprise"]);
  const currentTierCode = subscriptionData?.tier.code?.toLowerCase() ?? "";
  const isOnPaidTier = paidTierCodes.has(currentTierCode);
  const subscriptionId = subscriptionData?.subscription?.id;
  const currentPeriodEnd = subscriptionData?.subscription?.current_period_end
    ? new Date(subscriptionData.subscription.current_period_end)
    : null;
  const hasUnfinishedPaidSubscription = isOnPaidTier
    ? currentPeriodEnd
      ? currentPeriodEnd.getTime() > Date.now()
      : Boolean(subscriptionId)
    : false;

  const actionByPlanId = useMemo(() => {
    const map = new Map<
      string,
      {
        priceId: string | null;
        enterprise: boolean;
        isCurrent: boolean;
      }
    >();
    for (const tier of tiers || []) {
      map.set(tier.id, {
        priceId: tier.stripe?.price_id ?? null,
        enterprise: tier.code.toLowerCase() === "enterprise",
        isCurrent: tier.code === subscriptionData?.tier.code,
      });
    }
    return map;
  }, [tiers, subscriptionData?.tier.code]);

  const plans = useMemo<PlanProps[]>(() => {
    return (tiers || []).map((tier) => {
      const tierCode = tier.code.toLowerCase();
      const planCopy = planCopyByCode[tierCode];
      const rawPrice = (tier.price || {}) as Record<string, unknown>;
      const listPrice = getNumeric(rawPrice.list);
      const promoPrice = getNumeric(rawPrice.promo);
      const currency =
        typeof rawPrice.currency === "string" ? rawPrice.currency : "USD";
      const promoPct = getNumeric(rawPrice.promo_pct);
      const baseResolvedPrice =
        getPriceValue(tier.price, true) ??
        getPriceValue(tier.price, false) ??
        0;
      const resolvedListPrice = listPrice ?? baseResolvedPrice;
      const resolvedFinalPrice = promoPrice ?? resolvedListPrice;
      const monthlyPrice = resolvedListPrice;
      const yearlyPrice = resolvedFinalPrice;
      const entitlements = tier.entitlements || {};
      const isEnterprise = tierCode === "enterprise";
      const isCurrent = tier.code === subscriptionData?.tier.code;
      const stripePriceId = tier.stripe?.price_id ?? null;
      const hasLockedPaidPlan =
        hasUnfinishedPaidSubscription && !isCurrent && !isEnterprise;
      const disabled =
        isEnterprise ||
        !stripePriceId ||
        !employeeId ||
        isCurrent ||
        hasLockedPaidPlan ||
        Boolean(processingPlanId);

      return {
        id: tier.id,
        title:
          tierCode === "starter"
            ? t("plans.tierNames.starter")
            : tierCode === "business"
              ? t("plans.tierNames.business")
              : tierCode === "enterprise"
                ? t("plans.tierNames.enterprise")
                : formatTierName(tier.name || tier.code),
        description: planCopy?.subtitle || tier.description || "",
        monthlyPrice,
        yearlyPrice,
        formattedPrice: formatMoney(resolvedFinalPrice, currency),
        formattedCompareAtPrice:
          promoPrice !== null && resolvedListPrice > resolvedFinalPrice
            ? formatMoney(resolvedListPrice, currency)
            : undefined,
        periodLabel:
          tier.billing_interval === "year"
            ? t("plans.period.year")
            : t("plans.period.month"),
        includes: getIncludedItems(tierCode, entitlements, t, planCopyByCode),
        capacity: getCapacityItems(entitlements, t),
        isFeatured: tierCode === "business",
        isCustom: isEnterprise,
        isCurrent,
        hideButton: false,
        disabled,
        buttonText: isEnterprise
          ? t("plans.actions.comingSoon")
          : processingPlanId === tier.id
            ? t("plans.actions.redirecting")
            : isCurrent
              ? t("plans.actions.activePlan")
              : hasLockedPaidPlan
                ? t("plans.actions.lockedPlan")
                : planCopy?.cta || t("plans.actions.selectPlan"),
        contactHref: undefined,
      };
    });
  }, [
    tiers,
    subscriptionData?.tier.code,
    employeeId,
    hasUnfinishedPaidSubscription,
    processingPlanId,
    planCopyByCode,
    t,
  ]);

  const handlePlanSelect = async (planId: string) => {
    const action = actionByPlanId.get(planId);
    if (!action || action.enterprise) return;
    if (!action.priceId || !employeeId || processingPlanId || action.isCurrent)
      return;

    setProcessingPlanId(planId);
    try {
      const formData = new FormData();
      formData.append("priceId", action.priceId);
      formData.append("lang", lang);
      formData.append("employeeId", employeeId);
      formData.append("allowPromotionCodes", "true");
      await createPlanCheckoutSession(formData);
    } catch (error) {
      console.error("[billing][checkout] failed", {
        planId,
        priceId: action.priceId,
        employeeId,
        error,
      });
      toast.error(
        error instanceof Error ? error.message : t("plans.errors.loadFailed"),
      );
    } finally {
      setProcessingPlanId(null);
    }
  };

  if (isLoading) {
    return <div className="h-32 rounded-xl border bg-card/40 animate-pulse" />;
  }

  if (error) {
    return (
      <div className="rounded-md border p-3 text-sm text-muted-foreground">
        {error.message || t("plans.errors.loadFailed")}
      </div>
    );
  }

  return (
    <div className="pb-8">
      <PricingTableSix plans={plans} onPlanSelect={handlePlanSelect} />
    </div>
  );
}
