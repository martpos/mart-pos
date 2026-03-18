import type { DemoTimeline } from "@/demo/types";

type SalesScenarioOptions = {
  searchValue: string;
  labels?: string[];
};

export function getSalesDemoTimeline({
  searchValue,
  labels,
}: SalesScenarioOptions): DemoTimeline {
  const safeLabels = labels ?? [];
  return [
    {
      type: "focus",
      target: "app-search",
      label: safeLabels[0] ?? "Search sale",
    },
    {
      type: "type",
      target: "app-search",
      value: searchValue,
      delay: 95,
      label: safeLabels[0] ?? "Search sale",
    },
    {
      type: "wait",
      delay: 700,
      label: safeLabels[0] ?? "Search sale",
    },
    {
      type: "click",
      target: "sales-row-s1",
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "highlight",
      target: "sales-row-s1",
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "wait",
      delay: 1100,
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "click",
      target: "sales-row-s2",
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "highlight",
      target: "sales-row-s2",
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "wait",
      delay: 1300,
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "click",
      target: "sales-row-s1",
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "wait",
      delay: 1000,
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "click",
      target: "sales-row-s2",
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "wait",
      delay: 1200,
      label: safeLabels[2] ?? "Check details",
    },
  ];
}
