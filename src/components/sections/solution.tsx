"use client";

import Section from "@/components/marketing/section";
import { cn } from "@/lib/utils";
import {
  BaseEdge,
  Background,
  getSmoothStepPath,
  MarkerType,
  Position,
  type Edge,
  type EdgeProps,
  type EdgeTypes,
  type Node,
  ReactFlow,
} from "@xyflow/react";
import {
  IconArrowsTransferDown,
  IconCircleCheck,
  IconPackage,
  IconShieldLock,
  IconUsersGroup,
} from "@tabler/icons-react";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import "@xyflow/react/dist/style.css";
import { Separator } from "../ui/separator";

function LightTrailEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
  data,
}: EdgeProps) {
  const inventoryGreen = "#86efac";
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 10,
  });

  const pathId = `edge-path-${id}`;
  const edgeMeta =
    (data as
      | {
          delay?: number;
          variant?: "default" | "ai" | "inventory";
        }
      | undefined) ?? {};
  const delay = Number(edgeMeta.delay ?? 0);
  const isAiVariant = edgeMeta.variant === "ai";
  const isInventoryVariant = edgeMeta.variant === "inventory";
  const duration = 2.4;
  const gradientId = `edge-gradient-${id}`;

  if (isInventoryVariant) {
    return (
      <>
        <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={style} />
        <circle
          cx={sourceX}
          cy={sourceY}
          r="4.5"
          className="fill-background"
          stroke={inventoryGreen}
          strokeWidth="1"
        />
        <circle
          cx={targetX}
          cy={targetY}
          r="4.5"
          className="fill-background"
          stroke={inventoryGreen}
          strokeWidth="1"
        />
      </>
    );
  }

  return (
    <>
      <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={style} />
      {isAiVariant ? (
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
      ) : null}
      <path
        id={pathId}
        d={edgePath}
        fill="none"
        stroke={isAiVariant ? `url(#${gradientId})` : "#22c55e"}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeDasharray="20 220"
        opacity={0.85}
      >
        <animate
          attributeName="stroke-dashoffset"
          from="240"
          to="0"
          dur={`${duration}s`}
          repeatCount="indefinite"
          begin={`${delay}s`}
        />
      </path>
    </>
  );
}

const edgeTypes: EdgeTypes = {
  lightTrail: LightTrailEdge,
};

