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
import { useTranslation } from "react-i18next";
import { CartesianGrid, Line, LineChart, Pie, PieChart, XAxis } from "recharts";
import { SectionTitle, Text } from "@/components/common/typography";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import { Label } from "../ui/label";

type StepId = "setup" | "products" | "sell";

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
  payment: "cash" | "card" | "transfer";
  employee: string;
  status: "completed" | "pending";
  date: string;
};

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
  const { t } = useTranslation("landing", { keyPrefix: "how-it-works" });
  const steps = useMemo(
    () =>
      [
        {
          id: "setup" as const,
          order: t("steps.0.order"),
          title: t("steps.0.title"),
          description: t("steps.0.description"),
        },
        {
          id: "products" as const,
          order: t("steps.1.order"),
          title: t("steps.1.title"),
          description: t("steps.1.description"),
        },
        {
          id: "sell" as const,
          order: t("steps.2.order"),
          title: t("steps.2.title"),
          description: t("steps.2.description"),
        },
      ] as const,
    [t],
  );
  const [activeStep, setActiveStep] = useState<StepId>("setup");
  const [activePhase, setActivePhase] = useState<"running" | "completed">(
    "running",
  );
  const [completedSteps, setCompletedSteps] = useState<StepId[]>([]);
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { amount: 0.35 });
  const active = steps.find((step) => step.id === activeStep) ?? steps[0];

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
  }, [activeStep, isInView, steps]);

  const runningLabel: Record<StepId, string> = {
    setup: t("running.setup"),
    products: t("running.products"),
    sell: t("running.sell"),
  };

  return (
    <section id="how-it-works" ref={sectionRef}>
      <div className="container mx-auto max-w-7xl px-4 py-14 lg:py-20 xl:py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:gap-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,550px)_minmax(0,1fr)] lg:items-start lg:gap-12">
            <div className="space-y-7 lg:space-y-8">
              <div className="grid gap-4">
                <h2 className="text-pretty font-semibold tracking-tight text-3xl sm:text-3xl md:text-4xl ">
                  {t("title.line1")}
                  <br />
                  <span className="text-muted-foreground">
                    {t("title.line2")}
                  </span>
                </h2>
                <p className="max-w-md text-sm text-muted-foreground sm:text-base">
                  {t("description")}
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
                              {t("completed")}
                            </Badge>
                          ) : completedSteps.includes(step.id) ? (
                            <Badge className="border-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              <IconCheck className="size-3.5!" />
                              {t("completed")}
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
              <div className="bg-secondary p-0.5 rounded-[25px]">
                <div className="relative h-107.5 w-full max-w-112.5 select-none overflow-hidden rounded-3xl border border-border bg-background p-4 md:h-112.5">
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

function SetupPreview({ animate }: { animate: boolean }) {
  const { t } = useTranslation("landing", {
    keyPrefix: "how-it-works.preview.setup",
  });
  const chartData = [
    { month: t("chartMonths.0"), desktop: 186, mobile: 80 },
    { month: t("chartMonths.1"), desktop: 305, mobile: 200 },
    { month: t("chartMonths.2"), desktop: 237, mobile: 120 },
    { month: t("chartMonths.3"), desktop: 73, mobile: 190 },
    { month: t("chartMonths.4"), desktop: 209, mobile: 130 },
    { month: t("chartMonths.5"), desktop: 214, mobile: 140 },
  ];
  const chartConfig = {
    desktop: {
      label: t("chartLabels.desktop"),
      color: "var(--chart-1)",
    },
    mobile: {
      label: t("chartLabels.mobile"),
      color: "var(--chart-2)",
    },
  } satisfies ChartConfig;
  const storeName = useTypewriter(t("demoValues.storeName"), 0, animate);
  const phone = useTypewriter(t("demoValues.phone"), 700, animate);
  const address = useTypewriter(t("demoValues.address"), 1400, animate);
  const email = useTypewriter(t("demoValues.email"), 2100, animate);

  return (
    <motion.div
      className="space-y-5"
      variants={previewStagger}
      initial="hidden"
      animate="show"
    >
      <motion.div className="space-y-5" variants={previewItem}>
        <motion.div variants={previewItem}>
          <SectionTitle>{t("title")}</SectionTitle>
          <Text variant={"muted"}>{t("description")}</Text>
        </motion.div>
        <div className="grid grid-cols-2 gap-5">
          <motion.div className="space-y-2" variants={previewItem}>
            <Label>{t("fields.storeName.label")}</Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <IconBuildingStore className="size-4! text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                suppressHydrationWarning
                placeholder={t("fields.storeName.placeholder")}
                value={storeName}
                readOnly
              />
            </InputGroup>
          </motion.div>
          <motion.div className="space-y-2" variants={previewItem}>
            <Label>{t("fields.phone.label")}</Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <IconPhone className="size-4! text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                suppressHydrationWarning
                placeholder={t("fields.phone.placeholder")}
                value={phone}
                readOnly
              />
            </InputGroup>
          </motion.div>
          <motion.div className="space-y-2" variants={previewItem}>
            <Label>{t("fields.address.label")}</Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <IconMapPin className="size-4! text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                suppressHydrationWarning
                placeholder={t("fields.address.placeholder")}
                value={address}
                readOnly
              />
            </InputGroup>
          </motion.div>
          <motion.div className="space-y-2" variants={previewItem}>
            <Label>{t("fields.email.label")}</Label>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <IconMail className="size-4! text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                suppressHydrationWarning
                placeholder={t("fields.email.placeholder")}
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

function ProductsPreview({ animate }: { animate: boolean }) {
  const { t } = useTranslation("landing", {
    keyPrefix: "how-it-works.preview.products",
  });
  const chartDataProduct = [
    { browser: "chrome", visitors: 200, fill: "#D4D4D8" },
    { browser: "safari", visitors: 400, fill: "#404040" },
    { browser: "firefox", visitors: 400, fill: "#171717" },
  ];
  const chartConfigProduct = {
    visitors: {
      label: t("chartLabels.visitors"),
    },
    chrome: {
      label: t("chartLabels.chrome"),
      color: "var(--chart-1)",
    },
    safari: {
      label: t("chartLabels.safari"),
      color: "var(--chart-2)",
    },
    firefox: {
      label: t("chartLabels.firefox"),
      color: "var(--chart-3)",
    },
    edge: {
      label: t("chartLabels.edge"),
      color: "var(--chart-4)",
    },
    other: {
      label: t("chartLabels.other"),
      color: "var(--chart-5)",
    },
  } satisfies ChartConfig;
  const [rowsVisible, setRowsVisible] = useState(1);
  const productRows = [
    [t("rows.0.name"), t("rows.0.price")],
    [t("rows.1.name"), t("rows.1.price")],
    [t("rows.2.name"), t("rows.2.price")],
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
              <TableHead>{t("table.product")}</TableHead>
              <TableHead>{t("table.price")}</TableHead>
              <TableHead className="text-right">{t("table.actions")}</TableHead>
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
                        <span className="sr-only">{t("table.openMenu")}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        {t("table.menu.edit")}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        {t("table.menu.duplicate")}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive">
                        {t("table.menu.delete")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </motion.div>
      <motion.div
        className="grid w-full h-full grid-cols-2"
        variants={previewItem}
      >
        <motion.div className="" variants={previewItem}>
          <ChartContainer
            config={chartConfigProduct}
            className="mx-auto -rotate-55 aspect-square"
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
              {t("buttons.0")}
            </Button>
          </motion.div>
          <motion.div variants={previewItem}>
            <Button className="w-full" variant={"destructive"}>
              {t("buttons.1")}
            </Button>
          </motion.div>
          <motion.div variants={previewItem}>
            <Button className="w-full" variant={"secondary"}>
              {t("buttons.2")}
            </Button>
          </motion.div>
          <motion.div variants={previewItem}>
            <Button className="w-full" variant={"default"}>
              {t("buttons.3")}
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function SellPreview({ animate }: { animate: boolean }) {
  const { t } = useTranslation("landing", {
    keyPrefix: "how-it-works.preview.sell",
  });
  const cartProducts = [
    { name: t("products.0.name"), price: 4900 },
    { name: t("products.1.name"), price: 3500 },
    { name: t("products.2.name"), price: 6200 },
    { name: t("products.3.name"), price: 12900 },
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
              suppressHydrationWarning
              placeholder={t("searchPlaceholder")}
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
            <SectionTitle>{t("title")}</SectionTitle>
            <Text variant={"muted"}>{t("customer")}</Text>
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
          <Text variant={"muted"}>{t("total")}</Text>
          <Text variant={"default"}>${total.toLocaleString("es-CO")}</Text>
        </motion.div>
        <motion.div className="shrink-0 pt-3" variants={previewItem}>
          <Button className="w-full bg-blue-500 text-white hover:bg-blue-600">
            {saleProgress === cartProducts.length
              ? t("buttons.completed")
              : t("buttons.charge")}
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
