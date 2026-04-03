"use client";

import Section from "@/components/marketing/section";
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
import { useTranslation } from "react-i18next";

export default function Component() {
  const { t } = useTranslation("landing", { keyPrefix: "problem" });
  const problems = [
    {
      title: t("problems.0.title"),
      description: t("problems.0.description"),
      visual: <ConnectivityVisual />,
    },
    {
      title: t("problems.1.title"),
      description: t("problems.1.description"),
      visual: <AnalyticsVisual />,
    },
    {
      title: t("problems.2.title"),
      description: t("problems.2.description"),
      visual: <WorkflowVisual />,
    },
  ] as const;

  return (
    <Section
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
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
    <div className="grid size-full place-content-center gap-1 mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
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
      <div className="flex h-24 w-full items-end gap-1 mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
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
  const { t } = useTranslation("landing", { keyPrefix: "problem.visuals" });

  return (
    <div className="grid size-full place-content-center gap-1 mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex items-center gap-1 transition-transform duration-700 ease-out group-hover:-translate-x-5">
        <GhostChip />
        <ActionChip icon={IconFileText} label={t("manualSteps")} />
        <ActionChip icon={IconCopy} label={t("duplicateData")} />
        <GhostChip />
      </div>
      <div className="flex items-center gap-1 transition-transform duration-700 ease-out group-hover:-translate-x-5">
        <GhostChip />
        <ActionChip icon={IconPencil} label={t("editOneByOne")} />
        <ActionChip icon={IconAlertTriangle} label={t("frequentErrors")} />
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
