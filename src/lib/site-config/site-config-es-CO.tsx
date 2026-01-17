import { Icons } from "@/components/icons";

export const siteConfig = {
  name: "Mart POS",
  description:
    "El punto de venta moderno para tiendas en Colombia. Simple, rápido y listo para usar desde cualquier navegador. Ideal para Supermercados, tiendas de barrio y pequeños supermercados.",
  url:
    process.env.NODE_ENV === "production"
      ? "https://martpos.app"
      : "http://localhost:3000",
  keywords: [
    "Mart POS",
    "Sistema POS Colombia",
    "Punto de venta Colombia",
    "POS para tiendas",
    "POS en la nube",
    "Software para negocios",
    "Control de inventario",
    "Caja registradora",
    "Ventas rápidas",
    "Facturación electrónica DIAN",
    "POS moderno",
    "POS multi tienda",
    "Supermercados Colombia",
  ],
  links: {
    email: "contact@martpos.app",
  },

  header: [
    {
      trigger: "Funciones",
      content: {
        main: {
          icon: <Icons.logo className="h-6 w-6" />,
          title: "Todo lo que tu tienda en Colombia necesita",
          description:
            "Funciones esenciales para administrar ventas, inventario, empleados, cajas y operaciones diarias.",
          href: "#features",
        },
        items: [
          {
            href: "#",
            title: "Ventas rápidas",
            description:
              "Busca, escanea, cobra y genera comprobantes con QR al instante. Ideal para Supermercados y tiendas de barrio.",
          },
          {
            href: "#",
            title: "Inventario completo",
            description:
              "Productos, categorías, stock por tienda y movimientos registrados automáticamente.",
          },
          {
            href: "#",
            title: "Empleados y roles",
            description:
              "Propietario, administrador y cajero con permisos definidos y seguridad por PIN.",
          },
          {
            href: "#",
            title: "Cajas registradoras",
            description:
              "Sesiones seguras, control por PIN y operaciones protegidas para evitar errores.",
          },
          {
            href: "#",
            title: "Múltiples tiendas",
            description:
              "Administra sucursales o varias tiendas desde una sola cuenta en tiempo real.",
          },
        ],
      },
    },
    {
      trigger: "Soluciones",
      content: {
        items: [
          {
            title: "Para tiendas pequeñas",
            href: "#",
            description:
              "Ideal para tiendas de barrio y negocios que necesitan vender rápido y sin complicaciones.",
          },
          {
            title: "Negocios en crecimiento",
            href: "#",
            description:
              "Control de inventario, empleados y cajas para operaciones con más flujo y productos.",
          },
          {
            title: "Cadenas y múltiples locales",
            href: "#",
            description:
              "Gestiona varias tiendas con sincronización en tiempo real y administración centralizada.",
          },
        ],
      },
    },
    {
      href: "/blog",
      label: "Blog",
    },
  ],

  faqs: [
    {
      id: "faq-1",
      question: "¿Qué es Mart POS?",
      answer: (
        <span>
          Es un sistema de punto de venta moderno en la nube diseñado para
          tiendas en Colombia. Te permite vender, controlar inventario y
          administrar Supermercados, tiendas de barrio y pequeños supermercados
          desde cualquier dispositivo, sin instalaciones ni equipos especiales.
        </span>
      ),
    },
    {
      id: "faq-2",
      question: "¿Cómo empiezo a usarlo?",
      answer: (
        <span>
          Crea tu cuenta, agrega tus productos, configura una caja y empieza a
          vender. Todo está diseñado para funcionar en minutos, incluso si nunca
          has usado un POS antes.
        </span>
      ),
    },
    {
      id: "faq-3",
      question: "¿Qué tipo de negocios usan Mart POS?",
      answer: (
        <span>
          Supermercados, tiendas de barrio, supermercados pequeños, papelerías,
          ferreterías, farmacias, tiendas de ropa, panaderías y cualquier
          negocio que venda productos físicos en Colombia.
        </span>
      ),
    },
    {
      id: "faq-4",
      question: "¿Necesito conocimientos técnicos?",
      answer: (
        <span>
          No. Mart POS está diseñado para ser sencillo: cualquier persona puede
          dominarlo desde el primer día sin experiencia técnica.
        </span>
      ),
    },
    {
      id: "faq-5",
      question: "¿Mis datos están seguros?",
      answer: (
        <span>
          Sí. Tus datos se almacenan de forma segura en la nube con tecnología
          moderna y se sincronizan automáticamente en todos tus dispositivos.
        </span>
      ),
    },
    {
      id: "faq-6",
      question: "¿Necesito internet para usarlo?",
      answer: (
        <span>
          Sí, Mart POS requiere conexión a internet. Estamos trabajando en un
          modo limitado sin conexión para funciones clave, pensado especialmente
          para tiendas en zonas con conectividad inestable.
        </span>
      ),
    },
    {
      id: "faq-7",
      question: "¿Puedo usarlo en varios dispositivos a la vez?",
      answer: (
        <span>
          Sí. Puedes tener varias cajas registradoras operando simultáneamente,
          todas sincronizadas en tiempo real.
        </span>
      ),
    },
    {
      id: "faq-8",
      question: "¿Mart POS tendrá integración con la DIAN?",
      answer: (
        <span>
          Sí. Estamos trabajando en la integración con{" "}
          <strong>facturación electrónica DIAN</strong>
          para que puedas emitir facturas electrónicas directamente desde Mart
          POS. Esta función estará disponible próximamente.
        </span>
      ),
    },
    {
      id: "faq-9",
      question: "¿Ofrecen soporte?",
      answer: (
        <span>
          Sí, ofrecemos soporte por correo y chat para ayudarte cuando lo
          necesites.
        </span>
      ),
    },
    {
      id: "faq-pricing-1",
      question: "¿Mart POS tiene prueba gratuita?",
      answer: (
        <span>
          Sí. Puedes iniciar una <strong>prueba gratuita de 30 dias</strong> sin
          necesidad de tarjeta de crédito. Durante la prueba tendrás acceso a
          las funciones del plan seleccionado.
        </span>
      ),
    },
    {
      id: "faq-pricing-2",
      question: "¿Cuánto cuesta Mart POS en Colombia?",
      answer: (
        <span>
          Mart POS ofrece planes en <strong>pesos colombianos (COP)</strong>,
          adaptados al tamaño de tu negocio. Puedes pagar de forma mensual o
          ahorrar eligiendo un plan anual.
        </span>
      ),
    },
    {
      id: "faq-pricing-3",
      question: "¿Cuál es la diferencia entre plan mensual y anual?",
      answer: (
        <span>
          El <strong>plan mensual</strong> te permite pagar mes a mes con mayor
          flexibilidad. El <strong>plan anual</strong> ofrece un ahorro
          significativo al pagar todo el año por adelantado.
        </span>
      ),
    },
  ],

  footer: [
    {
      title: "Producto",
      links: [
        { href: "/", text: "POS" },
        {
          href: "/mpos-core",
          text: "MPOS-Core",
        },
        {
          href: "/es-CO/facturacion-electronica-dian",
          text: "Facturación Electrónica DIAN",
        },
      ],
    },
    {
      title: "Precios",
      links: [
        { href: "/pricing", text: "Planes y precios" },
        { href: "/pricing/monthly", text: "Planes mensuales" },
        { href: "/pricing/yearly", text: "Planes anuales" },
        { href: "/pricing/compare", text: "Comparar planes" },
      ],
    },

    {
      title: "Compañía",
      links: [{ href: "/blog", text: "Blog", icon: null }],
    },
  ],
};

export type SiteConfig = typeof siteConfig;
export type SiteConfigHeader = (typeof siteConfig)["header"][number];
export type SiteConfigFAQ = (typeof siteConfig)["faqs"][number];
export type SiteConfigFooter = (typeof siteConfig)["footer"][number];