export default function Component() {
  const { t } = useTranslation("landing", { keyPrefix: "solution" });
  const features = [
    {
      id: "inventory",
      title: t("features.0.title"),
      description: t("features.0.description"),
    },
    {
      id: "sales",
      title: t("features.1.title"),
      description: t("features.1.description"),
    },
    {
      id: "employees",
      title: t("features.2.title"),
      description: t("features.2.description"),
    },
    {
      id: "ai",
      title: t("features.3.title"),
      description: t("features.3.description"),
    },
  ] as const;

  return (
    <Section
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
      className="bg-card"
    >
      <div className="mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-2xl border bg-background">
          {features.map((feature) => (
            <div
              key={feature.id}
              className="grid border-b last:border-b-0 md:grid-cols-[0.85fr_1.15fr] md:[&>*:not(:first-child)]:border-l lg:grid-cols-[0.7fr_1.35fr_0.95fr]"
            >
              <div className="px-4 py-6 md:px-6 md:py-8">
                <h3 className="text-base font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>

              <div className="py-0">
                {feature.id === "inventory" ? <InventoryDiagram /> : null}
                {feature.id === "sales" ? <SalesAreaChart /> : null}
                {feature.id === "employees" ? <EmployeesDiagram /> : null}
                {feature.id === "ai" ? <AiDiagram /> : null}
              </div>

              <div className="hidden lg:block">
                <RightStack featureId={feature.id} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function FlowCard({
  icon,
  title,
  subtitle,
  badge = "en curso",
  labelA = "proceso",
  labelB = "operativo",
  questionOnly = false,
  tone = "sky",
  borderClassName = "border-border/80",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  badge?: string;
  labelA?: string;
  labelB?: string;
  questionOnly?: boolean;
  tone?: "sky" | "violet" | "amber" | "rose" | "emerald";
  borderClassName?: string;
}) {
  const Icon = icon;
  const toneMap = {
    sky: {
      iconWrap:
        "from-sky-50 to-blue-50 dark:from-sky-950/30 dark:to-blue-950/20",
      icon: "text-sky-600 dark:text-blue-400",
      badge: "text-emerald-700 dark:text-emerald-300",
      dot: "bg-emerald-500",
    },
    violet: {
      iconWrap:
        "from-violet-50 to-fuchsia-50 dark:from-violet-950/30 dark:to-fuchsia-950/20",
      icon: "text-violet-600 dark:text-violet-400",
      badge: "text-violet-700 dark:text-violet-300",
      dot: "bg-violet-500",
    },
    amber: {
      iconWrap:
        "from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20",
      icon: "text-amber-600 dark:text-amber-400",
      badge: "text-amber-700 dark:text-amber-300",
      dot: "bg-amber-500",
    },
    rose: {
      iconWrap:
        "from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/20",
      icon: "text-rose-600 dark:text-rose-400",
      badge: "text-rose-700 dark:text-rose-300",
      dot: "bg-rose-500",
    },
    emerald: {
      iconWrap:
        "from-emerald-50 to-lime-50 dark:from-emerald-950/30 dark:to-lime-950/20",
      icon: "text-emerald-600 dark:text-emerald-400",
      badge: "text-emerald-700 dark:text-emerald-300",
      dot: "bg-emerald-500",
    },
  } as const;
  const styles = toneMap[tone];

  return (
    <div
      className={cn(
        "relative min-w-70 overflow-visible rounded-xl border bg-background px-3 py-3",
        borderClassName,
      )}
    >
      <div
        className={`inline-flex items-center w-full justify-start gap-2 text-sm font-medium ${questionOnly ? "whitespace-nowrap" : ""}`}
      >
        <span
          className={cn(
            "inline-flex rounded-md bg-linear-to-br p-1.5",
            styles.iconWrap,
          )}
        >
          <Icon className={cn("size-3!", styles.icon)} />
        </span>
        {title}
      </div>
      {subtitle && !questionOnly && <Separator className="mt-2" />}
      {subtitle && !questionOnly ? (
        <p className="mt-2 text-xs text-start text-muted-foreground lowercase first-letter:uppercase">
          {subtitle}
        </p>
      ) : null}
      {!questionOnly ? (
        <div className="mt-3 flex items-center gap-1.5">
          <span className="inline-flex rounded-md bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground lowercase first-letter:uppercase">
            {labelA}
          </span>
          <span className="inline-flex rounded-md bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground lowercase first-letter:uppercase">
            {labelB}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function TreeFlow({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  return (
    <div className="h-160 w-full overflow-hidden">
      <style jsx>{`
        :global(.react-flow__handle) {
          opacity: 0 !important;
          width: 0 !important;
          height: 0 !important;
          min-width: 0 !important;
          min-height: 0 !important;
          border: 0 !important;
          background: transparent !important;
          pointer-events: none !important;
        }
      `}</style>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        preventScrolling={false}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag={false}
        zoomOnDoubleClick={false}
        zoomOnPinch={false}
        zoomOnScroll={false}
      >
        <Background gap={20} size={1} color="hsl(var(--border))" />
      </ReactFlow>
    </div>
  );
}

function createNode(
  id: string,
  x: number,
  y: number,
  label: ReactNode,
  positions?: {
    sourcePosition?: Position;
    targetPosition?: Position;
  },
): Node {
  return {
    id,
    position: { x, y },
    data: { label },
    sourcePosition: positions?.sourcePosition ?? Position.Right,
    targetPosition: positions?.targetPosition ?? Position.Left,
    draggable: false,
    selectable: false,
    style: {
      border: "none",
      background: "transparent",
      padding: 0,
      boxShadow: "none",
      width: 300,
    },
  };
}

function createParentNode(
  id: string,
  x: number,
  y: number,
  label: ReactNode,
): Node {
  return {
    id,
    position: { x, y },
    data: { label },
    sourcePosition: Position.Bottom,
    targetPosition: Position.Left,
    draggable: false,
    selectable: false,
    style: {
      border: "none",
      background: "transparent",
      padding: 0,
      boxShadow: "none",
      width: 300,
    },
  };
}

function createEdge(
  id: string,
  source: string,
  target: string,
  delay = 0,
  withArrow = true,
  variant: "default" | "ai" | "inventory" = "default",
): Edge {
  const isInventoryVariant = variant === "inventory";
  return {
    id,
    source,
    target,
    type: "lightTrail",
    animated: false,
    style: {
      stroke: isInventoryVariant ? "#86efac" : "rgba(113, 113, 122, 0.16)",
      strokeWidth: 1.2,
    },
    markerEnd: withArrow
      ? {
          type: MarkerType.Arrow,
          color: isInventoryVariant ? "#86efac" : "rgba(113, 113, 122, 0.16)",
        }
      : undefined,
    data: { delay, variant },
  };
}

const PARENT_CENTER_X = 220;

function InventoryDiagram() {
  const { t } = useTranslation("landing", { keyPrefix: "solution.inventoryDiagram" });
  const nodes: Node[] = [
    createParentNode(
      "p",
      PARENT_CENTER_X,
      20,
      <FlowCard
        icon={IconArrowsTransferDown}
        title={t("start.title")}
        subtitle={t("start.subtitle")}
        badge={t("start.badge")}
        labelA={t("start.labelA")}
        labelB={t("start.labelB")}
        tone="sky"
        borderClassName="border-emerald-300/80 dark:border-emerald-800/70"
      />,
    ),
    createNode(
      "c1",
      320,
      160,
      <FlowCard
        icon={IconPackage}
        title={t("stock.title")}
        subtitle={t("stock.subtitle")}
        badge={t("stock.badge")}
        labelA={t("stock.labelA")}
        labelB={t("stock.labelB")}
        tone="amber"
        borderClassName="border-emerald-300/80 dark:border-emerald-800/70"
      />,
    ),
    createNode(
      "c2",
      320,
      300,
      <FlowCard
        icon={IconCircleCheck}
        title={t("edit.title")}
        subtitle={t("edit.subtitle")}
        badge={t("edit.badge")}
        labelA={t("edit.labelA")}
        labelB={t("edit.labelB")}
        tone="rose"
        borderClassName="border-emerald-300/80 dark:border-emerald-800/70"
      />,
    ),
    createNode(
      "c3",
      320,
      440,
      <FlowCard
        icon={IconCircleCheck}
        title={t("audit.title")}
        subtitle={t("audit.subtitle")}
        badge={t("audit.badge")}
        labelA={t("audit.labelA")}
        labelB={t("audit.labelB")}
        tone="emerald"
        borderClassName="border-emerald-300/80 dark:border-emerald-800/70"
      />,
    ),
  ];

  const edges: Edge[] = [
    createEdge("e1", "p", "c1", 0, false, "inventory"),
    createEdge("e2", "p", "c2", 0.15, false, "inventory"),
    createEdge("e3", "p", "c3", 0.3, false, "inventory"),
  ];

  return <TreeFlow nodes={nodes} edges={edges} />;
}

function SalesAreaChart() {
  const { t } = useTranslation("landing", { keyPrefix: "solution.salesChart" });
  const salesProgressData = [
    { month: t("months.0"), valueA: 10000, valueB: 13000 },
    { month: t("months.1"), valueA: 20000, valueB: 24000 },
    { month: t("months.2"), valueA: 35000, valueB: 39000 },
    { month: t("months.3"), valueA: 50000, valueB: 54000 },
    { month: t("months.4"), valueA: 70000, valueB: 76000 },
    { month: t("months.5"), valueA: 90000, valueB: 98000 },
    { month: t("months.6"), valueA: 110000, valueB: 118000 },
    { month: t("months.7"), valueA: 140000, valueB: 148000 },
    { month: t("months.8"), valueA: 170000, valueB: 182000 },
    { month: t("months.9"), valueA: 210000, valueB: 225000 },
    { month: t("months.10"), valueA: 250000, valueB: 268000 },
    { month: t("months.11"), valueA: 300000, valueB: 320000 },
  ];
  const chartRef = useRef<HTMLDivElement | null>(null);
  const isChartInView = useInView(chartRef, { amount: 0.4 });
  const [chartRunId, setChartRunId] = useState(0);

  useEffect(() => {
    if (isChartInView) {
      setChartRunId((prev) => prev + 1);
    }
  }, [isChartInView]);

  const visibleSalesData = isChartInView ? salesProgressData : [];
  const maxValue = Math.max(
    ...salesProgressData.flatMap((item) => [item.valueA, item.valueB]),
  );

  return (
    <div ref={chartRef} className="w-full px-4 py-6 md:px-6 md:py-8">
      <p className="mb-1 text-sm font-medium">{t("title")}</p>
      <p className="mb-4 text-xs text-muted-foreground">{t("description")}</p>
      <div className="h-45 w-full">
        <div className="flex h-[146px] items-end gap-1.5 border-b border-border/70 pb-2">
          {visibleSalesData.map((item, index) => {
            const barHeightA = Math.max(8, (item.valueA / maxValue) * 120);
            const barHeightB = Math.max(8, (item.valueB / maxValue) * 120);
            return (
              <div
                key={`${item.month}-${chartRunId}`}
                className="flex flex-1 items-end justify-center gap-1"
              >
                <motion.div
                  className="h-0 w-[38%] rounded-t-sm bg-emerald-400"
                  initial={{ height: 0, opacity: 0.38 }}
                  animate={{ height: barHeightA, opacity: 1 }}
                  transition={{
                    duration: 0.38,
                    delay: index * 0.09,
                    ease: "easeOut",
                  }}
                />
                <motion.div
                  className="h-0 w-[38%] rounded-t-sm bg-emerald-600"
                  initial={{ height: 0, opacity: 0.38 }}
                  animate={{ height: barHeightB, opacity: 1 }}
                  transition={{
                    duration: 0.38,
                    delay: index * 0.09 + 0.04,
                    ease: "easeOut",
                  }}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-12 gap-1.5">
          {visibleSalesData.map((item) => (
            <span
              key={item.month}
              className="text-center text-[10px] text-muted-foreground"
            >
              {item.month}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmployeesDiagram() {
  const { t } = useTranslation("landing", { keyPrefix: "solution.employeesDiagram" });
  const nodes: Node[] = [
    createParentNode(
      "p",
      PARENT_CENTER_X,
      20,
      <FlowCard
        icon={IconUsersGroup}
        title={t("main.title")}
        subtitle={t("main.subtitle")}
        tone="violet"
      />,
    ),
    createNode(
      "c1",
      80,
      220,
      <FlowCard
        icon={IconCircleCheck}
        title={t("owner.title")}
        subtitle={t("owner.subtitle")}
        badge={t("owner.badge")}
        labelA={t("owner.labelA")}
        labelB={t("owner.labelB")}
        tone="emerald"
      />,
      { sourcePosition: Position.Bottom, targetPosition: Position.Top },
    ),
    createNode(
      "c2",
      420,
      220,
      <FlowCard
        icon={IconCircleCheck}
        title={t("staff.title")}
        subtitle={t("staff.subtitle")}
        badge={t("staff.badge")}
        labelA={t("staff.labelA")}
        labelB={t("staff.labelB")}
        tone="sky"
      />,
      { sourcePosition: Position.Left, targetPosition: Position.Top },
    ),
    createNode(
      "c3",
      80,
      450,
      <FlowCard
        icon={IconShieldLock}
        title={t("cashier.title")}
        subtitle={t("cashier.subtitle")}
        badge={t("cashier.badge")}
        labelA={t("cashier.labelA")}
        labelB={t("cashier.labelB")}
        tone="amber"
      />,
      { sourcePosition: Position.Right, targetPosition: Position.Top },
    ),
  ];

  const edges: Edge[] = [
    createEdge("e1", "p", "c1"),
    createEdge("e2", "p", "c2", 0.15),
    createEdge("e3", "c1", "c3", 0.3),
  ];

  return <TreeFlow nodes={nodes} edges={edges} />;
}

function AiDiagram() {
  const { t } = useTranslation("landing", { keyPrefix: "solution.customersDiagram" });
  const nodes: Node[] = [
    createParentNode(
      "p",
      PARENT_CENTER_X,
      20,
      <FlowCard
        icon={IconUsersGroup}
        title={t("main.title")}
        subtitle={t("main.subtitle")}
        badge={t("main.badge")}
        labelA={t("main.labelA")}
        labelB={t("main.labelB")}
        tone="violet"
      />,
    ),
    createNode(
      "c1",
      340,
      180,
      <FlowCard
        icon={IconCircleCheck}
        title={t("items.0")}
        questionOnly
        tone="sky"
      />,
    ),
    createNode(
      "c2",
      340,
      265,
      <FlowCard
        icon={IconCircleCheck}
        title={t("items.1")}
        questionOnly
        tone="rose"
      />,
    ),
    createNode(
      "c3",
      340,
      350,
      <FlowCard
        icon={IconCircleCheck}
        title={t("items.2")}
        questionOnly
        tone="emerald"
      />,
    ),
    createNode(
      "c4",
      340,
      435,
      <FlowCard
        icon={IconCircleCheck}
        title={t("items.3")}
        questionOnly
        tone="amber"
      />,
    ),
    createNode(
      "c5",
      340,
      520,
      <FlowCard
        icon={IconCircleCheck}
        title={t("items.4")}
        questionOnly
        tone="violet"
      />,
    ),
  ];

  const edges: Edge[] = [
    createEdge("e1", "p", "c1", 0, false, "ai"),
    createEdge("e2", "p", "c2", 0.15, false, "ai"),
    createEdge("e3", "p", "c3", 0.3, false, "ai"),
    createEdge("e4", "p", "c4", 0.45, false, "ai"),
    createEdge("e5", "p", "c5", 0.6, false, "ai"),
  ];

  return <TreeFlow nodes={nodes} edges={edges} />;
}

function RightStack({
  featureId,
}: {
  featureId: "inventory" | "sales" | "employees" | "ai";
}) {
  const { t } = useTranslation("landing", { keyPrefix: "solution.rightStack" });
  if (featureId === "inventory") {
    return (
      <div className="grid divide-y px-4 py-6 md:px-6 md:py-8">
        <div className="pb-5">
          <div className="rounded-xl border bg-background p-3">
            <p className="mb-3 text-sm font-semibold">{t("inventory.productName")}</p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("inventory.labels.sku")}</span>
                <span className="inline-flex rounded-full bg-sky-50 px-2 py-0.5 font-medium text-sky-700 dark:bg-sky-950/30 dark:text-sky-300">
                  PRD-10231
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("inventory.labels.stock")}</span>
                <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
                  42
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("inventory.labels.expires")}</span>
                <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                  14/10/2025
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("inventory.labels.category")}</span>
                <span className="inline-flex rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                  {t("inventory.categoryValue")}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="pt-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300">
              <IconPackage className="size-3.5" />
              {t("inventory.movements.0")}
            </div>
            <div className="inline-flex items-center gap-2 rounded-md bg-rose-50 px-2 py-1 text-xs text-rose-700 dark:bg-rose-950/20 dark:text-rose-300">
              <IconPackage className="size-3.5" />
              {t("inventory.movements.1")}
            </div>
            <div className="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300">
              <IconPackage className="size-3.5" />
              {t("inventory.movements.2")}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (featureId === "sales") {
    return (
      <div className="grid divide-y px-4 py-6 md:px-6 md:py-8">
        <div className="pb-5">
          <div className="relative rounded-xl border border-dashed bg-background p-3 font-mono text-xs shadow-[0_10px_22px_-16px_rgba(0,0,0,0.45)]">
            <div className="pointer-events-none absolute -top-3 left-1/2 h-3 w-[78%] -translate-x-1/2 rounded-t-md border border-b-0 bg-muted/35" />
            <p className="mb-2 border-b border-dotted pb-2 text-center text-[11px] text-muted-foreground">
              {t("sales.ticketTitle")}
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("sales.labels.customer")}</span>
                <span>{t("sales.customerValue")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("sales.labels.subtotal")}</span>
                <span>$43.900</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("sales.labels.tax")}</span>
                <span>$8.300</span>
              </div>
            </div>
            <div className="my-2 border-t border-dotted" />
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>{t("sales.labels.total")}</span>
              <span>$52.200</span>
            </div>
            <div className="mt-2 text-center text-[10px] text-muted-foreground">
              {t("sales.footer")}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (featureId === "employees") {
    const employees = [
      {
        initials: "LS",
        name: t("employees.names.0"),
        role: t("employees.roles.0"),
        pin: t("employees.pins.0"),
      },
      {
        initials: "JP",
        name: t("employees.names.1"),
        role: t("employees.roles.1"),
        pin: t("employees.pins.1"),
      },
      {
        initials: "MG",
        name: t("employees.names.2"),
        role: t("employees.roles.2"),
        pin: t("employees.pins.2"),
      },
      {
        initials: "CR",
        name: t("employees.names.3"),
        role: t("employees.roles.3"),
        pin: t("employees.pins.3"),
      },
      {
        initials: "AN",
        name: t("employees.names.4"),
        role: t("employees.roles.4"),
        pin: t("employees.pins.4"),
      },
    ] as const;
    const employeeToneClasses = [
      {
        avatar:
          "bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300",
        role: "bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300",
      },
      {
        avatar:
          "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
        role: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
      },
      {
        avatar:
          "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300",
        role: "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300",
      },
      {
        avatar:
          "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/30 dark:text-cyan-300",
        role: "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/30 dark:text-cyan-300",
      },
      {
        avatar:
          "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300",
        role: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300",
      },
    ] as const;

    return (
      <div className="grid divide-y px-4 py-6 md:px-6 md:py-8">
        <div className="pb-5">
          <div className="relative max-h-90 overflow-hidden">
            <div className="space-y-2">
              {employees.map((employee, index) => (
                <div
                  key={employee.name}
                  className={cn(
                    "rounded-xl bg-background p-3 transition-opacity",
                    index === 0 || index === employees.length - 1
                      ? "opacity-45"
                      : index === 1 || index === employees.length - 2
                        ? "opacity-70"
                        : "opacity-100",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "inline-flex size-9 items-center justify-center rounded-full text-sm font-semibold",
                        employeeToneClasses[index].avatar,
                      )}
                    >
                      {employee.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {employee.name}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 font-medium",
                            employeeToneClasses[index].role,
                          )}
                        >
                          {employee.role}
                        </span>
                        <span className="inline-flex rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                          {employee.pin}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-linear-to-b from-background to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-background to-transparent" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid divide-y px-4 py-6 md:px-6 md:py-8">
      <div className="pb-5">
        <div className="h-105 rounded-xl bg-background p-3">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex size-5 items-center justify-center rounded-md bg-linear-to-br from-sky-500 via-violet-500 to-emerald-500" />
            <span className="text-xs font-medium">{t("history.title")}</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="ml-auto max-w-[95%] rounded-lg bg-sky-50 px-2.5 py-1.5 text-sky-700 dark:bg-sky-950/20 dark:text-sky-300">
              {t("history.messages.0")}
            </div>
            <div className="max-w-[96%] rounded-lg bg-muted/30 px-2.5 py-1.5 text-muted-foreground">
              {t("history.messages.1")}
            </div>
            <div className="max-w-[96%] rounded-lg bg-muted/30 px-2.5 py-1.5 text-muted-foreground">
              {t("history.messages.2")}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
              {t("history.tags.0")}
            </span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
              {t("history.tags.1")}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted/40 px-2 py-1.5">
            <IconCircleCheck className="size-3.5 text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground">
              {t("history.footer")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
