import Features from "@/components/features-vertical";
import Section from "@/components/section";
import { Box, MonitorPlay, ShoppingCart } from "lucide-react";

const data = [
  {
    id: 1,
    title: "1. Build Your Inventory",
    content:
      "Add all your products with names, prices, stock levels, and more. Mart POS supports different product types to adapt to your business needs.",
    image: "/inventories.png",
    icon: <Box className="w-6 h-6 text-primary" />,
  },
  {
    id: 2,
    title: "2. Set Up a Register",
    content:
      "Create a sales register and link it to your inventory. You can create multiple registers for different devices all stay in sync through the cloud.",
    image: "/dashboard.png",
    icon: <MonitorPlay className="w-6 h-6 text-primary" />,
  },
  {
    id: 3,
    title: "3. Start Selling",
    content:
      "Enter your POS interface, search or scan products, and complete your first sale. It's fast, simple, and designed for smooth day-to-day use.",
    image: "/dashboard.png",
    icon: <ShoppingCart className="w-6 h-6 text-primary" />,
  },
];

export default function Component() {
  return (
    <Section
      title="How it works"
      subtitle="Get Started in 3 Simple Steps"
      description="Start managing your store in minutes, no training required."
    >
      <Features data={data} />
    </Section>
  );
}
