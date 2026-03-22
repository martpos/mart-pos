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
      type: "highlight",
      cursor: "arrow",
      target: "app",
      label: safeLabels[0] ?? "Search product",
    },
    {
      type: "wait",
      delay: 900,
      label: safeLabels[0] ?? "Search product",
    },
    {
      type: "focus",
      target: "sell-search",
      cursor: "text",
      label: safeLabels[0] ?? "Search product",
    },
    {
      type: "type",
      target: "sell-search",
      cursor: "text",
      value: searchValue,
      delay: 110,
      label: safeLabels[0] ?? "Search product",
    },
    {
      type: "wait",
      delay: 850,
      label: safeLabels[0] ?? "Search product",
    },
    {
      type: "click",
      target: "sell-product-sp1",
      cursor: "pointer",
      hover: true,
      label: safeLabels[1] ?? "Add products",
    },
    {
      type: "wait",
      delay: 950,
      label: safeLabels[1] ?? "Add products",
    },
    {
      type: "click",
      target: "sell-product-sp2",
      cursor: "pointer",
      hover: true,
      label: safeLabels[1] ?? "Add products",
    },
    {
      type: "wait",
      delay: 1500,
      label: safeLabels[2] ?? "Review total",
    },
    {
      type: "click",
      target: "sell-charge",
      cursor: "pointer",
      hover: true,
      label: safeLabels[3] ?? "Complete sale",
    },
    {
      type: "wait",
      delay: 1700,
      label: safeLabels[3] ?? "Complete sale",
    },
    {
      type: "wait",
      delay: 900,
      label: safeLabels[3] ?? "Complete sale",
    },
  ];
}
