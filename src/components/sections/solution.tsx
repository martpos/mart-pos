"use client";

import Section from "@/components/section";
import { cn } from "@/lib/utils";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Background,
  MarkerType,
  Position,
  type Edge,
  type Node,
  ReactFlow,
} from "@xyflow/react";
import {
  IconArrowsTransferDown,
  IconCircleCheck,
  IconMessageCircleQuestion,
  IconPackage,
  IconShieldLock,
  IconSparkles,
  IconUsersGroup,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import "@xyflow/react/dist/style.css";

export default function Component() {
  const features = [
    {
      id: "inventory",
      title: "Inventario organizado",
      description:
        "Crea productos, categorías, controla stock y consulta el historial completo de movimientos. Ideal para tiendas con gran variedad de productos.",
    },
    {
      id: "sales",
      title: "Ventas rápidas y seguras",
      description:
        "Busca, escanea y cobra en segundos. Imprime tickets o entrega comprobantes con QR para que el cliente consulte la venta online.",
    },
    {
      id: "employees",
      title: "Control de empleados",
      description:
        "Crea empleados con roles como propietario, administrador o cajero. Activa PIN para operaciones sensibles como aperturas, cierres o anulaciones.",
    },
    {
      id: "ai",
      title: "Mart POS AI",
      description:
        "Pregunta y ejecuta acciones rápidas: consulta ventas, detecta productos sin stock y recibe recomendaciones para vender mejor.",
    },
  ] as const;

  return (
    <Section
      title="Sistema completo para tu tienda"
      subtitle="Simple y hecho para tu negocio"
      description="Controla ventas, inventario, empleados y cajas desde el primer día, sin instalaciones."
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
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  badge?: string;
  labelA?: string;
  labelB?: string;
  questionOnly?: boolean;
  tone?: "sky" | "violet" | "amber" | "rose" | "emerald";
}) {
  const Icon = icon;
  const toneMap = {
    sky: {
      iconWrap:
        "border-sky-200/80 from-sky-50 to-blue-50 dark:border-sky-900/50 dark:from-sky-950/30 dark:to-blue-950/20",
      icon: "text-sky-600 dark:text-blue-400",
      badge:
        "border-emerald-200 text-emerald-700 dark:border-emerald-900/60 dark:text-emerald-300",
      dot: "bg-emerald-500",
    },
    violet: {
      iconWrap:
        "border-violet-200/80 from-violet-50 to-fuchsia-50 dark:border-violet-900/50 dark:from-violet-950/30 dark:to-fuchsia-950/20",
      icon: "text-violet-600 dark:text-violet-400",
      badge:
        "border-violet-200 text-violet-700 dark:border-violet-900/60 dark:text-violet-300",
      dot: "bg-violet-500",
    },
    amber: {
      iconWrap:
        "border-amber-200/80 from-amber-50 to-orange-50 dark:border-amber-900/50 dark:from-amber-950/30 dark:to-orange-950/20",
      icon: "text-amber-600 dark:text-amber-400",
      badge:
        "border-amber-200 text-amber-700 dark:border-amber-900/60 dark:text-amber-300",
      dot: "bg-amber-500",
    },
    rose: {
      iconWrap:
        "border-rose-200/80 from-rose-50 to-pink-50 dark:border-rose-900/50 dark:from-rose-950/30 dark:to-pink-950/20",
      icon: "text-rose-600 dark:text-rose-400",
      badge:
        "border-rose-200 text-rose-700 dark:border-rose-900/60 dark:text-rose-300",
      dot: "bg-rose-500",
    },
    emerald: {
      iconWrap:
        "border-emerald-200/80 from-emerald-50 to-lime-50 dark:border-emerald-900/50 dark:from-emerald-950/30 dark:to-lime-950/20",
      icon: "text-emerald-600 dark:text-emerald-400",
      badge:
        "border-emerald-200 text-emerald-700 dark:border-emerald-900/60 dark:text-emerald-300",
      dot: "bg-emerald-500",
    },
  } as const;
  const styles = toneMap[tone];

  return (
    <div className="relative min-w-[280px] overflow-visible rounded-xl border bg-background px-4 py-3 shadow-sm">
      {!questionOnly ? (
        <span
          className={cn(
            "absolute -top-2.5 right-3 inline-flex items-center gap-1 rounded-full border bg-background px-2 py-0.5 text-[10px] font-medium lowercase first-letter:uppercase",
            styles.badge,
          )}
        >
          <span className={cn("size-1.5 rounded-full", styles.dot)} />
          {badge}
        </span>
      ) : null}

      <div
        className={`mt-1 inline-flex items-center gap-2 text-sm font-medium ${questionOnly ? "whitespace-nowrap" : ""}`}
      >
        <span
          className={cn(
            "inline-flex rounded-md border bg-gradient-to-br p-1.5",
            styles.iconWrap,
          )}
        >
          <Icon className={cn("size-4", styles.icon)} />
        </span>
        {title}
      </div>
      {subtitle && !questionOnly ? (
        <p className="mt-1 text-xs text-muted-foreground lowercase first-letter:uppercase">
          {subtitle}
        </p>
      ) : null}

      {!questionOnly ? (
        <div className="mt-3 flex items-center gap-1.5">
          <span className="inline-flex rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground lowercase first-letter:uppercase">
            {labelA}
          </span>
          <span className="inline-flex rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground lowercase first-letter:uppercase">
            {labelB}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function TreeFlow({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  return (
    <div className="h-[640px] w-full overflow-hidden">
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

function createEdge(id: string, source: string, target: string, delay = 0): Edge {
  return {
    id,
    source,
    target,
    type: "smoothstep",
    animated: false,
    style: { stroke: "rgba(34, 197, 94, 0.55)", strokeWidth: 2 },
    markerEnd: {
      type: MarkerType.Arrow,
      color: "rgba(34, 197, 94, 0.55)",
    },
    data: { delay },
  };
}

const PARENT_CENTER_X = 220;

function InventoryDiagram() {
  const nodes: Node[] = [
    createParentNode(
      "p",
      PARENT_CENTER_X,
      20,
      <FlowCard
        icon={IconArrowsTransferDown}
        title="Crea Tu Catálogo"
        subtitle="agrega productos y categorías en minutos"
        badge="listo"
        labelA="alta rápida"
        labelB="orden inicial"
        tone="sky"
      />,
    ),
    createNode(
      "c1",
      320,
      160,
      <FlowCard
        icon={IconPackage}
        title="Actualiza Al Instante"
        subtitle="edita precio, nombre y stock sin fricción"
        badge="en curso"
        labelA="cambios"
        labelB="control total"
        tone="amber"
      />,
    ),
    createNode(
      "c2",
      320,
      300,
      <FlowCard
        icon={IconCircleCheck}
        title="Desactiva Sin Riesgo"
        subtitle="retira productos inactivos sin perder historial"
        badge="seguro"
        labelA="limpieza"
        labelB="catálogo"
        tone="rose"
      />,
    ),
    createNode(
      "c3",
      320,
      440,
      <FlowCard
        icon={IconCircleCheck}
        title="Todo Bajo Control"
        subtitle="movimientos claros para decidir mejor"
        badge="completado"
        labelA="trazabilidad"
        labelB="visibilidad"
        tone="emerald"
      />,
    ),
  ];

  const edges: Edge[] = [
    createEdge("e1", "p", "c1"),
    createEdge("e2", "p", "c2", 0.15),
    createEdge("e3", "p", "c3", 0.3),
  ];

  return <TreeFlow nodes={nodes} edges={edges} />;
}

const salesProgressData = [
  { month: "ene", value: 10000 },
  { month: "feb", value: 20000 },
  { month: "mar", value: 35000 },
  { month: "abr", value: 50000 },
  { month: "may", value: 70000 },
  { month: "jun", value: 90000 },
  { month: "jul", value: 110000 },
  { month: "ago", value: 140000 },
  { month: "sep", value: 170000 },
  { month: "oct", value: 210000 },
  { month: "nov", value: 250000 },
  { month: "dic", value: 300000 },
];

const salesProgressConfig = {
  value: {
    label: "Ventas",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function SalesAreaChart() {
  const formatK = (value: number) => `${Math.round(value / 1000)}k`;

  return (
    <div className="w-full px-4 py-6 md:px-6 md:py-8">
      <p className="mb-1 text-sm font-medium">Ritmo de ventas</p>
      <p className="mb-4 text-xs text-muted-foreground">
        Tendencia semanal del progreso en caja
      </p>
      <ChartContainer config={salesProgressConfig} className="h-[180px] w-full">
        <BarChart data={salesProgressData}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.35} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={38}
            tickFormatter={formatK}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                indicator="dot"
                formatter={(value) => formatK(Number(value))}
              />
            }
          />
          <Bar
            dataKey="value"
            fill="var(--color-value)"
            radius={[6, 6, 0, 0]}
            barSize={26}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}

function EmployeesDiagram() {
  const nodes: Node[] = [
    createParentNode(
      "p",
      PARENT_CENTER_X,
      20,
      <FlowCard icon={IconUsersGroup} title="Panel de empleados" subtitle="roles y permisos" tone="violet" />,
    ),
    createNode("c1", 80, 220, <FlowCard icon={IconCircleCheck} title="Propietario" subtitle="control total" badge="activo" labelA="acceso total" labelB="seguridad" tone="emerald" />, { sourcePosition: Position.Bottom, targetPosition: Position.Top }),
    createNode(
      "c2",
      420,
      220,
      <FlowCard icon={IconCircleCheck} title="Administrador" subtitle="gestión diaria" badge="activo" labelA="operación" labelB="supervisión" tone="sky" />,
      { sourcePosition: Position.Left, targetPosition: Position.Top },
    ),
    createNode(
      "c3",
      80,
      450,
      <FlowCard
        icon={IconShieldLock}
        title="Cajero + PIN"
        subtitle="operaciones sensibles"
        badge="protegido"
        labelA="pin"
        labelB="auditoría"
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
  const nodes: Node[] = [
    createParentNode(
      "p",
      PARENT_CENTER_X,
      20,
      <FlowCard
        icon={IconMessageCircleQuestion}
        title="Pregúntale a Mart POS AI"
        subtitle="escribe lo que necesitas y lo resuelve por ti"
        badge="lista"
        labelA="asistente"
        labelB="tiempo real"
        tone="violet"
      />,
    ),
    createNode(
      "c1",
      340,
      180,
      <FlowCard
        icon={IconSparkles}
        title="¿Puedes crear un producto nuevo?"
        questionOnly
        tone="sky"
      />,
    ),
    createNode(
      "c2",
      340,
      265,
      <FlowCard
        icon={IconSparkles}
        title="¿Puedes desactivar un empleado?"
        questionOnly
        tone="rose"
      />,
    ),
    createNode(
      "c3",
      340,
      350,
      <FlowCard
        icon={IconSparkles}
        title="¿Cómo van mis ventas de hoy?"
        questionOnly
        tone="emerald"
      />,
    ),
    createNode(
      "c4",
      340,
      435,
      <FlowCard
        icon={IconSparkles}
        title="¿Qué productos se están agotando?"
        questionOnly
        tone="amber"
      />,
    ),
    createNode(
      "c5",
      340,
      520,
      <FlowCard
        icon={IconSparkles}
        title="¿Qué debo promocionar hoy?"
        questionOnly
        tone="violet"
      />,
    ),
  ];

  const edges: Edge[] = [
    createEdge("e1", "p", "c1"),
    createEdge("e2", "p", "c2", 0.15),
    createEdge("e3", "p", "c3", 0.3),
    createEdge("e4", "p", "c4", 0.45),
    createEdge("e5", "p", "c5", 0.6),
  ];

  return <TreeFlow nodes={nodes} edges={edges} />;
}

function RightStack({
  featureId,
}: {
  featureId: "inventory" | "sales" | "employees" | "ai";
}) {
  if (featureId === "inventory") {
    return (
      <div className="grid divide-y px-4 py-6 md:px-6 md:py-8">
        <div className="pb-5">
          <div className="rounded-xl border bg-background p-3">
            <p className="mb-3 text-sm font-semibold">Arroz Premium 500g</p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">SKU:</span>
                <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 font-medium text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-300">
                  PRD-10231
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Stock:</span>
                <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
                  42
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Categoría:</span>
                <span className="inline-flex rounded-full border border-zinc-300 bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                  Despensa
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="pt-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">
              <IconPackage className="size-3.5" />
              +12 unidades por compra
            </div>
            <div className="inline-flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">
              <IconPackage className="size-3.5" />
              -3 unidades por venta
            </div>
            <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">
              <IconPackage className="size-3.5" />
              +8 unidades por ajuste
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
              ticket de venta
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal:</span>
                <span>$43.900</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Impuestos:</span>
                <span>$8.300</span>
              </div>
            </div>
            <div className="my-2 border-t border-dotted" />
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Total:</span>
              <span>$52.200</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (featureId === "employees") {
    const employees = [
      { initials: "LS", name: "Laura Sánchez", role: "Administrador", pin: "PIN activo" },
      { initials: "JP", name: "Juan Pérez", role: "Cajero", pin: "PIN activo" },
      { initials: "MG", name: "María Gómez", role: "Propietario", pin: "PIN activo" },
      { initials: "CR", name: "Carlos Rojas", role: "Cajero", pin: "PIN activo" },
      { initials: "AN", name: "Ana Núñez", role: "Supervisor", pin: "PIN activo" },
    ] as const;
    const employeeToneClasses = [
      {
        avatar: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/30 dark:text-violet-300",
        role: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/30 dark:text-violet-300",
      },
      {
        avatar: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300",
        role: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300",
      },
      {
        avatar: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300",
        role: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300",
      },
      {
        avatar: "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-900/60 dark:bg-cyan-950/30 dark:text-cyan-300",
        role: "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-900/60 dark:bg-cyan-950/30 dark:text-cyan-300",
      },
      {
        avatar: "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-300",
        role: "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-300",
      },
    ] as const;

    return (
      <div className="grid divide-y px-4 py-6 md:px-6 md:py-8">
        <div className="pb-5">
          <div className="relative max-h-[360px] overflow-hidden">
            <div className="space-y-2">
              {employees.map((employee, index) => (
                <div
                  key={employee.name}
                  className={cn(
                    "rounded-xl border bg-background p-3 transition-opacity",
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
                        "inline-flex size-9 items-center justify-center rounded-full border text-sm font-semibold",
                        employeeToneClasses[index].avatar,
                      )}
                    >
                      {employee.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{employee.name}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2 py-0.5 font-medium",
                            employeeToneClasses[index].role,
                          )}
                        >
                          {employee.role}
                        </span>
                        <span className="inline-flex rounded-full border border-zinc-300 bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                          {employee.pin}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-background to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background to-transparent" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid divide-y px-4 py-6 md:px-6 md:py-8">
      <div className="pb-5">
        <div className="rounded-xl border bg-background p-3">
          <div className="mb-3 flex items-center justify-between border-b border-dashed pb-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-5 items-center justify-center rounded-md bg-gradient-to-br from-sky-500 via-violet-500 to-emerald-500" />
              <span className="text-xs font-medium">Mart POS AI</span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 px-2 py-0.5 text-[10px] text-emerald-700 dark:border-emerald-900/60 dark:text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              en línea
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="ml-auto flex max-w-[94%] items-start gap-2">
              <span className="mt-0.5 inline-flex size-5 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-300">
                <IconMessageCircleQuestion className="size-3" />
              </span>
              <div className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-sky-700 dark:border-sky-900/50 dark:bg-sky-950/20 dark:text-sky-300">
                ¿Qué productos debo promocionar hoy?
              </div>
            </div>
            <div className="flex max-w-[96%] items-start gap-2">
              <span className="mt-0.5 inline-flex size-5 items-center justify-center rounded-full border border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/30 dark:text-violet-300">
                <IconSparkles className="size-3" />
              </span>
              <div className="rounded-lg border border-border bg-muted/30 px-2.5 py-1.5 text-muted-foreground">
                Te recomiendo promocionar arroz premium, café molido y aceite vegetal
                por su alta rotación de la última semana.
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-lg border px-2 py-1.5">
            <IconMessageCircleQuestion className="size-3.5 text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground">Preguntar a AI...</span>
            <span className="ml-auto inline-flex rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              Enter
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
