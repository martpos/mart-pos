import { Icons } from "@/components/icons";

export const siteConfig = {
  name: "Mart POS",
  description:
    "The modern point of sale for shops. Simple, fast, and ready to use from any browser.",
  url:
    process.env.NODE_ENV === "production"
      ? "https://martpos.app"
      : "http://localhost:3000",
  keywords: [
    "Mart POS",
    "POS System",
    "Point of Sale",
    "Cloud POS",
    "POS for shops",
    "Inventory management",
    "Sales system",
    "Cash register",
    "POS with inventory control",
    "Modern POS",
    "Store management software",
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
          title: "Everything your store needs",
          description:
            "Essential tools for managing sales, inventory, employees, and registers.",
          href: "#features",
        },
        items: [
          {
            href: "#",
            title: "Fast Sales",
            description:
              "Search, scan, charge, and generate receipts with QR codes instantly.",
          },
          {
            href: "#",
            title: "Complete Inventory",
            description:
              "Products, categories, stock control, and full movement history.",
          },
          {
            href: "#",
            title: "Employees & Roles",
            description:
              "Owner, admin, and cashier roles with secure permission control.",
          },
          {
            href: "#",
            title: "Cash Registers",
            description:
              "Protected sessions, PIN-based security, and full activity tracking.",
          },
          {
            href: "#",
            title: "Multiple Stores",
            description: "Manage several store locations under one account.",
          },
        ],
      },
    },
    {
      trigger: "Solutions",
      content: {
        items: [
          {
            title: "Small Shops",
            href: "#",
            description: "Everything you need to start selling in minutes.",
          },
          {
            title: "Growing Businesses",
            href: "#",
            description:
              "Inventory, employees, and multiple registers all in sync.",
          },
          {
            title: "Multiple Locations",
            href: "#",
            description:
              "Manage several stores with real-time cloud synchronization.",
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
      question: "What is Mart POS?",
      answer: (
        <span>
          Mart POS is a modern cloud-based point of sale system that helps you
          sell, track inventory, and manage your stores from any device —
          without complex installations or special hardware.
        </span>
      ),
    },
    {
      id: "faq-2",
      question: "How do I get started?",
      answer: (
        <span>
          Create your account, add your products, set up a cash register, and
          start selling. Everything is designed to work in minutes.
        </span>
      ),
    },
    {
      id: "faq-3",
      question: "What types of businesses is it for?",
      answer: (
        <span>
          Built for physical shops like clothing stores, convenience shops,
          bakeries, hardware stores, stationery stores, pharmacies, and more.
          Not designed for restaurants.
        </span>
      ),
    },
    {
      id: "faq-4",
      question: "Do I need technical knowledge?",
      answer: (
        <span>
          Not at all. Mart POS is simple and intuitive — anyone can use it from
          day one.
        </span>
      ),
    },
    {
      id: "faq-5",
      question: "Is my data secure?",
      answer: (
        <span>
          Yes. Your data is safely stored in the cloud and synced across all
          your devices in real time.
        </span>
      ),
    },
    {
      id: "faq-6",
      question: "Does it work offline?",
      answer: (
        <span>
          Mart POS requires an internet connection. We are working on a limited
          offline mode for key features.
        </span>
      ),
    },
    {
      id: "faq-7",
      question: "Can I use it on multiple devices?",
      answer: (
        <span>
          Yes. You can run multiple cash registers simultaneously, all synced in
          real time.
        </span>
      ),
    },
    {
      id: "faq-8",
      question: "Do you offer support?",
      answer: (
        <span>
          Yes, we offer support via email and chat. Our team is ready to help.
        </span>
      ),
    },
  ],

  footer: [
    {
      title: "Product",
      links: [{ href: "/", text: "POS", icon: null }],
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
export type SiteConfigFAQ = (typeof siteConfig)["faqs"][number];
export type SiteConfigFooter = (typeof siteConfig)["footer"][number];
