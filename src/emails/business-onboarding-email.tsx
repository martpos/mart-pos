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

export type BusinessOnboardingLocale = "en" | "es" | "es-CO" | "pt" | "fr";

interface BusinessOnboardingEmailProps {
  locale: BusinessOnboardingLocale;
  trialEndLabel: string;
  pin: string;
  ctaLink: string;
}

function getCopy(locale: BusinessOnboardingLocale) {
  if (locale === "en") {
    return {
      preview: "Your store is ready. Here is your trial info and POS PIN.",
      subject: "Welcome to Mart POS - Trial activated",
      title: "Your store is ready",
      intro:
        "Your 30-day free trial is active now. You can start selling right away.",
      trialEnds: "Trial ends",
      pinTitle: "Your POS access PIN",
      pinBody:
        "Use this PIN to access the POS. For security, change it after your first login.",
      actionLabel: "Go to Mart POS",
      footer:
        "This is a transactional email related to your account setup.",
    };
  }

  if (locale === "pt") {
    return {
      preview: "Sua loja está pronta. Aqui estão o trial e o PIN do POS.",
      subject: "Bem-vindo ao Mart POS - Teste ativado",
      title: "Sua loja está pronta",
      intro:
        "Seu teste gratuito de 30 dias já está ativo. Você pode começar a vender agora.",
      trialEnds: "Fim do teste",
      pinTitle: "Seu PIN de acesso ao POS",
      pinBody:
        "Use este PIN para acessar o POS. Por segurança, altere após o primeiro login.",
      actionLabel: "Ir para Mart POS",
      footer:
        "Este é um e-mail transacional relacionado à configuração da sua conta.",
    };
  }

  if (locale === "fr") {
    return {
      preview: "Votre boutique est prête. Voici votre essai et votre code PIN.",
      subject: "Bienvenue sur Mart POS - Essai activé",
      title: "Votre boutique est prête",
      intro:
        "Votre essai gratuit de 30 jours est actif. Vous pouvez commencer à vendre dès maintenant.",
      trialEnds: "Fin de l'essai",
      pinTitle: "Votre code PIN d'accès POS",
      pinBody:
        "Utilisez ce PIN pour accéder au POS. Pour plus de sécurité, modifiez-le après la première connexion.",
      actionLabel: "Aller à Mart POS",
      footer:
        "Cet e-mail transactionnel concerne la configuration de votre compte.",
    };
  }

  return {
    preview: "Tu tienda está lista. Aquí están tu prueba y PIN del POS.",
    subject: "Bienvenido a Mart POS - Prueba activada",
    title: "Tu tienda está lista",
    intro:
      "Tu prueba gratuita de 30 días ya está activa. Puedes empezar a vender de inmediato.",
    trialEnds: "Fecha de finalización",
    pinTitle: "Tu PIN de acceso al POS",
    pinBody:
      "Usa este PIN para ingresar al POS. Por seguridad, cámbialo después del primer acceso.",
    actionLabel: "Ir a Mart POS",
    footer:
      "Este es un correo transaccional relacionado con la configuración de tu cuenta.",
  };
}

export function getBusinessOnboardingSubject(locale: BusinessOnboardingLocale) {
  return getCopy(locale).subject;
}

export function BusinessOnboardingEmail({
  locale,
  trialEndLabel,
  pin,
  ctaLink,
}: BusinessOnboardingEmailProps) {
  const copy = getCopy(locale);

  return (
    <Html lang={locale}>
      <Head />
      <Preview>{copy.preview}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Text style={styles.brand}>Mart POS</Text>
          <Heading style={styles.heading}>{copy.title}</Heading>
          <Text style={styles.text}>{copy.intro}</Text>

          <Section style={styles.metaWrap}>
            <Text style={styles.metaLabel}>{copy.trialEnds}</Text>
            <Text style={styles.metaValue}>{trialEndLabel}</Text>
          </Section>

          <Section style={styles.pinWrap}>
            <Text style={styles.panelLabel}>{copy.pinTitle}</Text>
            <Text style={styles.pin}>{pin}</Text>
            <Text style={styles.textSmall}>{copy.pinBody}</Text>
          </Section>

          <Section style={styles.buttonWrap}>
            <Button href={ctaLink} style={styles.button}>
              {copy.actionLabel}
            </Button>
          </Section>

          <Text style={styles.footer}>{copy.footer}</Text>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: {
    backgroundColor: "#fafafa",
    fontFamily:
      '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif',
    margin: "0",
    padding: "36px 12px",
  },
  container: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)",
    margin: "0 auto",
    maxWidth: "560px",
    padding: "40px 34px 32px",
  },
  brand: {
    color: "#111827",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.12em",
    margin: "0 0 18px",
    textTransform: "uppercase" as const,
  },
  heading: {
    color: "#111827",
    fontSize: "32px",
    letterSpacing: "-0.02em",
    lineHeight: "1.12",
    margin: "0 0 16px",
  },
  text: {
    color: "#374151",
    fontSize: "15px",
    lineHeight: "1.7",
    margin: "0 0 24px",
  },
  metaWrap: {
    margin: "0 0 18px",
    padding: "0",
  },
  metaLabel: {
    color: "#6b7280",
    fontSize: "12px",
    fontWeight: "500",
    lineHeight: "1.4",
    margin: "0 0 2px",
  },
  metaValue: {
    color: "#111827",
    fontSize: "16px",
    fontWeight: "700",
    lineHeight: "1.4",
    margin: "0",
  },
  pinWrap: {
    backgroundColor: "#f9fafb",
    borderRadius: "12px",
    margin: "0 0 26px",
    padding: "16px",
  },
  textSmall: {
    color: "#4b5563",
    fontSize: "13px",
    lineHeight: "1.55",
    margin: "8px 0 0",
  },
  panelLabel: {
    color: "#6b7280",
    fontSize: "12px",
    fontWeight: "500",
    lineHeight: "1.4",
    margin: "0 0 8px",
  },
  pin: {
    backgroundColor: "#111827",
    borderRadius: "8px",
    color: "#ffffff",
    display: "inline-block",
    fontSize: "20px",
    fontWeight: "700",
    letterSpacing: "0.18em",
    lineHeight: "1",
    margin: "2px 0 0",
    padding: "10px 14px",
  },
  buttonWrap: { margin: "0 0 10px" },
  button: {
    backgroundColor: "#111827",
    borderRadius: "8px",
    boxSizing: "border-box" as const,
    color: "#ffffff",
    display: "inline-block",
    fontSize: "14px",
    fontWeight: "600",
    lineHeight: "1",
    padding: "12px 18px",
    textDecoration: "none",
  },
  footer: {
    color: "#6b7280",
    fontSize: "12px",
    lineHeight: "1.6",
    margin: "10px 0 0",
  },
};

BusinessOnboardingEmail.PreviewProps = {
  locale: "es",
  trialEndLabel: "20 de mayo de 2026",
  pin: "123456",
  ctaLink: "https://martpos.app/es/store",
} satisfies BusinessOnboardingEmailProps;
