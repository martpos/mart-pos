import Features from "@/components/features-horizontal";
import Section from "@/components/section";
import { Layers3, RefreshCw, MonitorSmartphone, Cloud } from "lucide-react";

const data = [
  {
    id: 1,
    title: "Flexible Inventory System",
    content:
      "Create and manage products by unit, weight, or bundle Mart POS adapts to how you sell.",
    image: "/inventories.png",
    icon: <Layers3 className="h-6 w-6 text-primary" />,
  },
  {
    id: 2,
    title: "Real Time",
    content:
      "Sales, products, and changes update instantly across all your registers and devices.",
    image: "/dashboard.png",
    icon: <RefreshCw className="h-6 w-6 text-primary" />,
  },
  {
    id: 3,
    title: "Built In",
    content:
      "Create sales registers and assign specific inventories perfect for multi-counter stores.",
    image: "/cash-register.png",
    icon: <MonitorSmartphone className="h-6 w-6 text-primary" />,
  },
  {
    id: 4,
    title: "Cloud Based",
    content:
      "Access Mart POS from anywhere, without installations or hardware limitations.",
    image: "/dashboard.png",
    icon: <Cloud className="h-6 w-6 text-primary" />,
  },
];

export default function Component() {
  return (
    <Section title="Features" subtitle="What You Can Do With Mart POS">
      <Features collapseDelay={5000} linePosition="bottom" data={data} />
    </Section>
  );
}
