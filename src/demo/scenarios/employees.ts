import type { DemoTimeline } from "@/demo/types";

type EmployeesScenarioOptions = {
  searchValue: string;
  labels?: string[];
};

export function getEmployeesDemoTimeline({
  searchValue,
  labels,
}: EmployeesScenarioOptions): DemoTimeline {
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
      label: safeLabels[1] ?? "Search employee",
    },
    {
      type: "focus",
      target: "app-search",
      label: safeLabels[1] ?? "Search employee",
    },
    {
      type: "type",
      target: "app-search",
      value: searchValue,
      delay: 115,
      label: safeLabels[1] ?? "Search employee",
    },
    {
      type: "wait",
      delay: 900,
      label: safeLabels[1] ?? "Search employee",
    },
    {
      type: "click",
      target: "employees-row-e1",
      cursor: "pointer",
      hover: true,
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "wait",
      delay: 280,
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "highlight",
      target: "employees-row-e1",
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "wait",
      delay: 1450,
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "click",
      target: "employees-row-e5",
      cursor: "pointer",
      hover: true,
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "wait",
      delay: 280,
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "highlight",
      target: "employees-row-e5",
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "wait",
      delay: 1600,
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "click",
      target: "employees-row-e1",
      cursor: "pointer",
      hover: true,
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "wait",
      delay: 1300,
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "click",
      target: "employees-row-e5",
      cursor: "pointer",
      hover: true,
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "wait",
      delay: 1500,
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "click",
      target: "nav-sales",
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
