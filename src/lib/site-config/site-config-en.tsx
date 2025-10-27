import { Icons } from "@/components/icons";

export const siteConfig = {
  name: "MART POS",
  description:
    "Your smart point of sale system. Set up in minutes. Simple, fast, and built to last.",
  url:
    process.env.NODE_ENV === "production"
      ? "https://martpos.app"
      : "http://localhost:3000",
  keywords: [
    "MartPOS",
    "POS System",
    "Retail POS",
    "Cloud POS",
    "Retail SaaS",
    "Billing software",
    "Business software",
    "Inventory management",
    "Sales tracking",
    "Digital cash register",
    "Modern POS",
    "Inventory control",
  ],
  links: {
    email: "contact@martpos.app",
  },
  header: [
    {
      trigger: "Features",
      content: {
        main: {
          icon: <Icons.logo className="h-6 w-6" />,
          title: "AI Automation",
          description: "Streamline your workflow with smart automation tools.",
          href: "#",
        },
        items: [
          {
            href: "#",
            title: "Task Automation",
            description: "Automate repetitive tasks and save valuable time.",
          },
          {
            href: "#",
            title: "Process Optimization",
            description: "Enhance operations with AI-powered insights.",
          },
          {
            href: "#",
            title: "Smart Scheduling",
            description: "Automatically schedule key activities efficiently.",
          },
        ],
      },
    },
    {
      trigger: "Solutions",
      content: {
        items: [
          {
            title: "Small Businesses",
            href: "#",
            description: "Tailored automation tools for growing retail stores.",
          },
          {
            title: "Enterprises",
            href: "#",
            description: "Scalable POS solutions for large organizations.",
          },
          {
            title: "Developers",
            href: "#",
            description: "APIs and integration tools built for developers.",
          },
          {
            title: "Healthcare",
            href: "#",
            description: "POS automation designed for clinics and pharmacies.",
          },
          {
            title: "Finance",
            href: "#",
            description: "Automate financial operations with precision.",
          },
          {
            title: "Education",
            href: "#",
            description:
              "Simplify administrative tasks in educational institutions.",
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
      name: "EMPRENDEDOR",
      href: "#",
      price: "$9.99",
      period: "month",
      yearlyPrice: "$95.99",
      features: [
        "1 Store",
        "Up to 2 Cash Registers",
        "Up to 3 Employees",
        "Up to 20 Categories",
        "Up to 500 Products",
        "Up to 2,000 Monthly Stock Movements",
        "Up to 5,000 Monthly Sales",
      ],
      featuresSoon: [],
      description: "Para pequeños negocios familiares.",
      buttonText: "Get Started",
      isPopular: false,
    },
    {
      name: "PRO",
      href: "#",
      price: "$19.99",
      period: "month",
      yearlyPrice: "$190.99",
      features: [
        "Up to 2 Stores",
        "Up to 5 Cash Registers per Store",
        "Up to 10 Employees per Store",
        "Up to 100 Categories per Store",
        "Up to 25,000 Products per Store",
        "Unlimited Stock Movements",
        "Unlimited Sales",
      ],
      featuresSoon: [
        "Agregar imagen a un producto",
        "Agregar foto de empleado",
        "Tarjetas de empleados",
      ],
      description: "Ideal para negocios en crecimiento.",
      buttonText: "Start Free Trial",
      isPopular: true,
    },
    {
      name: "ENTREPRISE",
      href: "#",
      price: "$49.99",
      period: "month",
      yearlyPrice: "$479.99",
      features: [
        "Up to 5 Stores",
        "Up to 20 Cash Registers per Store",
        "Up to 30 Employees per Store",
        "Up to 250 Categories per Store",
        "Unlimited Products",
        "Unlimited Stock Movements",
        "Unlimited Monthly Sales",
      ],
      featuresSoon: [
        "Agregar imagen a un producto",
        "Agregar foto de empleado",
        "Tarjetas de empleados",
      ],
      description: "Para empresas con múltiples sucursales.",
      buttonText: "Contact Sales",
      isPopular: false,
    },
  ],
  faqs: [
    {
      id: "faq-1",
      question: "What is Mart POS?",
      answer: (
        <span>
          Mart POS is a modern, cloud-based point of sale system that helps you
          sell, manage inventory, and run your store from any device — no
          complicated setup or expensive hardware needed.
        </span>
      ),
    },
    {
      id: "faq-2",
      question: "How do I get started?",
      answer: (
        <span>
          Just sign up, upload your products, set up a register, and start
          selling. {"It's"} designed so you can get started with no technical
          help.
        </span>
      ),
    },
    {
      id: "faq-3",
      question: "What types of businesses is it for?",
      answer: (
        <span>
          Mart POS is built for physical retail stores: clothing shops, grocery
          stores, bakeries, hardware stores, pharmacies, and more. It’s not
          designed for restaurants or service-based businesses.
        </span>
      ),
    },
    {
      id: "faq-4",
      question: "Do I need technical skills?",
      answer: (
        <span>
          Not at all. Mart POS is simple and intuitive. Anyone can use it from
          day one — no tech background required.
        </span>
      ),
    },
    {
      id: "faq-5",
      question: "Is my data secure?",
      answer: (
        <span>
          Your data is safely stored in the cloud and synced automatically so
          you can access it securely from anywhere.
        </span>
      ),
    },
    {
      id: "faq-6",
      question: "Does it work offline?",
      answer: (
        <span>
          Mart POS requires an internet connection for full functionality.
          However, {"we're"} working on limited offline mode for key features.
        </span>
      ),
    },
    {
      id: "faq-7",
      question: "Can I use it on multiple devices?",
      answer: (
        <span>
          Yes, you can operate multiple registers at once, all synced in real
          time.
        </span>
      ),
    },
    {
      id: "faq-8",
      question: "Do you offer customer support?",
      answer: (
        <span>
          Yes, we offer support via email and chat. Our team is ready to help
          whenever you need it.
        </span>
      ),
    },
  ],
  footer: [
    {
      title: "Product",
      links: [
        { href: "/", text: "POS", icon: null },
        // { href: "#", text: "Pricing", icon: null },
        // { href: "#", text: "Documentation", icon: null },
      ],
    },
    {
      title: "Company",
      links: [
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
      title: "Resources",
      links: [{ href: "#", text: "Contact", icon: null }],
    },
  ],
};

export type SiteConfig = typeof siteConfig;
export type SiteConfigHeader = (typeof siteConfig)["header"][number];
export type SiteConfigPricing = (typeof siteConfig)["pricing"][number];
export type SiteConfigFAQ = (typeof siteConfig)["faqs"][number];
export type SiteConfigFooter = (typeof siteConfig)["footer"][number];
