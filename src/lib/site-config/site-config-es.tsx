import { Icons } from "@/components/icons";

export const siteConfig = {
  name: "Mart POS",
  description:
    "El punto de venta moderno para tiendas. Simple, rápido y listo para usar desde cualquier navegador.",
  url:
    process.env.NODE_ENV === "production"
      ? "https://martpos.app"
      : "http://localhost:3000",
  keywords: [
    "Mart POS",
    "Sistema POS",
    "Punto de venta",
    "POS para tiendas",
    "POS en la nube",
    "Software para negocios",
    "Control de inventario",
    "Caja registradora",
    "Ventas rápidas",
    "Sistema de facturación",
    "POS moderno",
    "POS multi tienda",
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
          title: "Todo lo que tu tienda necesita",
          description:
            "Funciones esenciales para administrar ventas, inventario, empleados y cajas.",
          href: "#features",
        },
        items: [
          {
            href: "#",
            title: "Ventas rápidas",
            description:
              "Busca, escanea, cobra y genera comprobantes con QR al instante.",
          },
          {
            href: "#",
            title: "Inventario completo",
            description:
              "Productos, categorías, stock y movimientos registrados automáticamente.",
          },
          {
            href: "#",
            title: "Empleados y roles",
            description:
              "Propietario, administrador y cajero con permisos definidos.",
          },
          {
            href: "#",
            title: "Cajas registradoras",
            description: "Sesiones, control por PIN y operaciones protegidas.",
          },
          {
            href: "#",
            title: "Múltiples tiendas",
            description: "Administra varias tiendas desde la misma cuenta.",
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
            description: "Todo lo necesario para empezar a vender en minutos.",
          },
          {
            title: "Negocios en crecimiento",
            href: "#",
            description:
              "Control de inventario, empleados y cajas para operaciones más grandes.",
          },
          {
            title: "Cadenas y múltiples locales",
            href: "#",
            description:
              "Gestiona varias tiendas con sincronización en tiempo real.",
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
          Es un sistema de punto de venta moderno en la nube. Te permite vender,
          controlar inventario y administrar tus tiendas desde cualquier
          dispositivo, sin instalaciones ni equipos especiales.
        </span>
      ),
    },
    {
      id: "faq-2",
      question: "¿Cómo empiezo a usarlo?",
      answer: (
        <span>
          Crea tu cuenta, agrega tus productos, configura una caja y empieza a
          vender. Todo está diseñado para funcionar en minutos.
        </span>
      ),
    },
    {
      id: "faq-3",
      question: "¿Qué tipo de negocios usan Mart POS?",
      answer: (
        <span>
          Tiendas de barrio, Supermercados, ropa, papelerías, ferreterías,
          farmacias, panaderías y cualquier negocio que venda productos físicos.
        </span>
      ),
    },
    {
      id: "faq-4",
      question: "¿Necesito conocimientos técnicos?",
      answer: (
        <span>
          No. Mart POS es muy sencillo de usar: cualquier persona puede
          dominarlo desde el primer día.
        </span>
      ),
    },
    {
      id: "faq-5",
      question: "¿Mis datos están seguros?",
      answer: (
        <span>
          Sí. Tus datos se almacenan de forma segura en la nube y se sincronizan
          automáticamente en todos tus dispositivos.
        </span>
      ),
    },
    {
      id: "faq-6",
      question: "¿Necesito internet para usarlo?",
      answer: (
        <span>
          Sí, Mart POS requiere conexión a internet. Estamos trabajando en un
          modo limitado sin conexión para funciones clave.
        </span>
      ),
    },
    {
      id: "faq-7",
      question: "¿Puedo usarlo en varios dispositivos a la vez?",
      answer: (
        <span>
          Sí. Puedes tener varias cajas registradoras funcionando al mismo
          tiempo, todas sincronizadas en tiempo real.
        </span>
      ),
    },
    {
      id: "faq-8",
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
      question: "¿Cuánto cuesta Mart POS?",
      answer: (
        <span>
          Mart POS ofrece planes flexibles adaptados al tamaño de tu negocio.
          Puedes pagar de forma mensual o ahorrar eligiendo un plan anual.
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
        { href: "/", text: "POS", icon: <Icons.logo className="w-5!" /> },
        {
          href: "/mpos-core",
          text: "MPOS-Core",
          icon: <Icons.mpos_core_logo className="w-5! h-5!" />,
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
      title: "Empresa",
      links: [{ href: "/blog", text: "Blog", icon: null }],
    },
  ],
};

export type SiteConfig = typeof siteConfig;
export type SiteConfigHeader = (typeof siteConfig)["header"][number];
export type SiteConfigFAQ = (typeof siteConfig)["faqs"][number];
export type SiteConfigFooter = (typeof siteConfig)["footer"][number];
