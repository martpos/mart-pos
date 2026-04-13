"use server";

import { createServer } from "@/lib/supabase/server";
import { toOperationalPostgrestError } from "@/lib/errors/operational-error";
import { appLogger } from "@/lib/observability/logger";
import { stripe } from "@/lib/billing/stripe";
import { sendBusinessOnboardingEmail } from "@/lib/emails/send-business-onboarding-email";
import { PostgrestError } from "@supabase/supabase-js";
import crypto from "crypto";
import { headers } from "next/headers";

interface CreateBusinessArgs {
  storeName: string;
  employeeName: string;
  country: string;
  currencyCode: string;
  city: string;
  storeType: string;
  employeeCount: string;
  usesPosSystem: boolean;
  previousPosName: string | null;
  registerName: string;
  lang: string;
}

function generatePin() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashPin(pin: string) {
  return crypto.createHash("sha256").update(pin).digest("hex");
}

function extractBusinessId(data: unknown): string | null {
  if (!data) return null;
  if (Array.isArray(data)) {
    return extractBusinessId(data[0]);
  }
  if (typeof data === "object") {
    const record = data as Record<string, unknown>;
    const candidate =
      record.business_id ?? record.store_id ?? record.id ?? null;
    return typeof candidate === "string" ? candidate : null;
  }
  return null;
}

export async function createBusinessAction(
  args: CreateBusinessArgs,
): Promise<{ data: any | null; error: PostgrestError | null }> {
  const supabase = await createServer();
  const trialPlanPriceId = process.env.STRIPE_PRICE_TRIAL_PLAN;

  if (!trialPlanPriceId) {
    throw new Error("Missing STRIPE_PRICE_TRIAL_PLAN");
  }

  try {
    const pin = generatePin();
    const pinHash = hashPin(pin);

    const requestHeaders = await headers();
    const timezone = requestHeaders.get("x-vercel-ip-timezone") ?? "UTC";
    const postalCode = requestHeaders.get("x-vercel-ip-postal-code") ?? null;
    const continent = requestHeaders.get("x-vercel-ip-continent") ?? null;
    const region = requestHeaders.get("x-vercel-ip-country-region") ?? null;
    const latitudeRaw = requestHeaders.get("x-vercel-ip-latitude");
    const longitudeRaw = requestHeaders.get("x-vercel-ip-longitude");
    const latitude = latitudeRaw ? parseFloat(latitudeRaw) : null;
    const longitude = longitudeRaw ? parseFloat(longitudeRaw) : null;

    const rpcParams = {
      p_store_name: args.storeName,
      p_register_name: args.registerName,
      p_employee_name: args.employeeName,
      p_country: args.country,
      p_currency_code: args.currencyCode,
      p_pin_hash: pinHash,
      p_city: args.city,
      p_store_type: args.storeType,
      p_employee_count: args.employeeCount,
      p_uses_pos_system: args.usesPosSystem,
      p_previous_pos_name: args.previousPosName,
      p_timezone: timezone,
      p_locale: args.lang,
      p_postal_code: postalCode,
      p_continent: continent,
      p_region: region,
      p_latitude: latitude,
      p_longitude: longitude,
    };

    const { data, error } = await supabase.rpc(
      "create_business_account",
      rpcParams,
    );

    if (error || !data) {
      return { data: null, error };
    }

    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    const businessId = extractBusinessId(data);
    const trialEndUnix = Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60;
    const trialEndIso = new Date(trialEndUnix * 1000).toISOString();
    const baseMetadata = {
      user_auth_id: user.id,
      business_id: businessId,
      lang: args.lang,
      name: args.employeeName,
      business_name: args.storeName,
    };

    const stripeCustomer = await stripe.customers.create({
      email: user.email || undefined,
      name: args.employeeName,
      business_name: args.storeName,
      metadata: baseMetadata,
    });

    await stripe.subscriptions.create({
      customer: stripeCustomer.id,
      items: [{ price: trialPlanPriceId }],
      trial_end: trialEndUnix,
      cancel_at_period_end: true,
      metadata: baseMetadata,
      trial_settings: {
        end_behavior: {
          missing_payment_method: "cancel",
        },
      },
    });

    const email = user.email;

    if (email) {
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://martpos.app";
      const ctaLink = `${baseUrl}/${args.lang}/store`;
      const normalizedLocale =
        args.lang === "en" ||
        args.lang === "es" ||
        args.lang === "es-CO" ||
        args.lang === "pt" ||
        args.lang === "fr"
          ? args.lang
          : "es";

      await sendBusinessOnboardingEmail({
        to: email,
        locale: normalizedLocale,
        trialEnd: new Date(trialEndIso),
        pin,
        ctaLink,
        idempotencyKey: `business-onboarding/${businessId ?? user.id}`,
      });
    }

    const responseData =
      data && !Array.isArray(data) && typeof data === "object"
        ? { ...(data as Record<string, unknown>), trial_end: trialEndIso }
        : data;

    return { data: responseData, error: null };
  } catch (error: unknown) {
    appLogger.error("BUSINESS", "Unhandled error creating business", {
      storeName: args.storeName,
      employeeName: args.employeeName,
      country: args.country,
      currencyCode: args.currencyCode,
      city: args.city,
      lang: args.lang,
      error,
    });
    return {
      data: null,
      error: toOperationalPostgrestError(error, {
        code: "CREATE_BUSINESS_FAILED",
        message:
          "No pudimos crear el negocio en este momento. Intenta nuevamente.",
      }),
    };
  }
}
