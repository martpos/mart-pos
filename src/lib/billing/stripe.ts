import Stripe from "stripe";

export const stripeEnvironment =
  process.env.NEXT_PUBLIC_STRIPE_ENV?.trim().toLowerCase() === "test"
    ? "test"
    : "live";

const defaultSecretKey = process.env.STRIPE_SECRET_KEY;
const testSecretKey = process.env.STRIPE_SECRET_TEST_KEY;

const stripeSecretKey =
  stripeEnvironment === "test"
    ? defaultSecretKey?.startsWith("sk_test_")
      ? defaultSecretKey
      : testSecretKey
    : defaultSecretKey;

if (!stripeSecretKey) {
  throw new Error(
    `Missing Stripe secret key for environment "${stripeEnvironment}"`,
  );
}

export const stripe = new Stripe(stripeSecretKey, {
  apiVersion: "2025-10-29.clover",
});
