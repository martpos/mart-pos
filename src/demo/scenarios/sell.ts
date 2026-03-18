import type { DemoTimeline } from "@/demo/types";

type SellScenarioOptions = {
  searchValue: string;
  labels?: string[];
};

export function getSellDemoTimeline({
  searchValue,
  labels,
}: SellScenarioOptions): DemoTimeline {
  const safeLabels = labels ?? [];
  return [
    {
      type: "focus",
      target: "sell-search",
      label: safeLabels[0] ?? "Search product",
    },
    {
      type: "type",
      target: "sell-search",
      value: searchValue,
      delay: 90,
      label: safeLabels[0] ?? "Search product",
    },
    {
      type: "wait",
      delay: 600,
      label: safeLabels[0] ?? "Search product",
    },
    {
      type: "click",
      target: "sell-product-sp1",
      label: safeLabels[1] ?? "Add products",
    },
    {
      type: "wait",
      delay: 700,
      label: safeLabels[1] ?? "Add products",
    },
    {
      type: "click",
      target: "sell-product-sp2",
      label: safeLabels[1] ?? "Add products",
    },
    {
      type: "wait",
      delay: 900,
      label: safeLabels[1] ?? "Add products",
    },
    {
      type: "highlight",
      target: "sell-checkout-total",
      label: safeLabels[2] ?? "Review total",
    },
    {
      type: "wait",
      delay: 1200,
      label: safeLabels[2] ?? "Review total",
    },
    {
      type: "click",
      target: "sell-charge",
      label: safeLabels[3] ?? "Complete sale",
    },
    {
      type: "wait",
      delay: 1400,
      label: safeLabels[3] ?? "Complete sale",
    },
    {
      type: "highlight",
      target: "sell-charge",
      label: safeLabels[3] ?? "Complete sale",
    },
    {
      type: "wait",
      delay: 1200,
      label: safeLabels[3] ?? "Complete sale",
    },
  ];
}
