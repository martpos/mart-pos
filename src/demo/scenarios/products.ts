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
      type: "focus",
      target: "app-search",
      label: safeLabels[1] ?? "Search product",
    },
    {
      type: "type",
      target: "app-search",
      value: searchValue,
      delay: 95,
      label: safeLabels[1] ?? "Search product",
    },
    {
      type: "wait",
      delay: 700,
      label: safeLabels[1] ?? "Search product",
    },
    {
      type: "click",
      target: "products-row-p7",
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "highlight",
      target: "products-row-p7",
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "wait",
      delay: 1100,
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "click",
      target: "products-row-p9",
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "highlight",
      target: "products-row-p9",
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "wait",
      delay: 1300,
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "click",
      target: "products-row-p7",
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "wait",
      delay: 1100,
      label: safeLabels[2] ?? "Open product",
    },
    {
      type: "click",
      target: "products-row-p9",
      label: safeLabels[3] ?? "Review changes",
    },
    {
      type: "wait",
      delay: 1200,
      label: safeLabels[3] ?? "Review changes",
    },
  ];
}
