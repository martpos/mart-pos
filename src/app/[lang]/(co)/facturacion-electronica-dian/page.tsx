import { getSiteConfig } from "@/lib/get-site-config";
import { absoluteUrl } from "@/lib/utils";
import { Metadata } from "next";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;

  if (lang !== "es-CO") {
    return {};
  }

  const siteConfig = getSiteConfig(lang);
  const baseUrl = siteConfig.url;
  const fullUrl = `${baseUrl}/es-CO/facturacion-electronica-dian`;

  const title = "Facturación Electrónica DIAN | Mart POS Colombia";
  const description =
    "Aprende cómo funciona la facturación electrónica DIAN en Colombia y cómo Mart POS te ayuda a cumplir la normativa. CUFE, validación, factura POS y más.";

  return {
    title,
    description,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: fullUrl,
      languages: {
        "es-CO": fullUrl,
      },
    },
    icons: "/favicon.ico",

    openGraph: {
      title,
      description,
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(
            `/es-CO/og?title=Facturación+Electrónica+DIAN`,
            "es-CO"
          ),
          width: 1200,
          height: 630,
          alt: "Mart POS Facturación Electrónica DIAN",
        },
      ],
      locale: "es_CO",
      type: "website",
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        absoluteUrl(`/es-CO/og?title=Facturación+Electrónica+DIAN`, "es-CO"),
      ],
    },
  };
}

export default async function Page() {
  return (
    <div className="w-full py-16">
      <div className="max-w-3xl mx-auto px-6 space-y-16">
        {/* HERO */}
        <section className="space-y-4 text-center">
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900">
            Facturación Electrónica DIAN con Mart POS
          </h1>
          <p className="text-lg text-gray-600">
            Cumple con la normativa colombiana sin complicaciones. Mart POS te
            ayuda a emitir comprobantes válidos y prepararte para la integración
            oficial con la DIAN.
          </p>
        </section>

        {/* QUE ES LA FACTURACION ELECTRONICA */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">
            ¿Qué es la Facturación Electrónica DIAN?
          </h2>
          <p className="text-gray-700 leading-relaxed">
            La <strong>facturación electrónica</strong> es un documento digital
            obligatorio para la mayoría de comercios en Colombia. La DIAN exige
            que cada factura cuente con un <strong>CUFE</strong> (Código Único
            de Factura Electrónica) y que sea validada electrónicamente antes de
            entregarla al cliente.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Esto reemplaza las facturas en papel tradicionales y garantiza
            control tributario, trazabilidad y cumplimiento legal.
          </p>
        </section>

        {/* OBLIGACIONES */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">
            ¿Quiénes están obligados a facturar electrónicamente?
          </h2>
          <p className="text-gray-700 leading-relaxed">
            La mayoría de comercios colombianos deben emitir factura
            electrónica, incluyendo:
          </p>

          <ul className="list-disc ml-6 space-y-2 text-gray-700">
            <li>Tiendas de barrio y minimercados</li>
            <li>Supermercados pequeños</li>
            <li>Papelerías</li>
            <li>Ferreterías</li>
            <li>Farmacias</li>
            <li>Tiendas de ropa y calzado</li>
            <li>
              Comercios con ventas superiores a los topes exigidos por la DIAN
            </li>
          </ul>

          <p className="text-gray-700 leading-relaxed">
            Si tu negocio vende bienes o servicios gravados con IVA, o si
            superas los ingresos mínimos definidos por la DIAN, estás en la
            obligación de facturar electrónicamente.
          </p>
        </section>

        {/* DIFERENCIA POS VS FACTURA ELECTRONICA */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">
            Diferencia entre <span className="font-bold">Factura POS</span> y{" "}
            <span className="font-bold">Factura Electrónica DIAN</span>
          </h2>

          <div className="space-y-3 text-gray-700 leading-relaxed">
            <p>
              La <strong>Factura POS</strong> es el documento que entregas en el
              punto de venta para operaciones rápidas. No siempre requiere
              información completa del cliente.
            </p>
            <p>
              La <strong>Factura Electrónica DIAN</strong> es un documento
              tributario oficial que debe ser validado por la DIAN antes o
              durante su expedición.
            </p>
          </div>

          <h3 className="font-semibold mt-4">Principales diferencias:</h3>
          <ul className="list-disc ml-6 space-y-2 text-gray-700">
            <li>La factura POS no reemplaza la factura electrónica.</li>
            <li>La factura electrónica siempre debe enviarse a la DIAN.</li>
            <li>La factura electrónica genera CUFE.</li>
            <li>
              La factura POS tiene usos limitados y está regulada por la
              Resolución 42.
            </li>
          </ul>
        </section>

        {/* QUE HARA MART POS */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">
            ¿Qué hará Mart POS para cumplir con la DIAN?
          </h2>

          <p className="text-gray-700 leading-relaxed">
            Mart POS está construyendo la integración oficial con la DIAN para
            que puedas emitir factura electrónica directamente desde tu tienda.
            El proceso incluirá:
          </p>

          <ul className="list-disc ml-6 space-y-2 text-gray-700">
            <li>Generación de factura electrónica desde el POS.</li>
            <li>Envío automático al proveedor tecnológico autorizado.</li>
            <li>Validación ante la DIAN en tiempo real.</li>
            <li>Generación del CUFE para cada factura.</li>
            <li>Consulta en línea de facturas emitidas.</li>
            <li>Creación de notas débito y crédito cuando sea necesario.</li>
          </ul>

          <p className="text-gray-700 leading-relaxed">
            Mientras la integración se completa, Mart POS permite emitir{" "}
            <strong>Factura POS</strong> y recibos válidos para la operación
            diaria del negocio.
          </p>
        </section>

        {/* ROADMAP */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">
            Roadmap de Integración con la DIAN
          </h2>

          <ol className="list-decimal ml-6 space-y-2 text-gray-700">
            <li>Análisis y cumplimiento de la Resolución 42 de la DIAN.</li>
            <li>Integración con proveedor tecnológico autorizado.</li>
            <li>Generación de CUFE y validación en ambiente de pruebas.</li>
            <li>
              Activación del ambiente de producción para comercios reales.
            </li>
          </ol>

          <p className="text-gray-700">
            Los comercios colombianos tendrán acceso prioritario durante el
            lanzamiento.
          </p>
        </section>

        {/* FAQ */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Preguntas frecuentes</h2>

          <div className="space-y-3">
            <div>
              <h3 className="font-semibold">
                ¿Necesito facturación electrónica obligatoriamente?
              </h3>
              <p className="text-gray-700">
                Sí, la mayoría de comercios en Colombia deben expedir factura
                electrónica, salvo casos muy específicos definidos por la DIAN.
              </p>
            </div>

            <div>
              <h3 className="font-semibold">
                ¿La factura POS reemplaza la factura electrónica?
              </h3>
              <p className="text-gray-700">
                No. La factura POS es solo para ventas rápidas; no reemplaza la
                factura electrónica.
              </p>
            </div>

            <div>
              <h3 className="font-semibold">
                ¿Cuándo estará disponible la integración DIAN en Mart POS?
              </h3>
              <p className="text-gray-700">
                Estamos trabajando activamente en la integración. Los usuarios
                en Colombia serán notificados tan pronto esté disponible en
                producción.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
