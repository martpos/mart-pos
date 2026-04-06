import {
  BusinessOnboardingEmail,
  BusinessOnboardingLocale,
  getBusinessOnboardingSubject,
} from "@/emails/business-onboarding-email";
import { Resend } from "resend";

interface SendBusinessOnboardingEmailParams {
  to: string;
  locale: BusinessOnboardingLocale;
  trialEnd: Date;
  pin: string;
  ctaLink: string;
  idempotencyKey: string;
}

function formatTrialEnd(locale: BusinessOnboardingLocale, date: Date) {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "full",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export async function sendBusinessOnboardingEmail({
  to,
  locale,
  trialEnd,
  pin,
  ctaLink,
  idempotencyKey,
}: SendBusinessOnboardingEmailParams) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM_EMAIL || "Mart POS <noreply@martpos.app>";
  const trialEndLabel = formatTrialEnd(locale, trialEnd);

  const { error } = await resend.emails.send(
    {
      from,
      to,
      subject: getBusinessOnboardingSubject(locale),
      react: BusinessOnboardingEmail({
        locale,
        trialEndLabel,
        pin,
        ctaLink,
      }),
    },
    {
      idempotencyKey,
    },
  );

  if (error) {
    throw new Error(error.message || "FAILED_TO_SEND_BUSINESS_ONBOARDING_EMAIL");
  }
}
