import {
  SubscriptionEndingReason,
  TrialWillEndEmail,
  TrialWillEndLocale,
  getTrialWillEndSubject,
} from "@/emails/trial-will-end-email";
import { Resend } from "resend";

interface SendTrialWillEndEmailParams {
  to: string;
  locale: TrialWillEndLocale;
  reason: SubscriptionEndingReason;
  daysRemaining: number;
  endingDate: Date;
  billingUrl: string;
}

function formatEndingDate(locale: TrialWillEndLocale, date: Date) {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "full",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export async function sendTrialWillEndEmail({
  to,
  locale,
  reason,
  daysRemaining,
  endingDate,
  billingUrl,
}: SendTrialWillEndEmailParams) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM_EMAIL || "Mart POS <noreply@martpos.app>";
  const endingDateLabel = formatEndingDate(locale, endingDate);

  await resend.emails.send({
    from,
    to,
    subject: getTrialWillEndSubject(locale, reason, daysRemaining),
    react: TrialWillEndEmail({
      locale,
      reason,
      daysRemaining,
      endingDateLabel,
      billingUrl,
    }),
  });
}
