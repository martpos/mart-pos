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
      type: "highlight",
      cursor: "arrow",
      target: "app",
      label: safeLabels[0] ?? "Search sale",
    },
    {
      type: "wait",
      delay: 900,
      label: safeLabels[0] ?? "Search sale",
    },
    {
      type: "focus",
      target: "app-search",
      label: safeLabels[0] ?? "Search sale",
    },
    {
      type: "type",
      target: "app-search",
      value: searchValue,
      delay: 115,
      label: safeLabels[0] ?? "Search sale",
    },
    {
      type: "wait",
      delay: 900,
      label: safeLabels[0] ?? "Search sale",
    },
    {
      type: "click",
      target: "sales-row-s1",
      cursor: "pointer",
      hover: true,
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "wait",
      delay: 280,
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "highlight",
      target: "sales-row-s1",
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "wait",
      delay: 1450,
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "click",
      target: "sales-row-s2",
      cursor: "pointer",
      hover: true,
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "wait",
      delay: 280,
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "highlight",
      target: "sales-row-s2",
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "wait",
      delay: 1600,
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "click",
      target: "sales-row-s1",
      cursor: "pointer",
      hover: true,
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "wait",
      delay: 1300,
      label: safeLabels[1] ?? "Review payment",
    },
    {
      type: "click",
      target: "sales-row-s2",
      cursor: "pointer",
      hover: true,
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "wait",
      delay: 1500,
      label: safeLabels[2] ?? "Check details",
    },
    {
      type: "click",
      target: "nav-sell",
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
