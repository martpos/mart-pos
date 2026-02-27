import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export type TrialWillEndLocale = "en" | "es" | "es-CO";
export type SubscriptionEndingReason = "trial" | "plan";

interface TrialWillEndEmailProps {
  locale: TrialWillEndLocale;
  reason: SubscriptionEndingReason;
  daysRemaining: number;
  endingDateLabel: string;
  billingUrl: string;
}

function getCopy(
  locale: TrialWillEndLocale,
  reason: SubscriptionEndingReason,
  daysRemaining: number,
) {
  const dayWordEn = daysRemaining === 1 ? "day" : "days";
  const dayWordEs = daysRemaining === 1 ? "día" : "días";

  if (locale === "en") {
    if (reason === "plan") {
      return {
        preview: `Your plan ends in ${daysRemaining} ${dayWordEn}.`,
        title: `Your plan ends in ${daysRemaining} ${dayWordEn}`,
        intro:
          "Keep your store running without interruptions. Reactivate or choose a plan before your access ends.",
        cta: "Manage my plan",
        urgency:
          "It only takes a minute and helps you avoid interruptions at checkout.",
        endingLabel: "End date",
        footer:
          "If you already updated your plan, you can ignore this email.",
      };
    }

    return {
      preview: `Your trial ends in ${daysRemaining} ${dayWordEn}.`,
      title: `Your trial ends in ${daysRemaining} ${dayWordEn}`,
      intro:
        "Keep your store running without interruptions. Activate your plan before your trial expires.",
      cta: "Choose my plan",
      urgency:
        "It only takes a minute and helps you avoid interruptions at checkout.",
      endingLabel: "Trial end date",
      footer: "If you already activated your plan, you can ignore this email.",
    };
  }

  if (reason === "plan") {
    return {
      preview: `Tu plan termina en ${daysRemaining} ${dayWordEs}.`,
      title: `Tu plan termina en ${daysRemaining} ${dayWordEs}`,
      intro:
        "Mantén tu tienda funcionando sin interrupciones. Reactiva o elige un plan antes de que finalice tu acceso.",
      cta: "Gestionar mi plan",
      urgency:
        "Te toma menos de 1 minuto y evita interrupciones en caja y operaciones.",
      endingLabel: "Fecha de finalización",
      footer:
        "Si ya actualizaste tu plan, puedes ignorar este correo sin problema.",
    };
  }

  return {
    preview: `Tu prueba termina en ${daysRemaining} ${dayWordEs}.`,
    title: `Tu prueba termina en ${daysRemaining} ${dayWordEs}`,
    intro:
      "Mantén tu tienda funcionando sin interrupciones. Activa tu plan antes de que termine tu prueba.",
    cta: "Elegir mi plan",
    urgency:
      "Te toma menos de 1 minuto y evita interrupciones en caja y operaciones.",
    endingLabel: "Fecha de finalización",
    footer:
      "Si ya activaste tu plan, puedes ignorar este correo sin problema.",
  };
}

export function getTrialWillEndSubject(
  locale: TrialWillEndLocale,
  reason: SubscriptionEndingReason,
  daysRemaining: number,
) {
  const dayWordEn = daysRemaining === 1 ? "day" : "days";
  const dayWordEs = daysRemaining === 1 ? "día" : "días";

  if (locale === "en") {
    if (reason === "plan") {
      return `Your Mart POS plan ends in ${daysRemaining} ${dayWordEn}`;
    }
    return `Your Mart POS trial ends in ${daysRemaining} ${dayWordEn}`;
  }

  if (reason === "plan") {
    return `Tu plan de Mart POS termina en ${daysRemaining} ${dayWordEs}`;
  }

  return `Tu prueba de Mart POS termina en ${daysRemaining} ${dayWordEs}`;
}

export function TrialWillEndEmail({
  locale,
  reason,
  daysRemaining,
  endingDateLabel,
  billingUrl,
}: TrialWillEndEmailProps) {
  const copy = getCopy(locale, reason, daysRemaining);

  return (
    <Html>
      <Head />
      <Preview>{copy.preview}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Heading style={styles.heading}>{copy.title}</Heading>
          <Text style={styles.text}>{copy.intro}</Text>

          <Section style={styles.notice}>
            <Text style={styles.noticeLabel}>{copy.endingLabel}</Text>
            <Text style={styles.noticeValue}>{endingDateLabel}</Text>
          </Section>

          <Section style={styles.buttonWrap}>
            <Button href={billingUrl} style={styles.button}>
              {copy.cta}
            </Button>
          </Section>

          <Text style={styles.textStrong}>{copy.urgency}</Text>
          <Text style={styles.footer}>{copy.footer}</Text>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: {
    backgroundColor: "#f6f9fc",
    fontFamily:
      '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
    margin: "0",
    padding: "24px 12px",
  },
  container: {
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    margin: "0 auto",
    maxWidth: "560px",
    padding: "28px",
  },
  heading: {
    color: "#111827",
    fontSize: "24px",
    lineHeight: "1.3",
    margin: "0 0 16px",
  },
  text: {
    color: "#374151",
    fontSize: "15px",
    lineHeight: "1.6",
    margin: "0 0 16px",
  },
  notice: {
    backgroundColor: "#f3f4f6",
    borderRadius: "10px",
    margin: "0 0 20px",
    padding: "14px 16px",
  },
  noticeLabel: {
    color: "#6b7280",
    fontSize: "12px",
    lineHeight: "1.4",
    margin: "0 0 2px",
    textTransform: "uppercase" as const,
  },
  noticeValue: {
    color: "#111827",
    fontSize: "16px",
    fontWeight: "700",
    lineHeight: "1.4",
    margin: "0",
  },
  buttonWrap: {
    margin: "0 0 16px",
    textAlign: "left" as const,
  },
  button: {
    backgroundColor: "#111827",
    borderRadius: "8px",
    color: "#ffffff",
    display: "inline-block",
    fontSize: "14px",
    fontWeight: "600",
    lineHeight: "1",
    padding: "12px 16px",
    textDecoration: "none",
  },
  textStrong: {
    color: "#111827",
    fontSize: "14px",
    fontWeight: "600",
    lineHeight: "1.6",
    margin: "0 0 8px",
  },
  footer: {
    color: "#6b7280",
    fontSize: "12px",
    lineHeight: "1.5",
    margin: "0",
  },
};
