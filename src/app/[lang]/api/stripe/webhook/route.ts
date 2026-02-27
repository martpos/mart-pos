import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import type { TrialWillEndLocale } from "@/emails/trial-will-end-email";
import { sendTrialWillEndEmail } from "@/lib/emails/send-trial-will-end-email";
import { createServiceSupabase } from "@/lib/supabase/service";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-10-29.clover",
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

function normalizeLocale(value: unknown): TrialWillEndLocale {
  if (value === "en" || value === "es-CO") return value;
  return "es";
}

function getDaysRemainingFromUnixTimestamp(unixTimestamp: number | null) {
  if (!unixTimestamp) return 0;
  const msRemaining = unixTimestamp * 1000 - Date.now();
  return Math.max(0, Math.ceil(msRemaining / 86_400_000));
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  const supabase = createServiceSupabase();

  const env = event.livemode ? "live" : "test";

  try {
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.user_auth_id;
        if (!userId) break;

        const priceId = sub.items.data[0]?.price?.id;
        const customerId =
          typeof sub.customer === "string"
            ? sub.customer
            : (sub.customer?.id ?? null);
        const currentPeriodStart = (sub as any).current_period_start ?? null;
        const currentPeriodEnd = (sub as any).current_period_end ?? null;

        await supabase.rpc("upsert_subscription_from_stripe", {
          p_account_id: userId,
          p_environment: env,
          p_provider_customer_id: customerId,
          p_provider_subscription_id: sub.id,
          p_provider_price_id: priceId,
          p_status: sub.status,
          p_trial_start: sub.trial_start
            ? new Date(sub.trial_start * 1000).toISOString()
            : null,
          p_trial_end: sub.trial_end
            ? new Date(sub.trial_end * 1000).toISOString()
            : null,
          p_current_period_start: currentPeriodStart
            ? new Date(currentPeriodStart * 1000).toISOString()
            : null,
          p_current_period_end: currentPeriodEnd
            ? new Date(currentPeriodEnd * 1000).toISOString()
            : null,
          p_currency: (sub as any).currency ?? null,
          p_cancel_at_period_end: sub.cancel_at_period_end,
          p_cancel_at: sub.cancel_at
            ? new Date(sub.cancel_at * 1000).toISOString()
            : null,
          p_canceled_at: sub.canceled_at
            ? new Date(sub.canceled_at * 1000).toISOString()
            : null,
        });

        const shouldNotifyPlanEnding =
          event.type === "customer.subscription.updated" &&
          sub.status !== "trialing" &&
          sub.cancel_at_period_end &&
          Boolean(sub.cancel_at);

        if (shouldNotifyPlanEnding) {
          try {
            const { data: userLookup, error: userLookupError } =
              await supabase.auth.admin.getUserById(userId);

            if (userLookupError) {
              console.error("plan_ending user lookup failed", userLookupError);
              break;
            }

            const user = userLookup?.user;
            const to = user?.email;
            if (!to || !sub.cancel_at) break;

            const locale = normalizeLocale(
              user?.user_metadata?.lang ??
                user?.user_metadata?.locale ??
                user?.app_metadata?.lang,
            );

            const endingDate = new Date(sub.cancel_at * 1000);
            const daysRemaining = getDaysRemainingFromUnixTimestamp(
              sub.cancel_at,
            );
            const baseUrl =
              process.env.NEXT_PUBLIC_SITE_URL || "https://martpos.app";
            const billingUrl = `${baseUrl}/${locale}/subscriptions/plans`;

            await sendTrialWillEndEmail({
              to,
              locale,
              reason: "plan",
              daysRemaining,
              endingDate,
              billingUrl,
            });
          } catch (emailError) {
            console.error("plan_ending email delivery failed", emailError);
          }
        }

        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.user_auth_id;
        if (!userId) break;

        await supabase.rpc("mark_subscription_canceled_from_stripe", {
          p_account_id: userId,
          p_environment: env,
          p_canceled_at: sub.canceled_at
            ? new Date(sub.canceled_at * 1000).toISOString()
            : null,
        });

        break;
      }

      case "customer.subscription.trial_will_end": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.user_auth_id;

        if (userId) {
          try {
            const { data: userLookup, error: userLookupError } =
              await supabase.auth.admin.getUserById(userId);

            if (userLookupError) {
              console.error(
                "trial_will_end user lookup failed",
                userLookupError,
              );
              break;
            }

            const user = userLookup?.user;
            const to = user?.email;
            if (!to) break;

            const locale = normalizeLocale(
              user?.user_metadata?.lang ??
                user?.user_metadata?.locale ??
                user?.app_metadata?.lang,
            );

            if (!sub.trial_end) break;

            const trialEndDate = new Date(sub.trial_end * 1000);
            const daysRemaining = getDaysRemainingFromUnixTimestamp(
              sub.trial_end,
            );
            const baseUrl =
              process.env.NEXT_PUBLIC_SITE_URL || "https://martpos.app";
            const billingUrl = `${baseUrl}/${locale}/subscriptions/plans`;

            await sendTrialWillEndEmail({
              to,
              locale,
              reason: "trial",
              daysRemaining,
              endingDate: trialEndDate,
              billingUrl,
            });
          } catch (emailError) {
            // Don't fail webhook processing if email delivery fails.
            console.error("trial_will_end email delivery failed", emailError);
          }
        }

        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionRef =
          invoice.parent?.subscription_details?.subscription;
        const subscriptionId =
          typeof subscriptionRef === "string"
            ? subscriptionRef
            : subscriptionRef?.id;
        if (!subscriptionId) break;

        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        const currentPeriodStart =
          sub.items.data[0]?.current_period_start ?? null;
        const currentPeriodEnd = sub.items.data[0]?.current_period_end ?? null;

        const userId = sub.metadata?.user_auth_id;
        if (!userId) break;

        await supabase.rpc("mark_payment_succeeded", {
          p_account_id: userId,
          p_environment: env,
          p_current_period_start: currentPeriodStart
            ? new Date(currentPeriodStart * 1000).toISOString()
            : null,
          p_current_period_end: currentPeriodEnd
            ? new Date(currentPeriodEnd * 1000).toISOString()
            : null,
          p_currency: invoice.currency,
        });

        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionRef =
          invoice.parent?.subscription_details?.subscription;
        const subscriptionId =
          typeof subscriptionRef === "string"
            ? subscriptionRef
            : subscriptionRef?.id;
        if (!subscriptionId) break;

        const sub = await stripe.subscriptions.retrieve(subscriptionId);

        const userId = sub.metadata?.user_auth_id;
        if (!userId) break;

        await supabase.rpc("mark_payment_failed", {
          p_account_id: userId,
          p_environment: env,
        });

        break;
      }
    }

    await supabase.rpc("log_subscription_event", {
      p_subscription_id: null,
      p_environment: env,
      p_provider_event_id: event.id,
      p_provider_event_type: event.type,
      p_provider: "stripe",
      p_payload: event,
    });

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
