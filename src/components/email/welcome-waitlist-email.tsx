import {
  Html,
  Head,
  Preview,
  Tailwind,
  Body,
  Container,
  Section,
  Img,
  Heading,
  Text,
  Button,
} from "@react-email/components";

export function WelcomeWaitlistEmail() {
  return (
    <Html lang="es">
      <Head />
      <Preview>Gracias por unirte a la lista de espera de Mart POS</Preview>
      <Tailwind>
        <Body className="bg-white font-sans">
          <Container className="mx-auto max-w-xl px-6 py-10 bg-gray-50 rounded-md">
            <Section className="text-center">
              <Img
                src="https://res.cloudinary.com/jeffersoncloud/image/upload/v1752859162/mart-pos/mart-logo-social_l6sv0b.png"
                alt="Mart POS"
                className="mx-auto rounded-md overflow-hidden invert mb-4"
                width="60"
                height="60"
              />
              <Heading className="text-2xl font-bold text-gray-900 mb-2">
                ¡Gracias por unirte a la lista de espera!
              </Heading>
              <Text className="text-gray-700 text-base leading-relaxed mb-4">
                Estamos preparando algo especial para ti. Muy pronto podrás
                probar <strong>Mart POS</strong>, el sistema de punto de venta
                pensado para negocios reales.
              </Text>
              <Text className="text-gray-700 text-base leading-relaxed mb-4">
                Serás uno de los primeros en enterarte cuando abramos acceso.
                Mientras tanto, síguenos en redes para estar al día.
              </Text>
              <Button
                href="https://martpos.app"
                className="bg-black text-white font-semibold px-5 py-3 rounded-md text-sm"
              >
                Visitar sitio web
              </Button>
              <Text className="text-sm text-gray-500 mt-8">
                Si tienes preguntas, contáctanos en{" "}
                <a href="mailto:support@martpos.app" className="text-black">
                  support@martpos.app
                </a>
              </Text>
              <Text className="text-xs text-gray-400 mt-4">
                © {new Date().getFullYear()} Mart POS. Todos los derechos
                reservados.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
