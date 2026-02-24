import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createServiceSupabase } from "@/lib/supabase/service";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-10-29.clover",
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

console.log(endpointSecret);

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
      // =====================================================
      // SUB CREATED / UPDATED
      // =====================================================
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        console.log("customer.subscription.created/updated");
        const userId = sub.metadata?.user_auth_id;
        if (!userId) break;

        const priceId = sub.items.data[0]?.price?.id;
        const customerId =
          typeof sub.customer === "string"
            ? sub.customer
            : (sub.customer?.id ?? null);
        const currentPeriodStart = (sub as any).current_period_start ?? null;
        const currentPeriodEnd = (sub as any).current_period_end ?? null;

        console.log(env);
        console.log(priceId);

        const { data: upsertData, error: upsertError } = await supabase.rpc(
          "upsert_subscription_from_stripe",
          {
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
          },
        );

        console.log(upsertError, upsertData);

        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        console.log("customer.subscription.deleted");
        console.log(sub);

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
          // Aquí podrías:
          // - guardar flag en DB
          // - enviar email
          // - programar notificación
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
        console.log("invoice.payment_succeeded");
        console.log(sub);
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
