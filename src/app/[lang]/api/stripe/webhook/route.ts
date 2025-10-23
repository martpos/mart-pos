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

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      sig!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    const data = event.data.object as any;
    if (event.type === "invoice.paid") {
      return NextResponse.json({ received: true });
    }

    if (event.type === "invoiceitem.created") {
      return NextResponse.json({ received: true });
    }

    if (event.type === "customer.subscription.created") {
      const subscription = data;
      const items = subscription.items?.data || [];

      if (subscription.status === "incomplete") {
        return NextResponse.json({ received: true });
      }

      if (!items.length) {
        return NextResponse.json({ received: true });
      }

      const firstItem = items[0];
      const priceId = firstItem.price?.id;
      const productId = firstItem.price?.product;
      const itemId = firstItem.id;
      const periodStart = firstItem.current_period_start;
      const periodEnd = firstItem.current_period_end;

      const { data: planData, error: planError } = await supabase.rpc(
        "get_plan_by_price_id",
        { p_price_id: priceId }
      );

      const plan = Array.isArray(planData) ? planData[0] : planData;

      if (planError || !plan) {
        return NextResponse.json({ error: "Plan not found" }, { status: 400 });
      }

      await supabase.rpc("upsert_subscription_stripe_json", {
        payload: {
          p_current_period_start: new Date(periodStart * 1000).toISOString(),
          p_current_period_end: new Date(periodEnd * 1000).toISOString(),
          p_plan_id: plan.id,
          p_provider: "stripe",
          p_provider_customer_id: subscription.customer,
          p_provider_price_id: priceId,
          p_provider_product_id: productId,
          p_provider_subscription_id: subscription.id,
          p_provider_subscription_item_id: itemId,
          p_status: subscription.status,
        },
      });

      return NextResponse.json({ received: true });
    }

    if (event.type === "customer.subscription.updated") {
      const subscription = data;
      const items = subscription.items?.data || [];

      if (!items.length) {
        return NextResponse.json({ received: true });
      }

      const latestItem = items[items.length - 1];
      const priceId = latestItem.price?.id;
      const productId = latestItem.price?.product;
      const itemId = latestItem.id;
      const periodStart = latestItem.current_period_start;
      const periodEnd = latestItem.current_period_end;

      const { data: planData, error: planError } = await supabase.rpc(
        "get_plan_by_price_id",
        { p_price_id: priceId }
      );

      const plan = Array.isArray(planData) ? planData[0] : planData;

      if (planError || !plan) {
        return NextResponse.json({ error: "Plan not found" }, { status: 400 });
      }

      await supabase.rpc("upsert_subscription_stripe_json", {
        payload: {
          p_current_period_start: new Date(periodStart * 1000).toISOString(),
          p_current_period_end: new Date(periodEnd * 1000).toISOString(),
          p_plan_id: plan.id,
          p_provider: "stripe",
          p_provider_customer_id: subscription.customer,
          p_provider_price_id: priceId,
          p_provider_product_id: productId,
          p_provider_subscription_id: subscription.id,
          p_provider_subscription_item_id: itemId,
          p_status: subscription.status,
        },
      });

      if (items.length > 1) {
        const oldItems = items.slice(0, -1);
        for (const old of oldItems) {
          try {
            await stripe.subscriptionItems.del(old.id);
          } catch (e) {
            console.error("Error deleting old subscription item:", e);
          }
        }
      }

      return NextResponse.json({ received: true });
    }

    if (event.type === "customer.subscription.deleted") {
      const subscription = data;
      const canceledAt = subscription.canceled_at
        ? new Date(subscription.canceled_at * 1000).toISOString()
        : null;
      const currentPeriodEnd = subscription.items?.data?.[0]?.current_period_end
        ? new Date(
            subscription.items.data[0].current_period_end * 1000
          ).toISOString()
        : null;

      await supabase.rpc("update_subscription_status", {
        p_provider_subscription_id: subscription.id,
        p_status: "canceled",
        p_canceled_at: canceledAt,
        p_current_period_end: currentPeriodEnd,
      });
    }

    if (event.type === "customer.subscription.deleted") {
      const subscription = data;
      if (subscription.ended_at) {
        await supabase.rpc("update_subscription_status", {
          p_provider_subscription_id: subscription.id,
          p_status: "expired",
          p_plan_id: "c35608bf-e60d-443a-a4fb-9901828abdde",
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }
}
