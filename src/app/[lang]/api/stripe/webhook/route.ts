import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabase } from "@/lib/supabase/service";

const stripe = new Stripe(process.env.STRIPE_SECRET_TEST_KEY!, {
  apiVersion: "2025-09-30.clover",
});

export async function POST(req: NextRequest) {
  const supabase = createServiceSupabase();
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("❌ Invalid signature:", err.message);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  const data = event.data.object as any;
  const eventType = event.type;

  try {
    switch (eventType) {
      case "customer.subscription.created": {
        const sub = data;
        const item = sub.items?.data?.[0];
        if (!item) break;

        const priceId = item.price?.id;
        const productId = item.price?.product;
        const itemId = item.id;

        const { data: planData } = await supabase.rpc("get_plan_by_price_id", {
          p_price_id: priceId,
        });
        const plan = Array.isArray(planData) ? planData[0] : planData;

        if (!plan) {
          console.warn("⚠️ No se encontró plan con price_id:", priceId);
          break;
        }

        await supabase.rpc("upsert_subscription_stripe", {
          p_canceled_at: sub.cancel_at
            ? new Date(sub.cancel_at * 1000).toISOString()
            : null,
          p_current_period_end: new Date(
            item.current_period_end * 1000
          ).toISOString(),
          p_current_period_start: new Date(
            item.current_period_start * 1000
          ).toISOString(),
          p_plan_id: plan.id,
          p_provider: "stripe",
          p_provider_customer_id: sub.customer,
          p_provider_price_id: priceId,
          p_provider_product_id: productId,
          p_provider_subscription_id: sub.id,
          p_provider_subscription_item_id: itemId,
          p_status: sub.status,
          p_trial_end: sub.trial_end
            ? new Date(sub.trial_end * 1000).toISOString()
            : null,
          p_trial_start: sub.trial_start
            ? new Date(sub.trial_start * 1000).toISOString()
            : null,
        });

        break;
      }

      case "customer.subscription.updated": {
        const sub = data;
        const item = sub.items?.data?.[0];
        if (!item) break;

        const priceId = item.price?.id;
        const productId = item.price?.product;
        const itemId = item.id;

        const { data: planData } = await supabase.rpc("get_plan_by_price_id", {
          p_price_id: priceId,
        });
        const plan = Array.isArray(planData) ? planData[0] : planData;
        if (!plan) break;

        await supabase.rpc("upsert_subscription_stripe", {
          p_canceled_at: sub.cancel_at
            ? new Date(sub.cancel_at * 1000).toISOString()
            : null,
          p_current_period_end: new Date(
            item.current_period_end * 1000
          ).toISOString(),
          p_current_period_start: new Date(
            item.current_period_start * 1000
          ).toISOString(),
          p_plan_id: plan.id,
          p_provider: "stripe",
          p_provider_customer_id: sub.customer,
          p_provider_price_id: priceId,
          p_provider_product_id: productId,
          p_provider_subscription_id: sub.id,
          p_provider_subscription_item_id: itemId,
          p_status: sub.status,
          p_trial_end: sub.trial_end
            ? new Date(sub.trial_end * 1000).toISOString()
            : null,
          p_trial_start: sub.trial_start
            ? new Date(sub.trial_start * 1000).toISOString()
            : null,
        });

        break;
      }

      case "customer.subscription.trial_will_end": {
        const sub = data as Stripe.Subscription;
        console.log(
          `⚠️ Trial finalizará el ${new Date(
            sub.trial_end! * 1000
          ).toISOString()} para ${sub.id}`
        );
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = data as Stripe.Invoice;
        const subId = invoice.parent?.subscription_details
          ?.subscription as string;
        console.log(subId);
        if (!subId) break;

        await supabase.rpc("set_subscription_status", {
          p_provider_subscription_id: subId,
          p_status: "active",
        });
        break;
      }

      case "invoice.payment_failed": {
        const invoice = data as Stripe.Invoice;
        const subId = invoice.parent?.subscription_details
          ?.subscription as string;

        if (!subId) break;

        await supabase.rpc("set_subscription_status", {
          p_provider_subscription_id: subId,
          p_status: "past_due",
        });
        break;
      }

      case "customer.subscription.deleted": {
        const sub = data as Stripe.Subscription;

        const { data: freePlan, error: freeError } = await supabase
          .from("plans")
          .select("id, name")
          .eq("name", "Free")
          .single();

        if (freeError || !freePlan) {
          console.error(
            "❌ No se encontró el plan Free en la base de datos:",
            freeError
          );
          break;
        }

        const trialStart =
          sub.trial_start && new Date(sub.trial_start * 1000).toISOString();
        const trialEnd =
          sub.trial_end && new Date(sub.trial_end * 1000).toISOString();

        const { error } = await supabase.rpc("upsert_subscription_stripe", {
          p_canceled_at: null,
          p_current_period_start: new Date().toISOString(),
          p_current_period_end: new Date().toISOString(),
          p_plan_id: freePlan.id,
          p_provider: "internal",
          p_provider_customer_id: sub.customer,
          p_provider_subscription_id: null,
          p_provider_subscription_item_id: null,
          p_provider_price_id: null,
          p_provider_product_id: null,
          p_status: "active",
          p_trial_start: trialStart,
          p_trial_end: trialEnd,
        });

        if (error) {
          console.error("❌ Error al cambiar al plan Free:", error);
        } else {
          console.log("✅ Plan actualizado correctamente a Free");
        }

        break;
      }

      default:
        console.log("ℹ️ Evento no manejado:", eventType);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("❌ Error procesando webhook:", error);
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 500 });
  }
}
