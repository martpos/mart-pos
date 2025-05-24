import { Icons } from "@/components/icons";

export const BLUR_FADE_DELAY = 0.15;

export const siteConfig = {
  name: "Mart POS",
  description: "Automate your workflow with AI",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  keywords: [
    "SaaS",
    "Next.js",
    "React",
    "Tailwind CSS",
    "MartPOS",
    "POS",
    "Point of Sistem",
  ],
  links: {
    email: "support@martpos.app",
    twitter: "https://twitter.com/magicuidesign",
    discord: "https://discord.gg/87p2vpsat5",
    github: "https://github.com/magicuidesign/magicui",
    instagram: "https://instagram.com/magicuidesign/",
  },
  header: [
    {
      trigger: "Features",
      content: {
        main: {
          icon: <Icons.logo className="h-6 w-6" />,
          title: "AI-Powered Automation",
          description: "Streamline your workflow with intelligent automation.",
          href: "#",
        },
        items: [
          {
            href: "#",
            title: "Task Automation",
            description: "Automate repetitive tasks and save time.",
          },
          {
            href: "#",
            title: "Workflow Optimization",
            description: "Optimize your processes with AI-driven insights.",
          },
          {
            href: "#",
            title: "Intelligent Scheduling",
            description: "AI-powered scheduling for maximum efficiency.",
          },
        ],
      },
    },
    {
      trigger: "Solutions",
      content: {
        items: [
          {
            title: "For Small Businesses",
            href: "#",
            description: "Tailored automation solutions for growing companies.",
          },
          {
            title: "Enterprise",
            href: "#",
            description: "Scalable AI automation for large organizations.",
          },
          {
            title: "Developers",
            href: "#",
            description: "API access and integration tools for developers.",
          },
          {
            title: "Healthcare",
            href: "#",
            description: "Specialized automation for healthcare workflows.",
          },
          {
            title: "Finance",
            href: "#",
            description: "AI-driven process automation for financial services.",
          },
          {
            title: "Education",
            href: "#",
            description:
              "Streamline administrative tasks in educational institutions.",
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
      name: "STARTER",
      href: "#",
      price: "$9",
      period: "month",
      yearlyPrice: "$6",
      features: [
        "1 Inventory",
        "1 Cash Register",
        "Up to 1,500 Products",
        "Daily closing reports",
        "Automatic invoicing",
        "Inventory-based permission control",
        "Cloud storage and syncing",
      ],
      description: "Ideal for small shops and solo businesses",
      buttonText: "Get started",
      isPopular: false,
    },
    {
      name: "GROW",
      href: "#",
      price: "$25",
      period: "month",
      yearlyPrice: "$23",
      features: [
        "Up to 10 Inventories",
        "Up to 5 Cash Registers",
        "Unlimited Products",
        "Daily closing reports",
        "Automatic invoicing",
        "Inventory-based permission control",
        "Cloud storage and syncing",
      ],
      description: "Perfect for growing businesses with higher volume",
      buttonText: "Choose plan",
      isPopular: true,
    },
    {
      name: "SCALE",
      href: "#",
      price: "$49",
      period: "month",
      yearlyPrice: "$47",
      features: [
        "Unlimited Inventories",
        "Unlimited Cash Registers",
        "Unlimited Products",
        "Daily closing reports",
        "Automatic invoicing",
        "Inventory-based permission control",
        "Cloud storage and syncing",
      ],
      description: "Designed for large stores or high-volume chains",
      buttonText: "Contact sales",
      isPopular: false,
    },
  ],
  faqs: [
    {
      question: "What is Mart POS?",
      answer: (
        <span>
          Mart POS is a modern, cloud-based point of sale system designed to
          help businesses manage inventory, sales, and operations with ease.
          {"It's"} built to adapt to real-world store needs — no complex setups
          or expensive hardware required.
        </span>
      ),
    },
    {
      question: "How do I get started with Mart POS?",
      answer: (
        <span>
          Simply sign up for an account, create your first inventory, set up a
          cash register, and start selling. You’ll be able to track sales,
          manage products, and view reports all in one place.
        </span>
      ),
    },
    {
      question: "What types of businesses can use Mart POS?",
      answer: (
        <span>
          Mart POS is built for physical product-based businesses like clothing
          stores, hardware shops, bakeries, convenience stores, pharmacies, and
          more. {"It's"} not designed for restaurants or service-only
          businesses.
        </span>
      ),
    },
    {
      question: "Do I need technical skills to use Mart POS?",
      answer: (
        <span>
          Not at all. Mart POS is designed to be simple and intuitive. Whether
          you’re just starting or managing a growing business, you can use it
          without technical experience.
        </span>
      ),
    },
    {
      question: "Is my data stored in the cloud?",
      answer: (
        <span>
          Yes. All your products, sales, and inventory data are stored securely
          in the cloud and synced across your devices, so you can access
          everything from anywhere.
        </span>
      ),
    },
  ],
  footer: [
    {
      title: "Product",
      links: [
        { href: "#features", text: "Features", icon: null },
        // { href: "#", text: "Pricing", icon: null },
        // { href: "#", text: "Documentation", icon: null },
      ],
    },
    {
      title: "Company",
      links: [
        // { href: "#", text: "About Us", icon: null },
        { href: "/blog", text: "Blog", icon: null },
      ],
    },
    // {
    //   title: "Resources",
    //   links: [
    //     { href: "#", text: "Contact", icon: null },
    //     { href: "#", text: "Support", icon: null },
    //     { href: "#", text: "Status", icon: null },
    //   ],
    // },
  ],
};

export type SiteConfig = typeof siteConfig;
