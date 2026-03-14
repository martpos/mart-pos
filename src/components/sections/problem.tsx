"use client";

import Section from "@/components/section";
import {
  IconAlertTriangle,
  IconClockHour4,
  IconCopy,
  IconDeviceDesktop,
  IconFileText,
  IconFlag,
  IconPencil,
  IconSettings,
} from "@tabler/icons-react";
import type { ComponentType } from "react";

const problems = [
  {
    title: "No están en la nube",
    description:
      "Muchos puntos de venta siguen instalados en un solo computador y no se pueden operar desde cualquier lugar.",
    visual: <ConnectivityVisual />,
  },
  {
    title: "Sin respaldo confiable",
    description:
      "Si el equipo falla o se daña, ventas, inventario y clientes pueden perderse porque todo queda local.",
    visual: <AnalyticsVisual />,
  },
  {
    title: "Alta barrera de entrada",
    description:
      "Muchos puntos de venta son difíciles de usar, requieren muchos pasos y generan mala experiencia para el equipo.",
    visual: <WorkflowVisual />,
  },
] as const;

export default function Component() {
  return (
    <Section
      title="El problema actual"
      subtitle="Puntos de venta tradicionales que frenan el negocio"
      description="La mayoría de sistemas siguen siendo locales, sin respaldo real y difíciles de escalar."
    >
      <div className="mx-auto mt-8 max-w-5xl overflow-hidden rounded-lg border md:mt-14">
        <div className="grid grid-cols-1 gap-px bg-border md:grid-cols-3">
          {problems.map((problem) => (
            <article
              key={problem.title}
              className="group relative bg-background px-6 pb-4 pt-6"
            >
              <div className="h-32 overflow-hidden">
                {problem.visual}
              </div>
              <p className="mb-2 text-sm font-medium md:text-base">
                {problem.title}{" "}
                <span className="font-normal text-muted-foreground">
                  {problem.description}
                </span>
              </p>
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}

function ConnectivityVisual() {
  return (
    <div className="grid size-full place-content-center gap-1 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex -translate-x-6 items-center gap-1 transition-transform duration-700 ease-out group-hover:translate-x-1">
        <DashCell />
        <DashCell />
        <IconCell icon={IconDeviceDesktop} />
        <IconCell icon={IconCopy} />
        <IconCell icon={IconAlertTriangle} />
        <DashCell />
        <DashCell />
      </div>
      <div className="flex -translate-x-3 items-center gap-1 transition-transform duration-700 ease-out group-hover:translate-x-4">
        <DashCell />
        <DashCell />
        <DashCell />
        <IconCell icon={IconFileText} />
        <IconCell icon={IconSettings} />
        <IconCell icon={IconClockHour4} />
      </div>
    </div>
  );
}

function AnalyticsVisual() {
  return (
    <div className="flex size-full flex-col items-start justify-end pb-4">
      <div className="flex h-24 w-full items-end gap-1 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <Bar className="h-10 group-hover:h-3" />
        <Bar className="h-12 group-hover:h-4" />
        <Bar className="h-14 group-hover:h-5" />
        <Bar className="h-11 group-hover:h-3" />
        <Bar className="h-13 group-hover:h-4" />
        <div className="relative w-full">
          <Bar className="h-20 bg-primary/90 group-hover:h-7" />
        </div>
        <Bar className="h-16 group-hover:h-6" />
        <div className="relative w-full">
          <Bar className="h-12 group-hover:h-5" />
        </div>
        <Bar className="h-10 group-hover:h-4" />
        <Bar className="h-8 group-hover:h-3" />
      </div>
      <div className="h-px w-full bg-border" />
    </div>
  );
}

function WorkflowVisual() {
  return (
    <div className="grid size-full place-content-center gap-1 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex items-center gap-1 transition-transform duration-700 ease-out group-hover:-translate-x-5">
        <GhostChip />
        <ActionChip icon={IconFileText} label="Pasos manuales" />
        <ActionChip icon={IconCopy} label="Duplicar datos" />
        <GhostChip />
      </div>
      <div className="flex items-center gap-1 transition-transform duration-700 ease-out group-hover:-translate-x-5">
        <GhostChip />
        <ActionChip icon={IconPencil} label="Editar uno por uno" />
        <ActionChip icon={IconAlertTriangle} label="Errores frecuentes" />
        <GhostChip />
      </div>
    </div>
  );
}

function DashCell() {
  return (
    <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-dashed border-primary/20 transition-transform duration-700 ease-out group-hover:-translate-x-1" />
  );
}

function IconCell({
  icon: Icon,
}: {
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex size-10 shrink-0 items-center justify-center text-primary transition-transform duration-700 ease-out group-hover:translate-x-1">
      <Icon className="size-5" />
    </div>
  );
}

function Bar({ className }: { className: string }) {
  return (
    <div
      className={`w-full rounded-t-sm bg-primary/50 transition-[height] duration-700 ease-out ${className}`}
    />
  );
}

function GhostChip() {
  return (
    <div className="h-8 w-24 rounded-sm border border-dashed border-primary/20" />
  );
}

function ActionChip({
  icon: Icon,
  label,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <div className="flex h-8 items-center whitespace-nowrap rounded-sm bg-primary/10 px-2 text-[10px] font-medium text-primary">
      <Icon className="mr-1 size-3!" />
      {label}
    </div>
  );
}
