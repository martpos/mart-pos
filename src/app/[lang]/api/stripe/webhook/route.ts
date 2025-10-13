import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabase } from "@/lib/supabase/service";

const stripe = new Stripe(process.env.STRIPE_SECRET_TEST_KEY!, {
  apiVersion: "2025-09-30.clover",
});

export async function POST(req: NextRequest) {
  console.log("⚡️ [Webhook] Stripe webhook recibido...");

  const supabase = createServiceSupabase();
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();

  try {
    // 🧾 Verificar firma del webhook
    const event = stripe.webhooks.constructEvent(
      body,
      sig!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    const data = event.data.object as any;
    console.log("✅ [Webhook] Evento recibido:", event.type);

    // ----------------------------------------
    // 💰 INVOICE.PAID → solo para logging
    // ----------------------------------------
    if (event.type === "invoice.paid") {
      console.log("💰 [Webhook] Factura pagada:", {
        invoiceId: data.id,
        amount_paid: data.amount_paid / 100,
        customer: data.customer,
      });
      return NextResponse.json({ received: true });
    }

    // ----------------------------------------
    // 🧾 INVOICEITEM.CREATED → solo log
    // ----------------------------------------
    if (event.type === "invoiceitem.created") {
      console.log("📄 [Webhook] Item de factura creado (prorrateo):", {
        id: data.id,
        amount: data.amount / 100,
        proration: data.proration,
        customer: data.customer,
      });
      return NextResponse.json({ received: true });
    }

    // ----------------------------------------
    // 🆕 CUSTOMER.SUBSCRIPTION.CREATED → crear registro inicial
    // ----------------------------------------
    if (event.type === "customer.subscription.created") {
      console.log("🆕 [Webhook] Nueva suscripción creada...");

      

      const subscription = data;
      const items = subscription.items?.data || [];

        if (subscription.status === "incomplete") {
          console.log(
            "⏸ [Webhook] Suscripción incompleta (checkout no completado). Ignorada."
          );
          return NextResponse.json({ received: true });
        }

      if (!items.length) {
        console.warn("⚠️ No hay items en la suscripción, se ignora.");
        return NextResponse.json({ received: true });
      }

      const firstItem = items[0];
      const priceId = firstItem.price?.id;
      const productId = firstItem.price?.product;
      const itemId = firstItem.id;
      const periodStart = firstItem.current_period_start;
      const periodEnd = firstItem.current_period_end;

      console.log("📦 [Stripe] Info de la suscripción inicial:", {
        subscriptionId: subscription.id,
        customerId: subscription.customer,
        priceId,
        productId,
        itemId,
        periodStart,
        periodEnd,
        status: subscription.status,
      });

      // 🔍 Buscar plan correspondiente en Supabase
      const { data: planData, error: planError } = await supabase.rpc(
        "get_plan_by_price_id",
        { p_price_id: priceId }
      );

      const plan = Array.isArray(planData) ? planData[0] : planData;

      if (planError || !plan) {
        console.error("❌ No se encontró plan con priceId:", priceId);
        return NextResponse.json({ error: "Plan not found" }, { status: 400 });
      }

      // 💾 Guardar en Supabase
      const { error: insertError } = await supabase.rpc(
        "upsert_subscription_stripe_json",
        {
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
        }
      );

      if (insertError)
        console.error("💥 [Webhook] Error creando suscripción:", insertError);
      else
        console.log("✅ [Webhook] Suscripción inicial creada correctamente.");

      return NextResponse.json({ received: true });
    }

    // ----------------------------------------
    // 🔁 CUSTOMER.SUBSCRIPTION.UPDATED → principal
    // ----------------------------------------
    if (event.type === "customer.subscription.updated") {
      console.log("🔁 [Webhook] Actualizando suscripción...");

      const subscription = data;
      const items = subscription.items?.data || [];

      if (!items.length) {
        console.warn("⚠️ No hay items en la suscripción");
        return NextResponse.json({ received: true });
      }

      // Tomar el último item (nuevo plan)
      const latestItem = items[items.length - 1];
      const priceId = latestItem.price?.id;
      const productId = latestItem.price?.product;
      const itemId = latestItem.id;
      const periodStart = latestItem.current_period_start;
      const periodEnd = latestItem.current_period_end;

      console.log("📦 [Stripe] Info del plan actual:", {
        subscriptionId: subscription.id,
        customerId: subscription.customer,
        priceId,
        productId,
        itemId,
        periodStart,
        periodEnd,
        status: subscription.status,
      });

      // 🔍 Buscar el plan en Supabase
      const { data: planData, error: planError } = await supabase.rpc(
        "get_plan_by_price_id",
        { p_price_id: priceId }
      );

      const plan = Array.isArray(planData) ? planData[0] : planData;

      if (planError || !plan) {
        console.error("❌ No se encontró plan con priceId:", priceId);
        return NextResponse.json({ error: "Plan not found" }, { status: 400 });
      }

      // 🔄 Actualizar suscripción en tu base de datos
      const { error: updateError } = await supabase.rpc(
        "upsert_subscription_stripe_json",
        {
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
        }
      );

      if (updateError)
        console.error("💥 Error actualizando suscripción:", updateError);
      else console.log("✅ Suscripción actualizada con éxito en Supabase");

      // 🧹 (Opcional) eliminar items viejos
      if (items.length > 1) {
        const oldItems = items.slice(0, -1);
        for (const old of oldItems) {
          try {
            console.log(`🗑 Eliminando item viejo: ${old.id}`);
            await stripe.subscriptionItems.del(old.id);
          } catch (e) {
            console.warn("⚠️ No se pudo eliminar item viejo:", old.id, e);
          }
        }
      }

      return NextResponse.json({ received: true });
    }

    // ----------------------------------------
    // ❌ CUSTOMER.SUBSCRIPTION.DELETED → cancelación
    // ----------------------------------------
    if (event.type === "customer.subscription.deleted") {
      console.log("🗑 [Webhook] Suscripción marcada como cancelada:", data.id);

      const subscription = data;
      const customerId = subscription.customer;
      const canceledAt = subscription.canceled_at
        ? new Date(subscription.canceled_at * 1000).toISOString()
        : null;
      const currentPeriodEnd = subscription.items?.data?.[0]?.current_period_end
        ? new Date(
            subscription.items.data[0].current_period_end * 1000
          ).toISOString()
        : null;

      console.log("📅 [Cancel Info]", {
        customerId,
        canceledAt,
        currentPeriodEnd,
        status: subscription.status,
      });

      // 🔹 Solo actualizamos el estado, NO cambiamos a Free todavía
      const { error: updateError } = await supabase.rpc(
        "update_subscription_status",
        {
          p_provider_subscription_id: subscription.id,
          p_status: "canceled",
          p_canceled_at: canceledAt,
          p_current_period_end: currentPeriodEnd,
        }
      );

      if (updateError) {
        console.error("💥 Error actualizando estado cancelado:", updateError);
      } else {
        console.log(
          "✅ Estado de suscripción actualizado: cancelado hasta",
          currentPeriodEnd
        );
      }
    }

    if (event.type === "customer.subscription.deleted") {
      const subscription = data;

      if (subscription.ended_at) {
        // 🚨 Ahora sí: expiró realmente
        console.log("⛔️ [Webhook] Suscripción finalizada. Pasando a Free...");

        await supabase.rpc("update_subscription_status", {
          p_provider_subscription_id: subscription.id,
          p_status: "expired",
          p_plan_id: "c35608bf-e60d-443a-a4fb-9901828abdde", // Free
        });
      } else {
        // 👆 Todavía está activa, solo cancelada
        console.log(
          "🔁 [Webhook] Suscripción cancelada, pero aún vigente hasta el fin del periodo."
        );
      }
    }



    console.log("🏁 [Webhook] Evento procesado correctamente ✔️");
    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("❌ [Webhook] Error general:", err.message);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }
}
