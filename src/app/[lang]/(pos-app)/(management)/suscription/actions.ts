"use server";

import Stripe from "stripe";
import { redirect } from "next/navigation";
import { createServer } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/site-config/site-config-es";

// ⚙️ Inicializamos Stripe con tu clave secreta
const stripe = new Stripe(process.env.STRIPE_SECRET_TEST_KEY!, {
  apiVersion: "2025-09-30.clover",
});

// 🎯 Server Action: Crear sesión de checkout en Stripe (y cliente si no existe)
export async function createCheckoutSession(formData: FormData) {
  console.log("🟢 [Checkout] Iniciando sesión (Server Action)...");

  try {
    const priceId = formData.get("priceId") as string;
    if (!priceId) throw new Error("❌ Falta priceId");

    // 1️⃣ Obtener usuario autenticado
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("Usuario no autenticado");
    console.log("👤 [Auth] Usuario:", user.email);

    // 2️⃣ Buscar o crear el registro de Stripe Customer
    console.log("🔍 [Stripe] Buscando registro de cliente en Supabase...");

    const { data: info, error } = await supabase
      .rpc("get_or_create_stripe_customer")
      .select("provider_customer_id, user_email, user_id, business_id")
      .single();

    console.log(error);

    if (error || !info)
      throw new Error("No se pudo obtener el negocio o usuario");

    let customerId = info.provider_customer_id;
    const businessId = info.business_id;

    // 3️⃣ Si no hay customerId → crear en Stripe
    if (!customerId) {
      console.log("🆕 [Stripe] Creando nuevo cliente...");
      const customer = await stripe.customers.create({
        email: info.user_email,
        metadata: {
          user_auth_id: info.user_id,
          business_id: info.business_id,
        },
      });

      customerId = customer.id;

      // Guardar en Supabase
      console.log("💾 [Supabase] Guardando nuevo customer_id:", customer.id);
      const { error: rpcError } = await supabase.rpc(
        "upsert_stripe_subscription",
        {
          p_provider: "stripe",
          p_provider_customer_id: customer.id,
          p_status: "incomplete",
        }
      );

      if (rpcError) {
        console.error("❌ Error al actualizar Supabase:", rpcError);
        throw new Error("Error al guardar cliente en Supabase");
      }
    } else {
      console.log("✅ [Stripe] Cliente existente:", customerId);
    }

    // 4️⃣ Crear sesión de checkout en Stripe
    console.log("💳 [Stripe] Creando sesión de checkout...", {
      priceId,
      customerId,
      businessId,
    });

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${siteConfig.url}/dashboard?status=success`,
      cancel_url: `${siteConfig.url}/dashboard?status=cancel`,
      metadata: { business_id: businessId },
    });

    console.log("✅ [Stripe] Sesión creada:", session.id);
    return redirect(session.url!);
  } catch (err: any) {
    // Si el error es el redirect, ignorarlo
    if (err?.digest?.toString().startsWith("NEXT_REDIRECT")) {
      throw err; // deja que Next maneje la redirección
    }
    console.error("💥 [Checkout] Error:", err.message);
    console.log(err);
    throw new Error(err.message || "Error al crear la sesión de Stripe");
  }
}
