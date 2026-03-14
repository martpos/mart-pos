"use client";

import GenericExpandableList from "@/components/pos/expandable-list";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  IconBuildingStore,
  IconCashRegister,
  IconCreditCard,
  IconPackage,
  IconShoppingCart,
  IconUser,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";

const steps = [
  {
    id: "setup",
    order: "Paso 1",
    title: "Configura tu tienda",
    description:
      "Define lo esencial y deja la operación lista desde el primer día.",
  },
  {
    id: "products",
    order: "Paso 2",
    title: "Agrega tus productos",
    description:
      "Carga catálogo, precios y stock con un flujo simple y rápido.",
  },
  {
    id: "sell",
    order: "Paso 3",
    title: "Abre la caja y vende",
    description:
      "Revisa ventas y prepárate para cobrar con el flujo real de caja.",
  },
] as const;

type StepId = (typeof steps)[number]["id"];

type ProductItem = {
  id: string;
  name: string;
  sku: string;
  price: string;
  stock: number;
  category: string;
  status: "active" | "low";
};

type SaleItem = {
  id: string;
  saleNumber: string;
  customer: string;
  total: string;
  payment: "Efectivo" | "Tarjeta" | "Transferencia";
  employee: string;
  status: "completed" | "pending";
  date: string;
};

const productItems: ProductItem[] = [
  {
    id: "prd-1",
    name: "Arroz 500g",
    sku: "PRD-10231",
    price: "$3.500",
    stock: 42,
    category: "Despensa",
    status: "active",
  },
  {
    id: "prd-2",
    name: "Aceite 900ml",
    sku: "PRD-10232",
    price: "$11.800",
    stock: 8,
    category: "Despensa",
    status: "low",
  },
  {
    id: "prd-3",
    name: "Leche 1L",
    sku: "PRD-10233",
    price: "$4.200",
    stock: 26,
    category: "Lácteos",
    status: "active",
  },
  {
    id: "prd-4",
    name: "Atún 170g",
    sku: "PRD-10234",
    price: "$4.900",
    stock: 17,
    category: "Enlatados",
    status: "active",
  },
];

