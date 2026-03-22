import type { DemoTimeline } from "@/demo/types";

type ProductsScenarioOptions = {
  searchValue: string;
  labels?: string[];
};

export function getProductsDemoTimeline({
  searchValue,
  labels,
}: ProductsScenarioOptions): DemoTimeline {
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
      target: "app-search",
      cursor: "text",
      label: safeLabels[1] ?? "Search product",
    },
    {
      type: "type",
      target: "app-search",
      cursor: "text",
      value: searchValue,
      delay: 115,
      label: safeLabels[1] ?? "Search product",
    },
    {
      type: "wait",
      delay: 900,
      label: safeLabels[1] ?? "Search product",
    },
    {
      type: "click",
      target: "products-row-p7",
      cursor: "pointer",
      hover: true,
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "wait",
      delay: 280,
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "highlight",
      target: "products-row-p7",
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "wait",
      delay: 1450,
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "click",
      target: "products-row-p9",
      cursor: "pointer",
      hover: true,
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "wait",
      delay: 280,
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "highlight",
      target: "products-row-p9",
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "wait",
      delay: 1600,
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "click",
      target: "products-row-p7",
      cursor: "pointer",
      hover: true,
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "wait",
      delay: 1400,
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "click",
      target: "products-row-p9",
      cursor: "pointer",
      hover: true,
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "wait",
      delay: 1500,
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "click",
      target: "nav-employees",
      cursor: "pointer",
      hover: true,
    },
    {
      type: "wait",
      delay: 650,
    },
    {
      type: "wait",
      delay: 900,
    },
  ];
}
