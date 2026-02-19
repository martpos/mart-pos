"use client";

import {
  PricingTableSix,
  type PlanProps,
} from "@/components/billingsdk/pricing-table-six";
import {
  useBillingSubscriptionQuery,
  useBillingTiersQuery,
} from "@/hooks/use-billing-data";
import { useUserBusinessStatus } from "@/pos/hooks/use-user-business-status";
import { useEffect, useMemo, useState } from "react";
import { createPlanCheckoutSession } from "../actions";

interface SubscriptionPlansContentProps {
  country: string | null;
  lang: string;
}

const PLAN_COPY: Record<
  string,
  {
    subtitle: string;
    cta: string;
    includes?: Array<{
      label: string;
      iconKey?: string;
    }>;
  }
> = {
  starter: {
    subtitle:
      "Empieza con lo esencial para validar tu operación en una sola tienda.",
    cta: "Empezar gratis",
    includes: [
      { label: "Punto de venta completo", iconKey: "pos" },
      { label: "Control básico de inventario", iconKey: "inventory" },
      { label: "Acceso por PIN de empleado", iconKey: "pin" },
      {
        label: "Ventas y movimientos registrados en tiempo real",
        iconKey: "realtime",
      },
    ],
  },

  business: {
    subtitle:
      "El plan recomendado para operar sin límites y con control total del equipo.",
    cta: "Elegir Business",
    includes: [
      { label: "Ventas ilimitadas", iconKey: "unlimited_sales" },
      { label: "Gestión de clientes", iconKey: "customers" },
      { label: "Gestión de proveedores", iconKey: "suppliers" },
      { label: "Roles y permisos por empleado", iconKey: "roles" },
      { label: "Reportes de ventas y rendimiento", iconKey: "reports" },
      {
        label: "Historial completo de inventario",
        iconKey: "inventory_history",
      },
      { label: "Fotos de empleados", iconKey: "employee_photos" },
      { label: "Galería de imágenes de productos", iconKey: "product_gallery" },
    ],
  },

  enterprise: {
    subtitle:
      "Infraestructura para múltiples tiendas con control central y mayor seguridad.",
    cta: "Contactar ventas",
    includes: [
      { label: "Todo lo del plan Business, más:", iconKey: "crown" },
      { label: "Ventas ilimitadas", iconKey: "unlimited_sales" },
      { label: "Panel de control multi-tienda", iconKey: "multi_store" },
      {
        label: "Reportes consolidados por sucursal",
        iconKey: "consolidated_reports",
      },
      {
        label: "Gestión centralizada de clientes y proveedores",
        iconKey: "centralized_control",
      },
      { label: "Auditoría y registros de actividad", iconKey: "audit_logs" },
      { label: "Soporte prioritario", iconKey: "priority_support" },
      { label: "Fotos de empleados", iconKey: "employee_photos" },
      { label: "Galería de imágenes de productos", iconKey: "product_gallery" },
    ],
  },
};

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
): Array<{ label: string; iconKey?: string }> {
  const copyIncludes = PLAN_COPY[tierCode]?.includes;
  if (copyIncludes?.length) return copyIncludes;

  const items: Array<{ label: string; iconKey?: string }> = [
    { label: "Operación de ventas", iconKey: "pos" },
    { label: "Inventario básico", iconKey: "inventory" },
    { label: "Reportes esenciales", iconKey: "reports" },
  ];
  const featureLabels: Record<string, string> = {
    employee_photos: "Employee photos",
    product_image_gallery: "Product image gallery",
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

function getCapacityItems(entitlements: Record<string, unknown>): string[] {
  const limits = (entitlements.limits || {}) as Record<string, unknown>;
  const labels: Record<string, string> = {
    stores: "Stores",
    employees: "Employees",
    registers: "Registers",
    products: "Products",
    categories: "Categories",
    sales_per_month: "Sales",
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
          ? "Unlimited"
          : "-";
    return `${labels[key]} ${parsed}`;
  });
}

export function SubscriptionPlansContent({
  country,
  lang,
}: SubscriptionPlansContentProps) {
  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);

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
    return (tiers || [])
      .filter((tier) => tier.code.toLowerCase() !== "starter")
      .map((tier) => {
        const tierCode = tier.code.toLowerCase();
        const planCopy = PLAN_COPY[tierCode];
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
        (!stripePriceId ||
          !employeeId ||
          isCurrent ||
          hasLockedPaidPlan ||
          Boolean(processingPlanId));

        return {
          id: tier.id,
          title: formatTierName(tier.name || tier.code),
          description: planCopy?.subtitle || tier.description || "",
          monthlyPrice,
          yearlyPrice,
          formattedPrice: formatMoney(resolvedFinalPrice, currency),
          formattedCompareAtPrice:
            promoPrice !== null && resolvedListPrice > resolvedFinalPrice
              ? formatMoney(resolvedListPrice, currency)
              : undefined,
          periodLabel: tier.billing_interval === "year" ? "año" : "mes",
          includes: getIncludedItems(tierCode, entitlements),
          capacity: getCapacityItems(entitlements),
          isFeatured: tierCode === "business",
          isCustom: isEnterprise,
          isCurrent,
          hideButton: false,
          disabled,
        buttonText:
          isEnterprise
            ? "Próximamente"
            : processingPlanId === tier.id
            ? "Redirecting..."
            : isCurrent
              ? "Plan activo"
              : hasLockedPaidPlan
                ? "Plan bloqueado"
                : planCopy?.cta || "Elegir plan",
        contactHref: undefined,
      };
      });
  }, [
    tiers,
    subscriptionData?.tier.code,
    employeeId,
    hasUnfinishedPaidSubscription,
    processingPlanId,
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
      await createPlanCheckoutSession(formData);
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
        {error.message}
      </div>
    );
  }

  return <PricingTableSix plans={plans} onPlanSelect={handlePlanSelect} />;
}