const salesItems: SaleItem[] = [
  {
    id: "sale-1",
    saleNumber: "#10321",
    customer: "Cliente Mostrador",
    total: "$52.200",
    payment: "Efectivo",
    employee: "Laura",
    status: "completed",
    date: "Hoy 10:34",
  },
  {
    id: "sale-2",
    saleNumber: "#10320",
    customer: "Cliente Frecuente",
    total: "$21.800",
    payment: "Tarjeta",
    employee: "Juan",
    status: "completed",
    date: "Hoy 10:10",
  },
  {
    id: "sale-3",
    saleNumber: "#10319",
    customer: "Cliente Online",
    total: "$67.400",
    payment: "Transferencia",
    employee: "Ana",
    status: "pending",
    date: "Hoy 09:42",
  },
];

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState<StepId>("setup");

  const active = useMemo(
    () => steps.find((step) => step.id === activeStep) ?? steps[0],
    [activeStep],
  );

  return (
    <section id="how-it-works">
      <div className="container mx-auto max-w-7xl px-4 pb-10 pt-16 lg:pb-16 xl:pb-24">
        <div className="border-border lg:pt-16">
          <div className="grid grid-cols-12 gap-x-6 gap-y-8 pb-14 lg:pb-20">
            <div className="col-span-12 lg:col-span-6">
              <h2 className="text-pretty text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                Empieza A Vender
                <br />
                <span className="text-muted-foreground">Sin Complicaciones</span>
              </h2>
            </div>
            <p className="col-span-12 text-base text-muted-foreground sm:text-lg lg:col-span-5 lg:col-start-8">
              Configura tu operación, publica tu catálogo y cobra con un flujo
              claro para todo el equipo.
            </p>
          </div>

          <div className="grid grid-cols-12 gap-x-6 gap-y-10">
            <div className="col-span-12 lg:col-span-5 xl:col-span-4">
              <Accordion
                type="single"
                value={active.id}
                onValueChange={(value) => {
                  if (value) setActiveStep(value as StepId);
                }}
                className="border-border border-t"
              >
                {steps.map((step) => (
                  <AccordionItem
                    key={step.id}
                    value={step.id}
                    className="border-border border-b py-1"
                  >
                    <AccordionTrigger className="group rounded-xl px-2 py-2 text-left text-base font-medium hover:no-underline">
                      <span className="inline-flex items-center gap-3">
                        <Badge className="border-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          {step.order}
                        </Badge>
                        <span>{step.title}</span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="px-2 pb-3 text-sm text-muted-foreground">
                      {step.description}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            <div className="col-span-12 lg:col-span-7 xl:col-span-6 xl:col-start-6">
              <div className="relative min-h-[380px] overflow-hidden rounded-3xl bg-muted/30 p-4 sm:min-h-[420px] sm:p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="h-full pointer-events-none select-none"
                  >
                    {active.id === "setup" ? <SetupPreview /> : null}
                    {active.id === "products" ? <ProductsPreview /> : null}
                    {active.id === "sell" ? <SellPreview /> : null}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SetupPreview() {
  return (
    <div className="relative grid h-full min-h-[340px] max-h-[340px] grid-cols-3 gap-2 overflow-hidden">
      <div className="relative col-span-2 overflow-hidden rounded-xl bg-background/85 p-3">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium">Mi Tienda</p>
          <Badge className="h-6 border-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            Activa
          </Badge>
        </div>
        <div className="space-y-2.5 text-xs text-muted-foreground">
          <p className="inline-flex items-center gap-2">
            <IconBuildingStore className="size-3.5!" />
            Store: Principal
          </p>
          <p className="inline-flex items-center gap-2">
            <IconUser className="size-3.5!" />
            Encargado: Owner
          </p>
          <p className="inline-flex items-center gap-2">
            <IconCashRegister className="size-3.5!" />
            Cajas activas: 3
          </p>
        </div>

      </div>

      <div className="relative overflow-hidden rounded-xl bg-background/85 p-3">
        <p className="mb-2 text-xs text-muted-foreground">Estado general</p>
        <div className="space-y-2">
          <div className="rounded-lg bg-emerald-500/15 p-2">
            <p className="text-[10px] text-muted-foreground">Caja</p>
            <p className="text-xs font-medium">Abierta</p>
          </div>
          <div className="rounded-lg bg-cyan-500/15 p-2">
            <p className="text-[10px] text-muted-foreground">Inventario</p>
            <p className="text-xs font-medium">Sincronizado</p>
          </div>
          <div className="rounded-lg bg-fuchsia-500/15 p-2">
            <p className="text-[10px] text-muted-foreground">Equipo</p>
            <p className="text-xs font-medium">En turno</p>
          </div>
        </div>
      </div>

      <div className="relative col-span-3 overflow-hidden rounded-xl bg-background/85 p-3">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-muted/60 p-2">
            <p className="text-[10px] text-muted-foreground">Productos</p>
            <p className="text-sm font-semibold">156 activos</p>
          </div>
          <div className="rounded-lg bg-muted/60 p-2">
            <p className="text-[10px] text-muted-foreground">Empleados</p>
            <p className="text-sm font-semibold">5 en turno</p>
          </div>
          <div className="rounded-lg bg-muted/60 p-2">
          <p className="text-[10px] text-muted-foreground">Ventas hoy</p>
          <p className="text-sm font-semibold">$1.248.000</p>
          </div>
        </div>
      </div>
      <BentoCellFade />
      <FadeOverlay />
    </div>
  );
}

function ProductsPreview() {
  return (
    <div className="relative grid h-full min-h-[340px] max-h-[340px] grid-cols-3 gap-2 overflow-hidden">
      <div className="relative col-span-2 overflow-hidden rounded-xl bg-background/85 p-2">
        <GenericExpandableList<ProductItem>
          isStatic
          items={productItems}
          identifier={(item) => item.id}
          initialExpandedId="prd-1"
          mainInfo={{
            title: (item) => item.name,
            subtitle: (item) => item.sku,
            mobileSubtitle: (item) => item.sku,
            showImageContainer: false,
            fallbackIcon: <IconPackage className="size-3.5!" />,
          }}
          columns={[
            { label: "Precio", render: (item) => item.price },
            { label: "Stock", render: (item) => String(item.stock) },
            { label: "Categoría", render: (item) => item.category },
            { label: "Estado", render: (item) => (item.status === "active" ? "Activo" : "Bajo") },
          ]}
          detailGroups={[
            {
              items: [
                { label: "SKU", render: (item) => item.sku },
                { label: "Categoría", render: (item) => item.category },
                { label: "Stock", render: (item) => `${item.stock} unidades` },
                { label: "Precio", render: (item) => item.price },
              ],
            },
          ]}
          statusBadge={(item) => (
            <Badge
              className={
                item.status === "active"
                  ? "h-6 border-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "h-6 border-0 bg-amber-500/15 text-amber-700 dark:text-amber-300"
              }
            >
              {item.status === "active" ? "Activo" : "Stock Bajo"}
            </Badge>
          )}
        />
      </div>

      <div className="relative space-y-2 overflow-hidden rounded-xl bg-background/85 p-3">
        <div className="rounded-lg bg-muted/60 p-2">
          <p className="text-[10px] text-muted-foreground">Activos</p>
          <p className="text-sm font-semibold">156</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-2">
          <p className="text-[10px] text-muted-foreground">Stock bajo</p>
          <p className="text-sm font-semibold">11</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-2">
          <p className="text-[10px] text-muted-foreground">Categorías</p>
          <p className="text-sm font-semibold">23</p>
        </div>
      </div>

      <div className="relative col-span-3 overflow-hidden rounded-xl bg-background/85 p-3">
        <div className="flex items-end gap-1">
          <span className="h-4 w-full rounded-md bg-emerald-500/45" />
          <span className="h-7 w-full rounded-md bg-emerald-500/60" />
          <span className="h-10 w-full rounded-md bg-emerald-500/80" />
          <span className="h-6 w-full rounded-md bg-emerald-500/50" />
          <span className="h-8 w-full rounded-md bg-emerald-500/65" />
          <span className="h-5 w-full rounded-md bg-emerald-500/55" />
        </div>
      </div>
      <BentoCellFade />
      <FadeOverlay />
    </div>
  );
}

function SellPreview() {
  return (
    <div className="relative grid h-full min-h-[340px] max-h-[340px] grid-cols-3 gap-2 overflow-hidden">
      <div className="relative col-span-2 overflow-hidden rounded-xl bg-background/85 p-2">
        <div className="mb-2 flex items-center justify-between px-2 pt-1">
          <p className="text-xs text-muted-foreground">Historial de ventas</p>
          <Button asChild size="sm" className="h-7 rounded-lg px-2.5 text-xs">
            <Link href="/sell">Ir a vender</Link>
          </Button>
        </div>

        <div className="max-h-[270px] space-y-1.5 overflow-hidden px-1 pb-1">
          {salesItems.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded-lg bg-muted/50 px-2.5 py-2"
            >
              <span className="inline-flex h-6 min-w-14 items-center justify-center rounded-md bg-background text-[10px] font-medium text-muted-foreground">
                {item.saleNumber}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{item.customer}</p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {item.payment} • {item.employee} • {item.date}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs font-semibold">{item.total}</span>
                <Badge
                  className={
                    item.status === "completed"
                      ? "h-5 border-0 bg-emerald-500/15 px-1.5 text-[10px] text-emerald-700 dark:text-emerald-300"
                      : "h-5 border-0 bg-amber-500/15 px-1.5 text-[10px] text-amber-700 dark:text-amber-300"
                  }
                >
                  {item.status === "completed" ? "ok" : "pend"}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative space-y-2 overflow-hidden rounded-xl bg-background/85 p-3">
        <p className="text-xs text-muted-foreground">Métodos de pago</p>
        <MiniPieChart cash={55} card={30} transfer={15} />
        <div className="space-y-1 text-[11px]">
          <Legend label="Efectivo" color="bg-emerald-500" value="55%" icon={<IconCashRegister className="size-3!" />} />
          <Legend label="Tarjeta" color="bg-cyan-500" value="30%" icon={<IconCreditCard className="size-3!" />} />
          <Legend label="Transfer" color="bg-fuchsia-500" value="15%" icon={<IconPackage className="size-3!" />} />
        </div>
      </div>

      <div className="relative col-span-3 overflow-hidden rounded-xl bg-background/85 p-3">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-muted/60 p-2">
            <p className="text-[10px] text-muted-foreground">Subtotal</p>
            <p className="text-sm font-semibold">$43.900</p>
          </div>
          <div className="rounded-lg bg-muted/60 p-2">
            <p className="text-[10px] text-muted-foreground">Impuestos</p>
            <p className="text-sm font-semibold">$8.300</p>
          </div>
          <div className="rounded-lg bg-muted/60 p-2">
            <p className="text-[10px] text-muted-foreground">Total</p>
            <p className="text-sm font-semibold">$52.200</p>
          </div>
        </div>
      </div>
      <BentoCellFade />
      <FadeOverlay />
    </div>
  );
}

function BentoCellFade() {
  return (
    <>
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-background/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 bg-gradient-to-t from-background/70 to-transparent" />
    </>
  );
}

function FadeOverlay() {
  return (
    <>
      <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 bg-gradient-to-l from-background via-background/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-background via-background/85 to-transparent" />
    </>
  );
}

function Legend({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: string;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className={`size-2 rounded-full ${color}`} />
        {label}
      </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function MiniPieChart({
  cash,
  card,
  transfer,
}: {
  cash: number;
  card: number;
  transfer: number;
}) {
  const offsetCard = -cash;
  const offsetTransfer = -(cash + card);

  return (
    <svg viewBox="0 0 42 42" className="mx-auto size-20 -rotate-90">
      <circle
        cx="21"
        cy="21"
        r="15.915"
        fill="none"
        stroke="hsl(var(--muted))"
        strokeWidth="5"
      />
      <circle
        cx="21"
        cy="21"
        r="15.915"
        fill="none"
        stroke="rgb(34 197 94)"
        strokeWidth="5"
        strokeDasharray={`${cash} ${100 - cash}`}
        strokeLinecap="round"
      />
      <circle
        cx="21"
        cy="21"
        r="15.915"
        fill="none"
        stroke="rgb(6 182 212)"
        strokeWidth="5"
        strokeDasharray={`${card} ${100 - card}`}
        strokeDashoffset={offsetCard}
        strokeLinecap="round"
      />
      <circle
        cx="21"
        cy="21"
        r="15.915"
        fill="none"
        stroke="rgb(217 70 239)"
        strokeWidth="5"
        strokeDasharray={`${transfer} ${100 - transfer}`}
        strokeDashoffset={offsetTransfer}
        strokeLinecap="round"
      />
    </svg>
  );
}
