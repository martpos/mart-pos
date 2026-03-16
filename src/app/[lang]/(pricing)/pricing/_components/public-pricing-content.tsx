import Link from "next/link";
import { CheckCircleIcon, StarIcon } from "lucide-react";

import {
  getBillingTiersAction,
  getMySubscriptionAction,
} from "@/actions/billing-rpc";
import { checkUserBusinessStatusAction } from "@/actions/business/check-user-business-status";
import { Button } from "@/components/ui/button";
import initTranslations from "@/i18n";
import { createServer } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { createPlanCheckoutSession } from "@/app/[lang]/(app)/(finances)/subscriptions/plans/actions";

type PlanCopyMap = Record<
  string,
  {
    subtitle: string;
    cta: string;
    includes?: string[];
  }
>;

type PublicPlan = {
  id: string;
  name: string;
  info: string;
  price: number;
  compareAtPrice?: number;
  currency: string;
  features: string[];
  highlighted?: boolean;
  disabled?: boolean;
  isCurrent?: boolean;
  isEnterprise?: boolean;
  buttonText: string;
  priceId: string | null;
};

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

function formatTierName(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^\w/, (char) => char.toUpperCase());
}

function getIncludedItems(
  tierCode: string,
  entitlements: Record<string, unknown>,
  t: (key: string) => string,
  planCopyByCode: PlanCopyMap,
) {
  const copyIncludes = planCopyByCode[tierCode]?.includes;
  if (copyIncludes?.length) return copyIncludes;

  const items = [
    t("plans.fallback.salesOperation"),
    t("plans.fallback.basicInventory"),
    t("plans.fallback.coreReports"),
  ];
  const featureLabels: Record<string, string> = {
    employee_photos: t("plans.fallback.employeePhotos"),
    product_image_gallery: t("plans.fallback.productImageGallery"),
  };

  const features = entitlements.features as Record<string, unknown> | undefined;
  if (features && typeof features === "object") {
    Object.entries(features).forEach(([key, value]) => {
      if (value === true) {
        items.push(featureLabels[key] || formatTierName(key));
      }
    });
  }

  return Array.from(new Set(items)).slice(0, 8);
}

function resolveCountry(country: string | null) {
  const value = (country || "US").toUpperCase();
  return value === "CO" ? "CO" : "US";
}

function getDiscountPercentage(price: number, compareAtPrice?: number) {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(currency === "COP" ? "es-CO" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "COP" ? 0 : 0,
    maximumFractionDigits: currency === "COP" ? 0 : 0,
  }).format(amount);
}

