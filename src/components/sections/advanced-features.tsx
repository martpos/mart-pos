"use client";

import DemoPlayer from "@/components/demo/demo-player";
import Section from "@/components/marketing/section";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  IconCash,
  IconDeviceDesktop,
  IconPrinter,
  IconScale,
} from "@tabler/icons-react";
import type { ComponentType } from "react";

type IntegrationCard = {
  id: "printers" | "scales" | "cash-drawers";
  title: string;
  description: string;
  badge: string;
  icon: ComponentType<{ className?: string }>;
};

const integrationCards: IntegrationCard[] = [
  {
    id: "printers",
    title: "Impresoras térmicas",
    description:
      "Imprime tickets al instante y deja todo listo instalando MPOS Core.",
    badge: "MPOS Core",
    icon: IconPrinter,
  },
  {
    id: "scales",
    title: "Básculas",
    description:
      "Pesa productos y calcula importes sin salir del flujo de venta con MPOS Core.",
    badge: "Integración directa",
    icon: IconScale,
  },
  {
    id: "cash-drawers",
    title: "Cajas registradoras",
    description:
      "Abre cajón, controla efectivo y registra cierres desde una sola vista con MPOS Core.",
    badge: "Operación diaria",
    icon: IconCash,
  },
];

const previewTimeline = [{ type: "wait", delay: 2400 }] as const;

export default function AdvancedFeaturesSection() {
  return (
    <Section
      title="Integraciones"
      subtitle="Hardware simple, listo para vender"
      description="Conecta tu operación con impresoras térmicas, básculas y cajas registradoras desde una experiencia clara y rápida."
      className="border-y border-border/60 bg-background"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {integrationCards.map((card) => {
            const Icon = card.icon;

            return (
              <Card key={card.id} className="relative overflow-hidden pt-0">
                <div className="relative flex items-center border-b justify-center">
                  <DemoPlayer
                    timeline={[...previewTimeline]}
                    isActive
                    activationDelayMs={0}
                    introAnimationMs={0}
                    baseWidth={560}
                    baseHeight={280}
                    defaultScale={1}
                    padded={false}
                    showFrame={false}
                    showControls={false}
                    showCenterOverlayButton={false}
                    cursor={false}
                  >
                    <IntegrationPreview type={card.id} icon={Icon} />
                  </DemoPlayer>
                </div>

                <CardHeader>
                  <CardAction>
                    <Badge variant="secondary">{card.badge}</Badge>
                  </CardAction>
                  <CardTitle>{card.title}</CardTitle>
                  <CardDescription>{card.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

function IntegrationPreview({
  type,
  icon: Icon,
}: {
  type: IntegrationCard["id"];
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-muted/60">
            <Icon className="size-4 text-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">
              Mart POS
            </span>
            <span className="text-xs text-muted-foreground">Integraciones</span>
          </div>
        </div>
        <Badge variant="outline">En línea</Badge>
      </div>

      <div className="grid flex-1 gap-4 p-5 grid-cols-[1.15fr_0.85fr]">
        {type === "printers" ? <PrinterPreview /> : null}
        {type === "scales" ? <ScalePreview /> : null}
        {type === "cash-drawers" ? <CashDrawerPreview /> : null}
      </div>
    </div>
  );
}

function PrinterPreview() {
  return (
    <>
      <div className="rounded-2xl border border-border bg-muted/30 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">
            Ticket de venta
          </span>
          <Badge variant="secondary">Auto print</Badge>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          <ReceiptRow label="Café latte" value="$12.000" />
          <ReceiptRow label="Croissant" value="$8.000" />
          <ReceiptRow label="Subtotal" value="$20.000" emphasized />
          <ReceiptRow label="Impresión" value="Lista" />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-muted/50">
            <IconPrinter className="size-5 text-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">
              Térmica 80mm
            </span>
            <span className="text-xs text-muted-foreground">
              USB · caja principal
            </span>
          </div>
        </div>
        <div className="mt-4 rounded-xl border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">
          Mart POS envía el ticket apenas confirmas la venta.
        </div>
      </div>
    </>
  );
}

function ScalePreview() {
  return (
    <>
      <div className="rounded-2xl border border-border bg-muted/30 p-7">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">
            Producto por peso
          </span>
          <Badge variant="secondary">Sin errores</Badge>
        </div>
        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <div className="text-xs text-muted-foreground">Peso detectado</div>
          <div className="mt-2 text-3xl font-semibold text-foreground">
            1.250 kg
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Precio por kg</span>
            <span className="font-medium text-foreground">$9.600</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-muted/50">
            <IconScale className="size-5 text-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">
              Báscula conectada
            </span>
            <span className="text-xs text-muted-foreground">
              Lectura en tiempo real
            </span>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-dashed border-border p-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Plátano</span>
            <span className="font-medium text-foreground">$12.000</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Importe calculado</span>
            <span className="font-medium text-foreground">$12.000</span>
          </div>
        </div>
      </div>
    </>
  );
}

function CashDrawerPreview() {
  return (
    <>
      <div className="rounded-2xl border border-border bg-muted/30 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">
            Caja activa
          </span>
          <Badge variant="secondary">Turno abierto</Badge>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <MetricTile label="Efectivo" value="$480.000" />
          <MetricTile label="Ventas" value="32" />
          <MetricTile label="Apertura" value="$150.000" />
          <MetricTile label="Diferencia" value="$0" />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-muted/50">
            <IconDeviceDesktop className="size-5 text-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">
              Cajón conectado
            </span>
            <span className="text-xs text-muted-foreground">
              Apertura desde venta o retiro
            </span>
          </div>
        </div>
        <div className="mt-4 rounded-xl border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">
          Mart POS mantiene el control de efectivo y cada movimiento queda
          registrado.
        </div>
      </div>
    </>
  );
}

function ReceiptRow({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-background px-3 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-foreground", emphasized && "font-semibold")}>
        {value}
      </span>
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background px-3 py-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-semibold text-foreground">{value}</div>
    </div>
  );
}
