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
      type: "focus",
      target: "app-search",
      label: safeLabels[1] ?? "Search employee",
    },
    {
      type: "type",
      target: "app-search",
      value: searchValue,
      delay: 95,
      label: safeLabels[1] ?? "Search employee",
    },
    {
      type: "wait",
      delay: 700,
      label: safeLabels[1] ?? "Search employee",
    },
    {
      type: "click",
      target: "employees-row-e1",
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "highlight",
      target: "employees-row-e1",
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "wait",
      delay: 1100,
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "click",
      target: "employees-row-e5",
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "highlight",
      target: "employees-row-e5",
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "wait",
      delay: 1300,
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "click",
      target: "employees-row-e1",
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "wait",
      delay: 1000,
      label: safeLabels[2] ?? "Open employee",
    },
    {
      type: "click",
      target: "employees-row-e5",
      label: safeLabels[3] ?? "Review permissions",
    },
    {
      type: "wait",
      delay: 1200,
      label: safeLabels[3] ?? "Review permissions",
    },
  ];
}