export async function PublicPricingContent({
  country,
  lang,
}: {
  country: string | null;
  lang: string;
}) {
  const { t } = await initTranslations(lang, ["app-subscriptions"]);
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const normalizedCountry = resolveCountry(country);
  const { data: businessStatus } = await checkUserBusinessStatusAction();
  const employeeId = businessStatus?.employee_id || null;
  const { data: subscriptionData } = employeeId
    ? await getMySubscriptionAction(employeeId)
    : { data: null };
  const { data: tiers, error } = await getBillingTiersAction(normalizedCountry);

  const planCopyByCode: PlanCopyMap = {
    starter: {
      subtitle: t("plans.copy.starter.subtitle"),
      cta: t("plans.copy.starter.cta"),
      includes: [
        t("plans.copy.starter.includes.pos"),
        t("plans.copy.starter.includes.inventory"),
        t("plans.copy.starter.includes.pin"),
        t("plans.copy.starter.includes.realtime"),
      ],
    },
    business: {
      subtitle: t("plans.copy.business.subtitle"),
      cta: t("plans.copy.business.cta"),
      includes: [
        t("plans.copy.business.includes.unlimitedSales"),
        t("plans.copy.business.includes.customers"),
        t("plans.copy.business.includes.suppliers"),
        t("plans.copy.business.includes.roles"),
        t("plans.copy.business.includes.reports"),
        t("plans.copy.business.includes.inventoryHistory"),
        t("plans.copy.business.includes.employeePhotos"),
        t("plans.copy.business.includes.productGallery"),
      ],
    },
    enterprise: {
      subtitle: t("plans.copy.enterprise.subtitle"),
      cta: t("plans.copy.enterprise.cta"),
      includes: [
        t("plans.copy.enterprise.includes.businessPlus"),
        t("plans.copy.enterprise.includes.unlimitedSales"),
        t("plans.copy.enterprise.includes.multiStore"),
        t("plans.copy.enterprise.includes.branchReports"),
        t("plans.copy.enterprise.includes.centralizedControl"),
        t("plans.copy.enterprise.includes.auditLogs"),
        t("plans.copy.enterprise.includes.prioritySupport"),
        t("plans.copy.enterprise.includes.employeePhotos"),
        t("plans.copy.enterprise.includes.productGallery"),
      ],
    },
  };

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

  const plans: PublicPlan[] = (tiers || []).map((tier) => {
    const tierCode = tier.code.toLowerCase();
    const planCopy = planCopyByCode[tierCode];
    const rawPrice = (tier.price || {}) as Record<string, unknown>;
    const listPrice = getNumeric(rawPrice.list);
    const promoPrice = getNumeric(rawPrice.promo);
    const currency =
      typeof rawPrice.currency === "string" ? rawPrice.currency : "USD";
    const baseResolvedPrice =
      getPriceValue(tier.price, true) ?? getPriceValue(tier.price, false) ?? 0;
    const resolvedListPrice = listPrice ?? baseResolvedPrice;
    const resolvedFinalPrice = promoPrice ?? resolvedListPrice;
    const entitlements = tier.entitlements || {};
    const isEnterprise = tierCode === "enterprise";
    const isCurrent = tier.code === subscriptionData?.tier.code;
    const stripePriceId = tier.stripe?.price_id ?? null;
    const hasLockedPaidPlan =
      hasUnfinishedPaidSubscription && !isCurrent && !isEnterprise;

    return {
      id: tier.id,
      name:
        tierCode === "starter"
          ? t("plans.tierNames.starter")
          : tierCode === "business"
            ? t("plans.tierNames.business")
            : tierCode === "enterprise"
              ? t("plans.tierNames.enterprise")
              : formatTierName(tier.name || tier.code),
      info: planCopy?.subtitle || tier.description || "",
      price: resolvedFinalPrice,
      compareAtPrice:
        promoPrice !== null && resolvedListPrice > resolvedFinalPrice
          ? resolvedListPrice
          : undefined,
      currency,
      features: getIncludedItems(tierCode, entitlements, t, planCopyByCode),
      highlighted: tierCode === "business",
      disabled:
        isEnterprise ||
        !stripePriceId ||
        isCurrent ||
        hasLockedPaidPlan,
      isCurrent,
      isEnterprise,
      buttonText: isEnterprise
        ? t("plans.actions.comingSoon")
        : isCurrent
          ? t("plans.actions.activePlan")
          : hasLockedPaidPlan
            ? t("plans.actions.lockedPlan")
            : employeeId
              ? planCopy?.cta || t("plans.actions.selectPlan")
              : t("plans.copy.starter.cta"),
      priceId: stripePriceId,
    };
  });

  if (error) {
    return (
      <div className="mx-auto max-w-5xl rounded-md border p-4 text-sm text-muted-foreground">
        {error || t("plans.errors.loadFailed")}
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center justify-center space-y-7 px-4 py-16 md:py-20">
      <div className="mx-auto max-w-xl space-y-2 text-center">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl lg:text-4xl lg:font-extrabold">
          {t("plans.hero.title")}
        </h2>
        <p className="text-sm text-muted-foreground md:text-base">
          {t("plans.hero.subtitle")}
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const discount = getDiscountPercentage(plan.price, plan.compareAtPrice);

          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex w-full flex-col overflow-hidden rounded-lg border bg-background",
                plan.highlighted && "scale-105",
              )}
            >
              <div
                className={cn(
                  "relative border-b p-4",
                  plan.highlighted && "bg-card dark:bg-card/80",
                )}
              >
                <div className="absolute right-2 top-2 z-10 flex items-center gap-2">
                  {plan.highlighted ? (
                    <div className="flex items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-xs">
                      <StarIcon className="size-3 fill-current" />
                      Popular
                    </div>
                  ) : null}

                  {discount ? (
                    <div className="rounded-md bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                      {discount}% off
                    </div>
                  ) : null}
                </div>

                <div className="text-lg font-medium">{plan.name}</div>
                <p className="text-sm text-muted-foreground">{plan.info}</p>
                <div className="mb-1 mt-6 flex items-end gap-2">
                  <span className="text-3xl font-extrabold">
                    {formatMoney(plan.price, plan.currency)}
                  </span>
                  {plan.compareAtPrice ? (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatMoney(plan.compareAtPrice, plan.currency)}
                    </span>
                  ) : null}
                  <span className="text-sm text-muted-foreground">/year</span>
                </div>
                <p className="mb-2 text-xs text-muted-foreground">
                  {t("plans.period.year")}
                </p>
              </div>

              <div
                className={cn(
                  "space-y-3 px-4 pb-8 pt-6 text-sm text-muted-foreground",
                  plan.highlighted && "bg-muted/10",
                )}
              >
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-2">
                    <CheckCircleIcon className="size-3.5 text-foreground" />
                    <p>{feature}</p>
                  </div>
                ))}
              </div>

              <div
                className={cn(
                  "mt-auto w-full border-t p-3",
                  plan.highlighted && "bg-card dark:bg-card/80",
                )}
              >
                {user && employeeId && !plan.isEnterprise && plan.priceId ? (
                  <form action={createPlanCheckoutSession}>
                    <input type="hidden" name="priceId" value={plan.priceId} />
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="employeeId" value={employeeId} />
                    <input type="hidden" name="couponCode" value="PAMICAVI" />
                    <input
                      type="hidden"
                      name="allowPromotionCodes"
                      value="true"
                    />
                    <Button
                      className="w-full"
                      disabled={plan.disabled}
                      type="submit"
                      variant={plan.highlighted ? "default" : "outline"}
                    >
                      {plan.buttonText}
                    </Button>
                  </form>
                ) : (
                  <Button
                    asChild
                    className="w-full"
                    variant={plan.highlighted ? "default" : "outline"}
                  >
                    <Link
                      href={
                        plan.isEnterprise ? `/${lang}/faqs` : `/${lang}/signup`
                      }
                    >
                      {plan.isEnterprise
                        ? t("plans.actions.comingSoon")
                        : plan.buttonText}
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
