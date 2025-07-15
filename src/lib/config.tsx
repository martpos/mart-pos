import { Icons } from "@/components/icons";

export const BLUR_FADE_DELAY = 0.15;

export const siteConfig = {
  name: "MART POS",
  description:
    "Tu punto de venta ideal. listo en minutos. Fácil, rápido y para siempre.",
  url:
    process.env.NODE_ENV === "production"
      ? "https://martpos.app"
      : "http://localhost:3000",
  keywords: [
    "MartPOS",
    "Sistema POS",
    "Punto de venta para tiendas",
    "POS para Colombia",
    "POS en la nube",
    "SaaS para tiendas",
    "Sistema de facturación",
    "Next.js",
    "React",
    "Tailwind CSS",
    "Software para negocios",
    "Gestión de tiendas",
    "Inventario y ventas",
    "Caja registradora digital",
    "POS moderno",
    "POS con control de inventario",
  ],
  links: {
    email: "contact@martpos.app",
    // twitter: "https://twitter.com/magicuidesign",
    // discord: "https://discord.gg/87p2vpsat5",
    // github: "https://github.com/magicuidesign/magicui",
    // instagram: "https://instagram.com/magicuidesign/",
  },
  header: [
    {
      trigger: "Funciones",
      content: {
        main: {
          icon: <Icons.logo className="h-6 w-6" />,
          title: "Automatización con IA",
          description:
            "Optimiza tu flujo de trabajo con automatización inteligente.",
          href: "#",
        },
        items: [
          {
            href: "#",
            title: "Automatización de tareas",
            description: "Automatiza tareas repetitivas y ahorra tiempo.",
          },
          {
            href: "#",
            title: "Optimización de procesos",
            description: "Mejora tus procesos con análisis impulsados por IA.",
          },
          {
            href: "#",
            title: "Agendamiento inteligente",
            description: "Programación automática para máxima eficiencia.",
          },
        ],
      },
    },
    {
      trigger: "Soluciones",
      content: {
        items: [
          {
            title: "Para pequeños negocios",
            href: "#",
            description:
              "Soluciones de automatización hechas para empresas en crecimiento.",
          },
          {
            title: "Empresas",
            href: "#",
            description:
              "Automatización escalable para grandes organizaciones.",
          },
          {
            title: "Desarrolladores",
            href: "#",
            description:
              "APIs y herramientas de integración para desarrolladores.",
          },
          {
            title: "Salud",
            href: "#",
            description:
              "Automatización especializada para flujos de trabajo en salud.",
          },
          {
            title: "Finanzas",
            href: "#",
            description: "Automatiza procesos financieros con IA.",
          },
          {
            title: "Educación",
            href: "#",
            description:
              "Agiliza tareas administrativas en instituciones educativas.",
          },
        ],
      },
    },
    {
      href: "/blog",
      label: "Blog",
    },
  ],
  pricing: [
    {
      name: "INICIAL",
      href: "#",
      price: "$9",
      period: "mes",
      yearlyPrice: "$6",
      features: [
        "1 Inventario",
        "1 Caja registradora",
        "Hasta 1,500 productos",
        "Reportes de cierre diarios",
        "Facturación automática",
        "Control de permisos basado en inventario",
        "Almacenamiento y sincronización en la nube",
      ],
      description: "Ideal para tiendas pequeñas y negocios individuales",
      buttonText: "Comenzar",
      isPopular: false,
    },
    {
      name: "CRECER",
      href: "#",
      price: "$25",
      period: "mes",
      yearlyPrice: "$23",
      features: [
        "Hasta 10 Inventarios",
        "Hasta 5 Cajas registradoras",
        "Productos ilimitados",
        "Reportes de cierre diarios",
        "Facturación automática",
        "Control de permisos basado en inventario",
        "Almacenamiento y sincronización en la nube",
      ],
      description: "Perfecto para negocios en expansión con mayor volumen",
      buttonText: "Elegir plan",
      isPopular: true,
    },
    {
      name: "ESCALAR",
      href: "#",
      price: "$49",
      period: "mes",
      yearlyPrice: "$47",
      features: [
        "Inventarios ilimitados",
        "Cajas registradoras ilimitadas",
        "Productos ilimitados",
        "Reportes de cierre diarios",
        "Facturación automática",
        "Control de permisos basado en inventario",
        "Almacenamiento y sincronización en la nube",
      ],
      description: "Diseñado para grandes tiendas o cadenas de alto volumen",
      buttonText: "Contactar ventas",
      isPopular: false,
    },
  ],
  faqs: [
    {
      question: "¿Qué es Mart POS y para qué sirve?",
      answer: (
        <span>
          Mart POS es un sistema moderno y basado en la nube que facilita la
          gestión de tu negocio. Con él puedes controlar inventarios, ventas y
          operaciones desde cualquier dispositivo, sin complicaciones técnicas
          ni necesidad de hardware caro.
        </span>
      ),
    },
    {
      question: "¿Cómo puedo empezar a usar Mart POS?",
      answer: (
        <span>
          Solo necesitas registrarte, crear tu inventario, configurar tu caja
          registradora y empezar a vender. Todo está diseñado para que puedas
          manejar tu negocio fácilmente, sin complicaciones ni procesos largos.
        </span>
      ),
    },
    {
      question: "¿Para qué tipos de negocios es adecuado Mart POS?",
      answer: (
        <span>
          Mart POS está pensado para negocios que venden productos físicos, como
          tiendas de ropa, ferreterías, panaderías, farmacias y supermercados
          pequeños. No está diseñado para restaurantes ni para negocios que solo
          ofrecen servicios.
        </span>
      ),
    },
    {
      question: "¿Necesito ser un experto en tecnología para usar Mart POS?",
      answer: (
        <span>
          No, para nada. Mart POS es muy fácil e intuitivo, pensado para que
          cualquier persona, sin importar su nivel técnico, pueda usarlo desde
          el primer día y administrar su negocio sin complicaciones.
        </span>
      ),
    },
    {
      question: "¿Cómo protege Mart POS la seguridad de mis datos?",
      answer: (
        <span>
          Todos tus datos, incluyendo productos, ventas e inventarios, se
          almacenan de forma segura en la nube. Además, se sincronizan
          automáticamente en todos tus dispositivos para que tengas acceso
          rápido y seguro desde cualquier lugar.
        </span>
      ),
    },
    {
      question: "¿Mart POS funciona sin conexión a internet?",
      answer: (
        <span>
          Mart POS está diseñado principalmente para funcionar con conexión a
          internet, ya que depende de la nube para sincronizar datos. Sin
          embargo, estamos trabajando para mejorar la experiencia en modos con
          conectividad limitada.
        </span>
      ),
    },
    {
      question: "¿Puedo usar Mart POS en varios dispositivos al mismo tiempo?",
      answer: (
        <span>
          Sí, Mart POS sincroniza en tiempo real todos tus dispositivos, por lo
          que puedes operar con varias cajas registradoras o dispositivos sin
          perder información ni duplicar trabajo.
        </span>
      ),
    },
    {
      question: "¿Ofrecen soporte si tengo dudas o problemas?",
      answer: (
        <span>
          Claro, contamos con un equipo de soporte listo para ayudarte vía
          correo electrónico y chat para que puedas resolver cualquier duda o
          inconveniente rápidamente.
        </span>
      ),
    },
  ],

  footer: [
    {
      title: "Producto",
      links: [
        { href: "/", text: "Sistema POS", icon: null },
        { href: "/#features", text: "Funciones", icon: null },
        // { href: "#", text: "Precios", icon: null },
        // { href: "#", text: "Documentación", icon: null },
      ],
    },
    {
      title: "Empresa",
      links: [
        // { href: "#", text: "Sobre nosotros", icon: null },
        { href: "/blog", text: "Blog", icon: null },
        {
          href: "https://www.facebook.com/profile.php?id=61578145828096",
          text: "Facebook",
          icon: null,
        },
        {
          href: "https://www.instagram.com/mart.pos/",
          text: "Instagram",
          icon: null,
        },
      ],
    },
    {
      title: "Recursos",
      links: [{ href: "#", text: "Contacto", icon: null }],
    },
  ],
};

export type SiteConfig = typeof siteConfig;
export type SiteConfigHeader = (typeof siteConfig)["header"][number];
export type SiteConfigPricing = (typeof siteConfig)["pricing"][number];
export type SiteConfigFAQ = (typeof siteConfig)["faqs"][number];
export type SiteConfigFooter = (typeof siteConfig)["footer"][number];
