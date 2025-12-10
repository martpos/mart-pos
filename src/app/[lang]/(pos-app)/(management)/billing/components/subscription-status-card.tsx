"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format, formatDistanceToNow, Locale } from "date-fns";
import { enUS, es } from "date-fns/locale";
import { AlertTriangle, Calendar, Crown, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { cancelSubscription } from "../actions";

interface Subscription {
  plan_name: string;
  status: string;
  trial_start: string | null;
  trial_end: string | null;
  current_period_end: string | null;
  canceled_at: string | null;
  last_status?: string | null;
  last_plan_name?: string | null;
  last_canceled_at?: string | null;
  monthly_price?: number | null;
}

export function SubscriptionStatusCard({
  subscription,
}: {
  subscription: Subscription;
}) {
  const { t, i18n } = useTranslation("subscription-status");
  const now = new Date();
  const locale = i18n.language === "es" ? es : enUS;

  const trialEnd = subscription.trial_end
    ? new Date(subscription.trial_end)
    : null;

  const isTrial =
    subscription.plan_name === "pro" &&
    ["trialing"].includes(subscription.status) &&
    trialEnd &&
    trialEnd > now;

  const isFree =
    subscription.status === "free" &&
    (!subscription.trial_end || new Date(subscription.trial_end) < now);

  const isActive =
    subscription.status === "active" &&
    !isTrial &&
    (!subscription.canceled_at || new Date(subscription.canceled_at) > now);

  const isPastDue = ["past_due", "unpaid"].includes(subscription.status);

  const isCanceled =
    subscription.status === "free" &&
    ["active", "trialing"].includes(subscription.last_status || "") &&
    subscription.last_plan_name !== null;

  const isScheduledCancel =
    subscription.status === "active" &&
    subscription.canceled_at &&
    new Date(subscription.canceled_at) > now;

  if (isFree)
    return (
      <FreeCard
        subscription={{
          ...subscription,
          plan_name: subscription.plan_name.replaceAll("_co", ""),
        }}
        t={t}
        locale={locale}
      />
    );
  if (isCanceled)
    return (
      <CanceledCard
        subscription={{
          ...subscription,
          plan_name: subscription.plan_name.replaceAll("_co", ""),
        }}
        t={t}
        locale={locale}
      />
    );
  if (isScheduledCancel)
    return (
      <ScheduledCancelCard
        subscription={{
          ...subscription,
          plan_name: subscription.plan_name.replaceAll("_co", ""),
        }}
        t={t}
        locale={locale}
      />
    );
  if (isPastDue)
    return (
      <PastDueCard
        subscription={{
          ...subscription,
          plan_name: subscription.plan_name.replaceAll("_co", ""),
        }}
        t={t}
      />
    );
  if (isTrial)
    return (
      <TrialCard
        subscription={{
          ...subscription,
          plan_name: subscription.plan_name.replaceAll("_co", ""),
        }}
        t={t}
        locale={locale}
      />
    );
  if (isActive)
    return (
      <ActiveCard
        subscription={{
          ...subscription,
          plan_name: subscription.plan_name.replaceAll("_co", ""),
        }}
        t={t}
        locale={locale}
      />
    );

  return (
    <FreeCard
      subscription={{
        ...subscription,
        plan_name: subscription.plan_name.replaceAll("_co", ""),
      }}
      t={t}
      locale={locale}
    />
  );
}

/* --- Free Plan --- */
function FreeCard({
  subscription,
  t,
  locale,
}: {
  subscription: Subscription;
  t: any;
  locale: Locale;
}) {
  const hadPreviousPlan =
    !!subscription.last_plan_name && subscription.last_plan_name !== "free";

  return (
    <div className="bg-card border border-border w-full rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-yellow-500" />
          <h3 className="text-lg font-semibold">{t("free.title")}</h3>
        </div>
        <Badge variant="secondary">{t("free.badge")}</Badge>
      </div>

      <p className="text-sm text-muted-foreground">{t("free.description")}</p>

      {hadPreviousPlan ? (
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground">
            {t("free.previous_plan", {
              plan: subscription.last_plan_name,
              date: format(
                new Date(subscription.last_canceled_at!),
                "d MMM yyyy",
                { locale }
              ),
            })}
          </p>
          <Button
            asChild
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white w-fit"
          >
            <Link href={`/billing?plan=${subscription.last_plan_name}`}>
              {t("free.reactivate", { plan: subscription.last_plan_name })}
            </Link>
          </Button>
        </div>
      ) : (
        <Button className="w-fit" asChild size="sm">
          <Link href="/billing?plan=pro">{t("free.upgrade")}</Link>
        </Button>
      )}
    </div>
  );
}

/* --- Trial Period --- */
function TrialCard({
  subscription,
  t,
  locale,
}: {
  subscription: Subscription;
  t: any;
  locale: Locale;
}) {
  const trialEnd = subscription.trial_end
    ? new Date(subscription.trial_end)
    : null;
  const trialEndsIn = trialEnd
    ? formatDistanceToNow(trialEnd, { locale, addSuffix: false })
    : null;

  return (
    <div className="bg-card relative border w-full overflow-hidden rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{t("trial.title")}</h3>
        <Badge variant="outline">{t("trial.badge")}</Badge>
      </div>

      {trialEnd && (
        <p className="text-sm text-muted-foreground leading-relaxed">
          {t("trial.description", {
            plan: subscription.plan_name,
            date: format(trialEnd, "d MMM yyyy", { locale }),
            remaining: trialEndsIn,
          })}
        </p>
      )}
    </div>
  );
}

/* --- Active Plan --- */
function ActiveCard({
  subscription,
  t,
  locale,
}: {
  subscription: Subscription;
  t: any;
  locale: Locale;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const periodEnd = subscription.current_period_end
    ? new Date(subscription.current_period_end)
    : null;

  async function handleCancel() {
    toast.promise(cancelSubscription(), {
      loading: t("active.cancel_dialog.toast.loading"),
      success: t("active.cancel_dialog.toast.success"),
      error: t("active.cancel_dialog.toast.error"),
    });
    router.refresh();
  }

  return (
    <div className="bg-card border w-full border-border rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-yellow-500" />
          <h3 className="text-lg font-semibold">{t("active.title")}</h3>
        </div>
        <Badge>{t("active.badge")}</Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        {t("active.description", { plan: subscription.plan_name })}
      </p>

      {periodEnd && (
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span>
            {t("active.renewal", {
              date: format(periodEnd, "d MMM yyyy", { locale }),
            })}
          </span>
        </div>
      )}

      <Button
        variant="destructive"
        size="sm"
        className="w-fit"
        onClick={() => setIsOpen(true)}
      >
        {t("active.cancel_button")}
      </Button>

      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              {t("active.cancel_dialog.title")}
            </AlertDialogTitle>
            <div className="space-y-2 text-sm leading-relaxed">
              <span>{t("active.cancel_dialog.warning")}</span>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  {t("active.cancel_dialog.features.catalogs", {
                    count: subscription.plan_name === "pro" ? "700" : "25 000",
                  })}
                </li>
                <li>{t("active.cancel_dialog.features.employees")}</li>
                <li>{t("active.cancel_dialog.features.analytics")}</li>
              </ul>
              <span className="text-muted-foreground/80">
                {t("active.cancel_dialog.note")}
              </span>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("active.cancel_dialog.actions.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={handleCancel}
            >
              {t("active.cancel_dialog.actions.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* --- Scheduled Cancel --- */
function ScheduledCancelCard({
  subscription,
  t,
  locale,
}: {
  subscription: Subscription;
  t: any;
  locale: Locale;
}) {
  const cancelAt = subscription.canceled_at
    ? new Date(subscription.canceled_at)
    : null;

  return (
    <div className="bg-card border w-full border-orange-300/40 rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-orange-500" />
          <h3 className="text-lg font-semibold text-orange-600">
            {t("scheduled_cancel.title")}
          </h3>
        </div>
        <Badge variant="outline" className="border-orange-400 text-orange-500">
          {t("scheduled_cancel.badge")}
        </Badge>
      </div>

      {cancelAt && (
        <p className="text-sm text-muted-foreground">
          {t("scheduled_cancel.description", {
            plan: subscription.plan_name,
            date: format(cancelAt, "d MMM yyyy", { locale }),
          })}
        </p>
      )}
    </div>
  );
}

/* --- Canceled --- */
function CanceledCard({
  subscription,
  t,
  locale,
}: {
  subscription: Subscription;
  t: any;
  locale: Locale;
}) {
  const lastCanceledAt = subscription.last_canceled_at
    ? new Date(subscription.last_canceled_at)
    : null;

  return (
    <div className="bg-card border w-full border-border rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-muted-foreground" />
          {t("canceled.title")}
        </h3>
        <Badge variant="secondary">{t("canceled.badge")}</Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        {t("canceled.current_plan", {
          plan: subscription.plan_name || "Free",
        })}
      </p>

      {subscription.last_plan_name && (
        <div className="text-sm text-muted-foreground space-y-1">
          <p>
            {t("canceled.previous_plan", {
              plan: subscription.last_plan_name,
              date: lastCanceledAt
                ? format(lastCanceledAt, "d MMM yyyy", { locale })
                : "",
            })}
          </p>
          <p className="text-xs opacity-80">{t("canceled.reactivate_note")}</p>
        </div>
      )}

      <Button
        asChild
        size="sm"
        className="bg-green-600 hover:bg-green-700 text-white w-fit"
      >
        <Link href={`/billing?plan=${subscription.last_plan_name}`}>
          {t("canceled.reactivate_button", {
            plan: subscription.last_plan_name || "Pro",
          })}
        </Link>
      </Button>
    </div>
  );
}

/* --- Past Due --- */
function PastDueCard({
  subscription,
  t,
}: {
  subscription: Subscription;
  t: any;
}) {
  const hadPreviousPlan = !!subscription.last_plan_name;

  return (
    <div className="bg-card border w-full border-destructive/30 rounded-xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2 text-destructive">
          <AlertTriangle className="w-5 h-5" />
          {t("past_due.title")}
        </h3>
        <Badge variant="destructive">{t("past_due.badge")}</Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        {t("past_due.description", { plan: subscription.plan_name })}
      </p>

      {hadPreviousPlan ? (
        <Button
          asChild
          size="sm"
          className="bg-green-600 hover:bg-green-700 text-white w-fit"
        >
          <Link href={`/billing?plan=${subscription.last_plan_name}`}>
            {t("past_due.reactivate_button", {
              plan: subscription.last_plan_name,
            })}
          </Link>
        </Button>
      ) : (
        <Button asChild size="sm" variant="destructive" className="w-fit">
          <Link href="/billing?plan=pro">{t("past_due.update_payment")}</Link>
        </Button>
      )}
    </div>
  );
}
