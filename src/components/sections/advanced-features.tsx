"use client";

import Section from "@/components/marketing/section";
import { cn } from "@/lib/utils";
import {
  IconArrowUpRight,
  IconCloudUp,
  IconDeviceIpadHorizontal,
  IconGitBranch,
  IconPrinter,
  IconReceipt2,
  IconWifiOff,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

type FeatureRow = {
  id: "offline" | "sync" | "printing";
  eyebrow: string;
  title: string;
  description: string;
  status: string;
  icon: typeof IconWifiOff;
  tone: "amber" | "sky" | "emerald";
  metricValue: string;
  metricLabel: string;
};

export default function AdvancedFeaturesSection() {
  const { t } = useTranslation("landing", {
    keyPrefix: "advanced-features",
  });

  const rows: FeatureRow[] = [
    {
      id: "offline",
      eyebrow: t("cards.offline.eyebrow"),
      title: t("cards.offline.title"),
      description: t("cards.offline.description"),
      status: t("preview.steps.0.title"),
      icon: IconWifiOff,
      tone: "amber",
      metricValue: t("preview.metrics.0.value"),
      metricLabel: t("preview.metrics.0.label"),
    },
    {
      id: "sync",
      eyebrow: t("cards.sync.eyebrow"),
      title: t("cards.sync.title"),
      description: t("cards.sync.description"),
      status: t("preview.steps.1.title"),
      icon: IconGitBranch,
      tone: "sky",
      metricValue: t("preview.metrics.1.value"),
      metricLabel: t("preview.metrics.1.label"),
    },
    {
      id: "printing",
      eyebrow: t("cards.printing.eyebrow"),
      title: t("cards.printing.title"),
      description: t("cards.printing.description"),
      status: t("preview.steps.2.title"),
      icon: IconPrinter,
      tone: "emerald",
      metricValue: t("preview.metrics.2.value"),
      metricLabel: t("preview.metrics.2.label"),
    },
  ];

  return (
    <Section
      subtitle={`${t("title.line1")} ${t("title.line2")}`}
      description={t("description")}
      className="border-y border-border/60 bg-background"
    >
      <div className="mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-2xl border bg-background">
          {rows.map((row) => (
            <div
              key={row.id}
              className="grid border-b last:border-b-0 md:grid-cols-[0.9fr_1.1fr] md:[&>*:not(:first-child)]:border-l lg:grid-cols-[0.72fr_1.28fr_0.9fr]"
            >
              <div className="px-4 py-6 md:px-6 md:py-8">
                <p className="text-xs text-muted-foreground">{row.eyebrow}</p>
                <h3 className="mt-2 text-base font-semibold text-foreground md:text-lg">
                  {row.title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                  {row.description}
                </p>
              </div>

              <div className="py-0">
                {row.id === "offline" ? (
                  <OfflineDiagram
                    leftTitle={t("preview.diagram.offline.leftTitle")}
                    rightTitle={t("preview.diagram.offline.rightTitle")}
                    lines={[
                      t("preview.diagram.offline.lines.0"),
                      t("preview.diagram.offline.lines.1"),
                      t("preview.diagram.offline.lines.2"),
                    ]}
                    rightLines={[
                      t("preview.diagram.offline.rightLines.0"),
                      t("preview.diagram.offline.rightLines.1"),
                      t("preview.diagram.offline.rightLines.2"),
                    ]}
                  />
                ) : null}
                {row.id === "sync" ? (
                  <SyncDiagram
                    queueTitle={t("preview.diagram.sync.queueTitle")}
                    serverTitle={t("preview.diagram.sync.serverTitle")}
                    serverLines={[
                      t("preview.diagram.sync.serverLines.0"),
                      t("preview.diagram.sync.serverLines.1"),
                      t("preview.diagram.sync.serverLines.2"),
                    ]}
                  />
                ) : null}
                {row.id === "printing" ? (
                  <PrintingDiagram
                    leftTitle={t("preview.diagram.printing.leftTitle")}
                    rightTitle={t("preview.diagram.printing.rightTitle")}
                    leftLines={[
                      t("preview.diagram.printing.leftLines.0"),
                      t("preview.diagram.printing.leftLines.1"),
                      t("preview.diagram.printing.leftLines.2"),
                    ]}
                    rightLines={[
                      t("preview.diagram.printing.rightLines.0"),
                      t("preview.diagram.printing.rightLines.1"),
                      t("preview.diagram.printing.rightLines.2"),
                    ]}
                  />
                ) : null}
              </div>

              <div className="hidden lg:block">
                <RightStack row={row} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function RightStack({ row }: { row: FeatureRow }) {
  const Icon = row.icon;

  return (
    <div className="flex h-full items-center bg-muted/20 p-5">
      <div
        className={cn(
          "w-full px-1 py-1",
          getToneBorder(row.tone),
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div
            className={cn(
              "flex size-10 items-center justify-center rounded-2xl border bg-background",
              getToneSurface(row.tone),
            )}
          >
            <Icon className={cn("size-4.5", getToneText(row.tone))} />
          </div>
          <span className="text-xs text-muted-foreground">{row.status}</span>
        </div>

        <div className="mt-5 border-l border-border pl-4">
          <p className="text-xl font-semibold text-foreground">
            {row.metricValue}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{row.metricLabel}</p>
          <div className="mt-4 flex gap-2">
            <span className="h-1.5 flex-1 rounded-full bg-foreground/80" />
            <span className="h-1.5 w-10 rounded-full bg-foreground/20" />
            <span className="h-1.5 w-6 rounded-full bg-foreground/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

function OfflineDiagram({
  leftTitle,
  rightTitle,
  lines,
  rightLines,
}: {
  leftTitle: string;
  rightTitle: string;
  lines: [string, string, string];
  rightLines: [string, string, string];
}) {
  return (
    <div className="h-full min-h-56 bg-linear-to-br from-amber-50/50 via-background to-background px-4 py-5 dark:from-amber-950/10">
      <div className="grid h-full gap-4 md:grid-cols-[0.95fr_0.2fr_0.85fr]">
        <DiagramNode
          icon={IconDeviceIpadHorizontal}
          title={leftTitle}
          lines={lines}
        />
        <Connector tone="amber" />
        <DiagramNode
          icon={IconWifiOff}
          title={rightTitle}
          lines={rightLines}
          align="end"
        />
      </div>
    </div>
  );
}

function SyncDiagram({
  queueTitle,
  serverTitle,
  serverLines,
}: {
  queueTitle: string;
  serverTitle: string;
  serverLines: [string, string, string];
}) {
  return (
    <div className="h-full min-h-56 bg-linear-to-br from-sky-50/50 via-background to-background px-4 py-5 dark:from-sky-950/10">
      <div className="grid h-full gap-4 md:grid-cols-[0.8fr_0.3fr_0.9fr]">
        <div className="bg-background/40 p-4">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-2xl border border-sky-200/80 bg-sky-50 dark:border-sky-900/70 dark:bg-sky-950/30">
              <IconGitBranch className="size-4 text-sky-600 dark:text-sky-400" />
            </div>
            <p className="text-sm font-medium text-foreground">{queueTitle}</p>
          </div>
          <div className="mt-4 space-y-2">
            <QueueBar active />
            <QueueBar active />
            <QueueBar />
          </div>
        </div>
        <Connector tone="sky" icon={IconCloudUp} />
        <DiagramNode
          icon={IconCloudUp}
          title={serverTitle}
          lines={serverLines}
          align="end"
        />
      </div>
    </div>
  );
}

function PrintingDiagram({
  leftTitle,
  rightTitle,
  leftLines,
  rightLines,
}: {
  leftTitle: string;
  rightTitle: string;
  leftLines: [string, string, string];
  rightLines: [string, string, string];
}) {
  return (
    <div className="h-full min-h-56 bg-linear-to-br from-emerald-50/50 via-background to-background px-4 py-5 dark:from-emerald-950/10">
      <div className="grid h-full gap-4 md:grid-cols-[0.85fr_0.25fr_0.9fr]">
        <DiagramNode
          icon={IconReceipt2}
          title={leftTitle}
          lines={leftLines}
        />
        <Connector tone="emerald" icon={IconPrinter} />
        <DiagramNode
          icon={IconPrinter}
          title={rightTitle}
          lines={rightLines}
          align="end"
        />
      </div>
    </div>
  );
}

function DiagramNode({
  icon,
  title,
  lines,
  align = "start",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  lines: [string, string, string];
  align?: "start" | "end";
}) {
  const Icon = icon;

  return (
    <div
      className={cn("p-4", align === "end" ? "md:mt-8" : "")}
    >
      <div className="flex items-center gap-2">
        <div className="flex size-9 items-center justify-center rounded-2xl border border-border bg-background">
          <Icon className="size-4 text-foreground" />
        </div>
        <p className="text-sm font-medium text-foreground">{title}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 border-l border-border pl-3">
        {lines.map((line) => (
          <span
            key={line}
            className="rounded-full bg-background px-3 py-1.5 text-sm text-muted-foreground ring-1 ring-border"
          >
            {line}
          </span>
        ))}
      </div>
    </div>
  );
}

function Connector({
  tone,
  icon: Icon = IconArrowUpRight,
}: {
  tone: "amber" | "sky" | "emerald";
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-center justify-center">
      <div className="flex w-full items-center justify-center gap-2 md:flex-col">
        <span
          className={cn("h-px w-8 md:h-8 md:w-px", getToneLine(tone))}
        />
        <div className="flex size-9 items-center justify-center rounded-full bg-background ring-1 ring-border">
          <Icon className={cn("size-4", getToneText(tone))} />
        </div>
        <span
          className={cn("h-px w-8 md:h-8 md:w-px", getToneLine(tone))}
        />
      </div>
    </div>
  );
}

function QueueBar({ active = false }: { active?: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2">
      <span
        className={cn(
          "size-2 rounded-full",
          active ? "bg-emerald-500" : "bg-foreground/20",
        )}
      />
      <span className="h-1.5 flex-1 rounded-full bg-foreground/10" />
      <span className="h-1.5 w-8 rounded-full bg-foreground/10" />
    </div>
  );
}

function getToneBorder(tone: FeatureRow["tone"]) {
  return {
    amber: "border-amber-200/70 dark:border-amber-900/60",
    sky: "border-sky-200/70 dark:border-sky-900/60",
    emerald: "border-emerald-200/70 dark:border-emerald-900/60",
  }[tone];
}

function getToneSurface(tone: FeatureRow["tone"]) {
  return {
    amber: "border-amber-200/80 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/30",
    sky: "border-sky-200/80 bg-sky-50 dark:border-sky-900/70 dark:bg-sky-950/30",
    emerald:
      "border-emerald-200/80 bg-emerald-50 dark:border-emerald-900/70 dark:bg-emerald-950/30",
  }[tone];
}

function getToneText(tone: FeatureRow["tone"]) {
  return {
    amber: "text-amber-600 dark:text-amber-400",
    sky: "text-sky-600 dark:text-sky-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
  }[tone];
}

function getToneLine(tone: FeatureRow["tone"]) {
  return {
    amber: "bg-amber-300/80 dark:bg-amber-700/70",
    sky: "bg-sky-300/80 dark:bg-sky-700/70",
    emerald: "bg-emerald-300/80 dark:bg-emerald-700/70",
  }[tone];
}
