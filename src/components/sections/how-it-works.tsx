"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  IconBuildingStore,
  IconCheck,
  IconHistory,
  IconLoader2,
  IconMail,
  IconMapPin,
  IconPhone,
  IconSearch,
} from "@tabler/icons-react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { MoreHorizontalIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CartesianGrid, Line, LineChart, Pie, PieChart, XAxis } from "recharts";
import { SectionTitle, Text } from "../typography";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import { Label } from "../ui/label";

const steps = [
  {
    id: "setup",
    order: "Paso 1",
    title: "Configurando Store",
    description: "Completando datos base de la tienda.",
  },
  {
    id: "products",
    order: "Paso 2",
    title: "Creando Productos",
    description: "Cargando catálogo, precios y stock.",
  },
  {
    id: "sell",
    order: "Paso 3",
    title: "Creando Venta",
    description: "Simulando carrito y cobro en caja.",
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

const previewStagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
} as const;

const previewItem = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: "easeOut" } },
} as const;

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState<StepId>("setup");
  const [activePhase, setActivePhase] = useState<"running" | "completed">(
    "running",
  );
  const [completedSteps, setCompletedSteps] = useState<StepId[]>([]);
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { amount: 0.35 });

  const active = useMemo(
    () => steps.find((step) => step.id === activeStep) ?? steps[0],
    [activeStep],
  );

  useEffect(() => {
    if (!isInView) return;
    const currentIndex = steps.findIndex((step) => step.id === activeStep);
    const runningMs = 4200;
    const completedMs = 800;

    const runningTimer = window.setTimeout(() => {
      setActivePhase("completed");
      setCompletedSteps((prev) =>
        prev.includes(activeStep) ? prev : [...prev, activeStep],
      );

      const completedTimer = window.setTimeout(() => {
        const nextIndex = (currentIndex + 1) % steps.length;
        const nextStep = steps[nextIndex].id;

        if (nextIndex === 0) {
          setCompletedSteps([]);
        }

        setActiveStep(nextStep);
        setActivePhase("running");
      }, completedMs);

      return () => window.clearTimeout(completedTimer);
    }, runningMs);

    return () => window.clearTimeout(runningTimer);
  }, [activeStep, isInView]);

  const runningLabel: Record<StepId, string> = {
    setup: "Configurando Store",
    products: "Creando Productos",
    sell: "Vendiendo Productos",
  };

  return (
    <section id="how-it-works" ref={sectionRef}>
      <div className="container mx-auto max-w-7xl px-4 py-14 lg:py-20 xl:py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:gap-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,550px)_minmax(0,1fr)] lg:items-start lg:gap-12">
            <div className="space-y-7 lg:space-y-8">
              <div className="grid gap-4">
                <h2 className="text-pretty font-semibold tracking-tight text-3xl sm:text-3xl md:text-4xl ">
                  Configura Tu POS
                  <br />
                  <span className="text-muted-foreground">En Minutos</span>
                </h2>
                <p className="max-w-md text-sm text-muted-foreground sm:text-base">
                  Sigue un flujo guiado para dejar tu tienda lista, crear
                  productos y empezar a cobrar sin fricción.
                </p>
              </div>

              <Accordion
                type="single"
                value={active.id}
                className="border-border mt-1 border-t"
              >
                {steps.map((step) => (
                  <AccordionItem
                    key={step.id}
                    value={step.id}
                    className="border-border border-b py-0.5"
                  >
                    <AccordionTrigger className="group rounded-xl px-2 py-2.5 text-left text-base font-medium hover:no-underline">
                      <span className="flex flex-col items-start gap-2">
                        <span>
                          {step.id === active.id &&
                          activePhase === "running" ? (
                            <Badge className="border-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              <IconLoader2 className="size-3.5! animate-spin" />
                              {runningLabel[step.id]}
                            </Badge>
                          ) : step.id === active.id &&
                            activePhase === "completed" ? (
                            <Badge className="border-0 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                              <IconCheck className="size-3.5!" />
                              Completado
                            </Badge>
                          ) : completedSteps.includes(step.id) ? (
                            <Badge className="border-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              <IconCheck className="size-3.5!" />
                              Completado
                            </Badge>
                          ) : (
                            <Badge className="border-0 bg-muted text-muted-foreground">
                              {step.order}
                            </Badge>
                          )}
                        </span>
                        <span
                          className={
                            step.id === active.id
                              ? "text-foreground"
                              : "text-muted-foreground"
                          }
                        >
                          {step.title}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="px-2 pb-3 text-sm text-muted-foreground">
                      {step.description}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            <div className="flex w-full justify-center lg:justify-end lg:pt-1">
              <div className="bg-secondary p-1 rounded-[25px]">
                <div className="relative border select-none border-border h-[430px] w-full max-w-[450px] overflow-hidden rounded-3xl bg-background p-4 md:h-[450px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={active.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.28, ease: "easeOut" }}
                      className="h-full pointer-events-none select-none"
                    >
                      {active.id === "setup" ? (
                        <SetupPreview animate={isInView} />
                      ) : null}
                      {active.id === "products" ? (
                        <ProductsPreview animate={isInView} />
                      ) : null}
                      {active.id === "sell" ? (
                        <SellPreview animate={isInView} />
                      ) : null}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];
const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function SetupPreview({ animate }: { animate: boolean }) {
  const storeName = useTypewriter("Mi Tienda Centro", 0, animate);
  const phone = useTypewriter("+57 300 123 4567", 700, animate);
  const address = useTypewriter("Calle 45 #12-33", 1400, animate);
  const email = useTypewriter("admin@mitienda.com", 2100, animate);

  return (
    <motion.div
      className="space-y-5"
      variants={previewStagger}
      initial="hidden"
      animate="show"
    >
      <motion.div className="space-y-5" variants={previewItem}>
        <motion.div variants={previewItem}>
          <SectionTitle>Informacion</SectionTitle>
          <Text variant={"muted"}>
            Completa los datos básicos de tu tienda.
          </Text>
        </motion.div>
        <div className="grid grid-cols-2 gap-5">
          <motion.div className="space-y-2" variants={previewItem}>
            <Label>Name Store</Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <IconBuildingStore className="size-4! text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Nombre de tienda"
                value={storeName}
                readOnly
              />
            </InputGroup>
          </motion.div>
          <motion.div className="space-y-2" variants={previewItem}>
            <Label>Telefono</Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <IconPhone className="size-4! text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Número de contacto"
                value={phone}
                readOnly
              />
            </InputGroup>
          </motion.div>
          <motion.div className="space-y-2" variants={previewItem}>
            <Label>Direccion</Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <IconMapPin className="size-4! text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Dirección principal"
                value={address}
                readOnly
              />
            </InputGroup>
          </motion.div>
          <motion.div className="space-y-2" variants={previewItem}>
            <Label>Email</Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <IconMail className="size-4! text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Correo del negocio"
                value={email}
                readOnly
              />
            </InputGroup>
          </motion.div>
        </div>
      </motion.div>
      <motion.div variants={previewItem}>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Line
              dataKey="desktop"
              type="monotone"
              stroke="var(--color-desktop)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              dataKey="mobile"
              type="monotone"
              stroke="var(--color-mobile)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </motion.div>
    </motion.div>
  );
}

const chartDataProduct = [
  { browser: "chrome", visitors: 200, fill: "#D4D4D8" },
  {
    browser: "safari",
    visitors: 400,
    fill: "#404040",
  },
  {
    browser: "firefox",
    visitors: 400,
    fill: "#171717",
  },
];

const chartConfigProduct = {
  visitors: {
    label: "Visitors",
  },
  chrome: {
    label: "Chrome",
    color: "var(--chart-1)",
  },
  safari: {
    label: "Safari",
    color: "var(--chart-2)",
  },
  firefox: {
    label: "Firefox",
    color: "var(--chart-3)",
  },
  edge: {
    label: "Edge",
    color: "var(--chart-4)",
  },
  other: {
    label: "Other",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

function ProductsPreview({ animate }: { animate: boolean }) {
  const [rowsVisible, setRowsVisible] = useState(1);
  const productRows = [
    ["Atún 170g", "$4.900"],
    ["Galletas", "$3.500"],
    ["Leche 1L", "$4.200"],
  ] as const;

  useEffect(() => {
    if (!animate) {
      setRowsVisible(productRows.length);
      return;
    }
    const timer = window.setInterval(() => {
      setRowsVisible((prev) => (prev >= productRows.length ? 1 : prev + 1));
    }, 1400);
    return () => window.clearInterval(timer);
  }, [productRows.length, animate]);

  return (
    <motion.div
      className="h-full grid grid-rows-2"
      variants={previewStagger}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={previewItem}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {productRows.slice(0, rowsVisible).map((row) => (
              <TableRow key={row[0]}>
                <TableCell className="font-medium">{row[0]}</TableCell>
                <TableCell>{row[1]}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8">
                        <MoreHorizontalIcon />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </motion.div>
      <motion.div className="grid w-full h-full grid-cols-2" variants={previewItem}>
        <motion.div className="" variants={previewItem}>
          <ChartContainer
            config={chartConfigProduct}
            className="mx-auto -rotate-[55deg] aspect-square"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie
                data={chartDataProduct}
                dataKey="visitors"
                nameKey="browser"
              />
            </PieChart>
          </ChartContainer>
        </motion.div>
        <motion.div className="h-full space-y-3" variants={previewStagger}>
          <motion.div variants={previewItem}>
            <Button className="w-full shadow-none" variant={"outline"}>
              Agregar Stock
            </Button>
          </motion.div>
          <motion.div variants={previewItem}>
            <Button className="w-full" variant={"destructive"}>
              Desactivar Producto
            </Button>
          </motion.div>
          <motion.div variants={previewItem}>
            <Button className="w-full" variant={"secondary"}>
              Editar Producto
            </Button>
          </motion.div>
          <motion.div variants={previewItem}>
            <Button className="w-full" variant={"default"}>
              Crear Producto
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function SellPreview({ animate }: { animate: boolean }) {
  const cartProducts = [
    { name: "Atún 170g", price: 4900 },
    { name: "Galletas", price: 3500 },
    { name: "Jugo 1L", price: 6200 },
    { name: "Papel x4", price: 12900 },
  ];
  const [saleProgress, setSaleProgress] = useState(1);
  const searchValue = useTypewriter(
    cartProducts[saleProgress - 1]?.name ?? "",
    0,
    animate,
  );

  useEffect(() => {
    if (!animate) {
      setSaleProgress(cartProducts.length);
      return;
    }
    const timer = window.setInterval(() => {
      setSaleProgress((prev) => (prev >= cartProducts.length ? 1 : prev + 1));
    }, 1300);
    return () => window.clearInterval(timer);
  }, [cartProducts.length, animate]);

  const total = cartProducts
    .slice(0, saleProgress)
    .reduce((acc, item) => acc + item.price, 0);

  return (
    <motion.div
      className="grid h-full min-h-0 grid-cols-2 gap-4"
      variants={previewStagger}
      initial="hidden"
      animate="show"
    >
      <motion.div
        className="flex min-h-0 flex-col space-y-3 rounded-xl bg-background/70 p-3"
        variants={previewItem}
      >
        <motion.div variants={previewItem}>
          <InputGroup className="bg-background/80">
            <InputGroupAddon align="inline-start">
              <IconSearch className="size-4! text-muted-foreground" />
            </InputGroupAddon>
            <InputGroupInput
              placeholder="Buscar producto..."
              value={searchValue}
              readOnly
            />
          </InputGroup>
        </motion.div>
        <motion.div
          className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1"
          variants={previewStagger}
        >
          {Array.from({ length: 9 }).map((_, idx) => (
            <motion.div key={idx} variants={previewItem}>
              <Skeleton className="h-10 w-full rounded-md"></Skeleton>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
      <motion.div
        className="flex h-full min-h-0 flex-col rounded-xl bg-background/70 px-4 py-3"
        variants={previewItem}
      >
        <motion.div
          className="mb-4 flex items-center justify-between"
          variants={previewItem}
        >
          <div>
            <SectionTitle>Venta</SectionTitle>
            <Text variant={"muted"}>Cliente Final</Text>
          </div>
          <div>
            <IconHistory className="text-muted-foreground size-4!" />
          </div>
        </motion.div>
        <motion.div
          className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1"
          variants={previewStagger}
        >
          {cartProducts.slice(0, saleProgress).map((p, i) => {
            return (
              <motion.div
                className="flex h-8 w-full items-center justify-between rounded-md bg-background/70"
                key={i}
                variants={previewItem}
              >
                <Text variant={"default"}>{p.name}</Text>
                <Text variant={"muted"}>${p.price.toLocaleString()}</Text>
              </motion.div>
            );
          })}
        </motion.div>
        <motion.div
          className="mt-2 flex items-center justify-between text-sm"
          variants={previewItem}
        >
          <Text variant={"muted"}>Total</Text>
          <Text variant={"default"}>${total.toLocaleString("es-CO")}</Text>
        </motion.div>
        <motion.div className="shrink-0 pt-3" variants={previewItem}>
          <Button className="w-full bg-blue-500 text-white hover:bg-blue-600">
            {saleProgress === cartProducts.length ? "Venta creada" : "Cobrar"}
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function useTypewriter(text: string, delay = 0, enabled = true) {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!enabled) {
      setValue(text);
      return;
    }
    setValue("");
    let timer: number | undefined;
    const start = window.setTimeout(() => {
      let idx = 0;
      timer = window.setInterval(() => {
        idx += 1;
        setValue(text.slice(0, idx));
        if (idx >= text.length) window.clearInterval(timer);
      }, 45);
    }, delay);

    return () => {
      window.clearTimeout(start);
      if (timer) window.clearInterval(timer);
    };
  }, [text, delay, enabled]);

  return value;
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
