"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";
import { Resend } from "resend";
import crypto from "crypto";
import Stripe from "stripe";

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

function getEmailCopy(lang: string) {
  if (lang === "en") {
    return {
      welcomeSubject: "Welcome to Mart POS",
      welcomeBody:
        "Your store setup is complete. You can start selling right away.",
      securitySubject: "Your POS access PIN",
      securityBody:
        "This is your initial POS PIN. We recommend changing it after your first login.",
      actionLabel: "Go to Mart POS",
    };
  }

  return {
    welcomeSubject: "Bienvenido a Mart POS",
    welcomeBody: "Tu configuración quedó lista. Ya puedes empezar a vender.",
    securitySubject: "Tu PIN de acceso al POS",
    securityBody:
      "Este es tu PIN inicial. Te recomendamos cambiarlo después del primer ingreso.",
    actionLabel: "Ir a Mart POS",
  };
}

export async function createBusinessAction(
  args: CreateBusinessArgs,
): Promise<{ data: any | null; error: PostgrestError | null }> {
  const supabase = await createServer();

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-10-29.clover",
  });

  const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

  try {
    const pin = generatePin();
    const pinHash = hashPin(pin);

    const { data, error } = await supabase.rpc("create_business_account", {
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
    });

    if (error || !data) {
      return { data: null, error };
    }

    if (resend) {
      const { data: userData } = await supabase.auth.getUser();
      const email = userData?.user?.email;

      if (email) {
        const copy = getEmailCopy(args.lang);
        const baseUrl =
          process.env.NEXT_PUBLIC_SITE_URL || "https://martpos.app";
        const ctaLink = `${baseUrl}/${args.lang}/store`;

        await resend.emails.send({
          from: "Mart POS <noreply@martpos.app>",
          to: email,
          subject: copy.welcomeSubject,
          html: `
            <h2>${copy.welcomeSubject}</h2>
            <p>${copy.welcomeBody}</p>
            <a href="${ctaLink}" style="display:inline-block;background:#111;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">${copy.actionLabel}</a>
          `,
        });

        await resend.emails.send({
          from: "Mart POS <noreply@martpos.app>",
          to: email,
          subject: copy.securitySubject,
          html: `
            <h2>${copy.securitySubject}</h2>
            <p>${copy.securityBody}</p>
            <p style="font-size:18px;font-weight:600;letter-spacing:2px">${pin}</p>
          `,
        });
      }
    }

    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    const customer = await stripe.customers.create({
      email: user.email ?? undefined,
      name: args.employeeName,
      business_name: args.storeName,
      metadata: {
        user_auth_id: user.id,
        business_id: data.business_id,
        lang: args.lang,
      },
    });

    const trialDays = 30;
    const trialEnd = Math.floor(Date.now() / 1000) + trialDays * 86400;

    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [
        {
          price: "price_1T1JbCRr4w2Na2gn4awUTqOB",
        },
      ],

      trial_end: trialEnd,
      cancel_at: trialEnd,
      payment_behavior: "default_incomplete",
      collection_method: "charge_automatically",
      metadata: {
        user_auth_id: user.id,
        business_id: data.business_id,
        lang: args.lang,
      },
    });

    console.log(subscription);

    return { data, error: null };
  } catch (error: any) {
    console.log(error);
    return { data: null, error };
  }
}
