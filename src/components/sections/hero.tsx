"use client";

import GenericExpandableList from "@/components/pos/expandable-list";
import POSHeader from "@/components/pos/pos-header";
import POSNav, { type POSNavItem } from "@/components/pos/pos-nav";
import { Badge } from "@/components/ui/badge";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  IconBuildingWarehouse,
  IconCashRegister,
  IconChartLine,
  IconChevronLeft,
  IconChevronRight,
  IconFileInvoice,
  IconHistory,
  IconInvoice,
  IconLayoutDashboard,
  IconPackage,
  IconReceipt,
  IconSearch,
  IconSettings,
  IconSlash,
  IconTruck,
  IconUserSquare,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { AnimatePresence, motion, useInView, type Variants } from "framer-motion";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

type DemoTab = "sell" | "products" | "employees" | "sales";

type DemoFlow = {
  route: string;
  title: string;
  status: string;
  steps: string[];
};

type ProductDemo = {
  id: string;
  name: string;
  barcode: string;
  price: number;
  stock: number;
  category: string;
  status: "active" | "inactive";
  image_url?: string;
};

type EmployeeDemo = {
  id: string;
  name: string;
  role: "owner" | "admin" | "cashier";
  email: string;
  phone: string;
  status: "active" | "inactive";
};

type SaleHistoryDemo = {
  sale_id: string;
  sale_number: number;
  customer_name: string | null;
  employee_name: string;
  cash_register_name: string | null;
  payment_method: "cash" | "card" | "transfer";
  payment_amount: number;
  money_received: number | null;
  change_amount: number | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: "completed" | "returned" | "canceled";
  has_electronic_invoice: boolean;
  electronic_invoice_status?: string | null;
  cufe?: string | null;
  notes?: string | null;
  sale_date: string;
  created_at: string;
};

const TAB_ORDER: DemoTab[] = ["sell", "products", "employees", "sales"];

function getDemoLocale(language: string) {
  return language.startsWith("en") ? "en-US" : "es-CO";
}

function formatCurrency(value: number, language: string) {
  return `$${value.toLocaleString(getDemoLocale(language))}`;
}

function getDemoFlows(
  t: (key: string, options?: Record<string, unknown>) => string | object,
): Record<DemoTab, DemoFlow> {
  return {
    sell: {
      route: "/sell",
      title: t("demo.flows.sell.title") as string,
      status: t("demo.flows.sell.status") as string,
      steps: t("demo.flows.sell.steps", { returnObjects: true }) as string[],
    },
    products: {
      route: "/store/products",
      title: t("demo.flows.products.title") as string,
      status: t("demo.flows.products.status") as string,
      steps: t("demo.flows.products.steps", { returnObjects: true }) as string[],
    },
    employees: {
      route: "/store/employees",
      title: t("demo.flows.employees.title") as string,
      status: t("demo.flows.employees.status") as string,
      steps: t("demo.flows.employees.steps", {
        returnObjects: true,
      }) as string[],
    },
    sales: {
      route: "/store/sales-history",
      title: t("demo.flows.sales.title") as string,
      status: t("demo.flows.sales.status") as string,
      steps: t("demo.flows.sales.steps", { returnObjects: true }) as string[],
    },
  };
}

function getProductsDemo(
  t: (key: string, options?: Record<string, unknown>) => string,
): ProductDemo[] {
  const imageMap = [
    "/demo/niches/barrio-minimercado.svg",
    "/demo/niches/supermercado.svg",
    "/demo/niches/papeleria.svg",
    "/demo/niches/ferreteria.svg",
    "/demo/niches/farmacia.svg",
    "/demo/niches/ropa-calzado.svg",
    "/demo/niches/barrio-minimercado.svg",
    "/demo/niches/papeleria.svg",
    "/demo/niches/ferreteria.svg",
    "/demo/niches/farmacia.svg",
    "/demo/niches/supermercado.svg",
    "/demo/niches/papeleria.svg",
    "/demo/niches/ropa-calzado.svg",
    "/demo/niches/barrio-minimercado.svg",
    "/demo/niches/ferreteria.svg",
    "/demo/niches/papeleria.svg",
    "/demo/niches/farmacia.svg",
    "/demo/niches/ropa-calzado.svg",
    "/demo/niches/supermercado.svg",
  ];

  return Array.from({ length: 19 }, (_, index) => ({
    id: `p${index + 7}`,
    name: t(`datasets.products.${index}.name`),
    barcode: `77012300${String(7777 + index * 1111).padStart(4, "0")}`,
    price: [
      12900, 28900, 15900, 45900, 38900, 79900, 9900, 21900, 189900, 26900,
      54900, 32900, 129900, 14900, 17900, 24900, 31900, 89900, 63900,
    ][index],
    stock: [21, 12, 34, 7, 11, 9, 28, 19, 6, 15, 10, 17, 5, 24, 31, 22, 13, 8, 16][index],
    category: t(`datasets.products.${index}.category`),
    status: "active",
    image_url: imageMap[index],
  }));
}

function getEmployeesDemo(
  t: (key: string, options?: Record<string, unknown>) => string,
): EmployeeDemo[] {
  const roles: EmployeeDemo["role"][] = [
    "admin",
    "cashier",
    "cashier",
    "cashier",
    "admin",
    "cashier",
    "cashier",
    "cashier",
    "admin",
    "cashier",
    "cashier",
  ];
  const statuses: EmployeeDemo["status"][] = [
    "active",
    "active",
    "inactive",
    "active",
    "active",
    "inactive",
    "active",
    "active",
    "active",
    "inactive",
    "active",
  ];

  return Array.from({ length: 11 }, (_, index) => ({
    id: `e${index + 1}`,
    name: t(`datasets.employees.${index}.name`),
    role: roles[index],
    email: t(`datasets.employees.${index}.email`),
    phone: t(`datasets.employees.${index}.phone`),
    status: statuses[index],
  }));
}

function getSalesHistoryDemo(
  t: (key: string, options?: Record<string, unknown>) => string,
): SaleHistoryDemo[] {
  return [
    {
      sale_id: "s1",
      sale_number: 100231,
      customer_name: t("datasets.sales.0.customer"),
      employee_name: t("datasets.sales.0.employee"),
      cash_register_name: t("datasets.sales.0.register"),
      payment_method: "card",
      payment_amount: 58900,
      money_received: null,
      change_amount: null,
      subtotal: 49500,
      discount: 1500,
      tax: 10900,
      total: 58900,
      status: "completed",
      has_electronic_invoice: true,
      electronic_invoice_status: t("datasets.sales.0.invoiceStatus"),
      cufe: "a6f4c1e9-1c53-4d95-9e16-1010231",
      notes: t("datasets.sales.0.note"),
      sale_date: "2026-03-10T15:22:00.000Z",
      created_at: "2026-03-10T15:22:00.000Z",
    },
    {
      sale_id: "s2",
      sale_number: 100232,
      customer_name: t("datasets.sales.1.customer"),
      employee_name: t("datasets.sales.1.employee"),
      cash_register_name: t("datasets.sales.1.register"),
      payment_method: "cash",
      payment_amount: 32800,
      money_received: 35000,
      change_amount: 2200,
      subtotal: 27500,
      discount: 0,
      tax: 5300,
      total: 32800,
      status: "completed",
      has_electronic_invoice: false,
      notes: null,
      sale_date: "2026-03-10T17:41:00.000Z",
      created_at: "2026-03-10T17:41:00.000Z",
    },
    {
      sale_id: "s3",
      sale_number: 100233,
      customer_name: t("datasets.sales.2.customer"),
      employee_name: t("datasets.sales.2.employee"),
      cash_register_name: t("datasets.sales.2.register"),
      payment_method: "transfer",
      payment_amount: 129900,
      money_received: null,
      change_amount: null,
      subtotal: 110000,
      discount: 3000,
      tax: 22900,
      total: 129900,
      status: "returned",
      has_electronic_invoice: true,
      electronic_invoice_status: t("datasets.sales.2.invoiceStatus"),
      cufe: "b4d7f92c-6cb6-4a3a-9aac-1010233",
      notes: t("datasets.sales.2.note"),
      sale_date: "2026-03-11T09:08:00.000Z",
      created_at: "2026-03-11T09:08:00.000Z",
    },
    {
      sale_id: "s4",
      sale_number: 100234,
      customer_name: t("datasets.sales.3.customer"),
      employee_name: t("datasets.sales.3.employee"),
      cash_register_name: t("datasets.sales.3.register"),
      payment_method: "card",
      payment_amount: 21900,
      money_received: null,
      change_amount: null,
      subtotal: 18400,
      discount: 0,
      tax: 3500,
      total: 21900,
      status: "canceled",
      has_electronic_invoice: false,
      notes: t("datasets.sales.3.note"),
      sale_date: "2026-03-11T12:14:00.000Z",
      created_at: "2026-03-11T12:14:00.000Z",
    },
    {
      sale_id: "s5",
      sale_number: 100235,
      customer_name: t("datasets.sales.4.customer"),
      employee_name: t("datasets.sales.4.employee"),
      cash_register_name: t("datasets.sales.4.register"),
      payment_method: "cash",
      payment_amount: 45800,
      money_received: 50000,
      change_amount: 4200,
      subtotal: 38500,
      discount: 1200,
      tax: 8500,
      total: 45800,
      status: "completed",
      has_electronic_invoice: false,
      notes: t("datasets.sales.4.note"),
      sale_date: "2026-03-11T18:05:00.000Z",
      created_at: "2026-03-11T18:05:00.000Z",
    },
    {
      sale_id: "s6",
      sale_number: 100236,
      customer_name: t("datasets.sales.5.customer"),
      employee_name: t("datasets.sales.5.employee"),
      cash_register_name: t("datasets.sales.5.register"),
      payment_method: "card",
      payment_amount: 74200,
      money_received: null,
      change_amount: null,
      subtotal: 62300,
      discount: 2100,
      tax: 14000,
      total: 74200,
      status: "completed",
      has_electronic_invoice: true,
      electronic_invoice_status: t("datasets.sales.5.invoiceStatus"),
      cufe: "c8b2f1f0-2f19-47da-b3bc-1010236",
      notes: t("datasets.sales.5.note"),
      sale_date: "2026-03-12T09:22:00.000Z",
      created_at: "2026-03-12T09:22:00.000Z",
    },
    {
      sale_id: "s7",
      sale_number: 100237,
      customer_name: t("datasets.sales.6.customer"),
      employee_name: t("datasets.sales.6.employee"),
      cash_register_name: t("datasets.sales.6.register"),
      payment_method: "cash",
      payment_amount: 19800,
      money_received: 20000,
      change_amount: 200,
      subtotal: 16600,
      discount: 0,
      tax: 3200,
      total: 19800,
      status: "completed",
      has_electronic_invoice: false,
      notes: null,
      sale_date: "2026-03-12T11:14:00.000Z",
      created_at: "2026-03-12T11:14:00.000Z",
    },
    {
      sale_id: "s8",
      sale_number: 100238,
      customer_name: t("datasets.sales.7.customer"),
      employee_name: t("datasets.sales.7.employee"),
      cash_register_name: t("datasets.sales.7.register"),
      payment_method: "transfer",
      payment_amount: 156300,
      money_received: null,
      change_amount: null,
      subtotal: 132000,
      discount: 5000,
      tax: 29300,
      total: 156300,
      status: "returned",
      has_electronic_invoice: true,
      electronic_invoice_status: t("datasets.sales.7.invoiceStatus"),
      cufe: "f1a7de48-31ec-4f58-99d8-1010238",
      notes: t("datasets.sales.7.note"),
      sale_date: "2026-03-12T13:47:00.000Z",
      created_at: "2026-03-12T13:47:00.000Z",
    },
    {
      sale_id: "s9",
      sale_number: 100239,
      customer_name: t("datasets.sales.8.customer"),
      employee_name: t("datasets.sales.8.employee"),
      cash_register_name: t("datasets.sales.8.register"),
      payment_method: "card",
      payment_amount: 26700,
      money_received: null,
      change_amount: null,
      subtotal: 22400,
      discount: 0,
      tax: 4300,
      total: 26700,
      status: "canceled",
      has_electronic_invoice: false,
      notes: t("datasets.sales.8.note"),
      sale_date: "2026-03-12T16:03:00.000Z",
      created_at: "2026-03-12T16:03:00.000Z",
    },
    {
      sale_id: "s10",
      sale_number: 100240,
      customer_name: t("datasets.sales.9.customer"),
      employee_name: t("datasets.sales.9.employee"),
      cash_register_name: t("datasets.sales.9.register"),
      payment_method: "cash",
      payment_amount: 88400,
      money_received: 90000,
      change_amount: 1600,
      subtotal: 74300,
      discount: 1900,
      tax: 16000,
      total: 88400,
      status: "completed",
      has_electronic_invoice: true,
      electronic_invoice_status: t("datasets.sales.9.invoiceStatus"),
      cufe: "d0c6db7b-8fef-470f-9e1e-1010240",
      notes: t("datasets.sales.9.note"),
      sale_date: "2026-03-12T18:28:00.000Z",
      created_at: "2026-03-12T18:28:00.000Z",
    },
  ];
}

function HeroTitles() {
  const { t } = useTranslation("landing", { keyPrefix: "hero" });

  return (
    <div className="flex w-full max-w-204.5 justify-center items-center flex-col space-y-2 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.62, duration: 0.22, ease: "easeOut" }}
      >
        <Button
          variant="outline"
          size="sm"
          className="relative overflow-visible rounded-full border-0 bg-transparent p-0 text-xs shadow-none hover:bg-transparent"
        >
          <BorderBeam
            duration={5}
            size={50}
            className="from-transparent via-amber-400/60 to-transparent"
          />

          <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1">
            <span>{t("pill.text")}</span>
            <IconChevronRight className="size-3!" />
          </span>
        </Button>
      </motion.div>
      <motion.h1
        className="text-4xl text-center font-semibold leading-tight text-foreground  sm:text-5xl md:text-6xl"
        initial={{ filter: "blur(10px)", opacity: 0, y: 50 }}
        animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
        transition={{ delay: 0.05, duration: 0.32 }}
      >
        <span className="block text-balance max-w-3xl">{t("titles.line1")}</span>
        <span className="block text-balance max-w-3xl">{t("titles.line2")}</span>
      </motion.h1>
      <motion.p
        className="max-w-2xl text-center text-lg leading-7 text-muted-foreground sm:text-xl sm:leading-9 text-balance"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.24 }}
      >
        {t("description")}
      </motion.p>
    </div>
  );
}

function HeroCTA() {
  const { i18n, t: toastT } = useTranslation("landing", { keyPrefix: "hero" });
  const lang = i18n.language;

  return (
    <div className="flex w-full justify-center items-center flex-col ">
      <motion.div
        className="flex w-full sm:flex-row sm:space-x-4 sm:space-y-0"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.24, duration: 0.24 }}
      >
        <div className="flex flex-col justify-center items-center w-full sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
          <div className="w-full flex gap-4 justify-center items-center">
            <Button className="rounded-lg" asChild>
              <Link href={`/${lang}/signup`}>
                {toastT("buttons.startTrial")}
              </Link>
            </Button>
            <Button className="rounded-lg" variant={"outline"}>
              <Link href={`/${lang}/login`}>{toastT("buttons.login")}</Link>
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function DemoSidebar({ activeTab }: { activeTab: DemoTab }) {
  const { t } = useTranslation("landing", { keyPrefix: "hero.demo" });
  const isProducts = activeTab === "products";
  const isEmployees = activeTab === "employees";
  const isSales = activeTab === "sales";

  const storeItems = [
    {
      id: "dashboard",
      label: t("sidebar.items.dashboard"),
      icon: IconLayoutDashboard,
      active: false,
    },
    {
      id: "products",
      label: t("sidebar.items.products"),
      icon: IconPackage,
      active: isProducts,
    },
    {
      id: "stock-movements",
      label: t("sidebar.items.stockMovements"),
      icon: IconBuildingWarehouse,
      active: false,
    },
    {
      id: "sales-history",
      label: t("sidebar.items.salesHistory"),
      icon: IconHistory,
      active: isSales,
    },
    {
      id: "cash-registers",
      label: t("sidebar.items.cashRegisters"),
      icon: IconCashRegister,
      active: false,
    },
    {
      id: "electronic-invoicing",
      label: t("sidebar.items.electronicInvoicing"),
      icon: IconFileInvoice,
      active: false,
    },
    {
      id: "employees",
      label: t("sidebar.items.employees"),
      icon: IconUserSquare,
      active: isEmployees,
    },
    {
      id: "customers",
      label: t("sidebar.items.customers"),
      icon: IconUsers,
      active: false,
    },
    {
      id: "suppliers",
      label: t("sidebar.items.suppliers"),
      icon: IconTruck,
      active: false,
    },
    {
      id: "store-settings",
      label: t("sidebar.items.settings"),
      icon: IconSettings,
      active: false,
    },
    { id: "usage", label: t("sidebar.items.usage"), icon: IconChartLine, active: false },
    { id: "invoices", label: t("sidebar.items.invoices"), icon: IconInvoice, active: false },
    { id: "plans", label: t("sidebar.items.plans"), icon: IconPackage, active: false },
  ];

  return (
    <aside className="z-20 flex h-full flex-col gap-0 border-r bg-sidebar text-sidebar-foreground">
      <SidebarHeader className="h-30 justify-center gap-2 space-y-0 border-b py-2">
        <div className="flex items-center gap-2 py-1">
          <div className="flex size-8 items-center justify-center overflow-hidden rounded-md bg-sidebar-accent/30">
            <StoreLogoSvg />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">{t("sidebar.store.name")}</p>
            <p className="text-[11px] text-sidebar-foreground/70 leading-tight">
              {t("sidebar.store.user")}
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="h-10 w-full justify-between border px-3"
        >
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 opacity-70" />
            <span className="text-muted-foreground">{t("sidebar.search")}</span>
          </div>
          <div className="hidden md:flex items-center text-muted-foreground">
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <span className="mx-1">+</span>
              <Kbd>F</Kbd>
            </KbdGroup>
          </div>
        </Button>
      </SidebarHeader>

      <SidebarContent className="gap-0 overflow-hidden pt-0">
        <ScrollArea className="h-full">
          <SidebarGroup>
            <SidebarGroupContent className="pb-2">
              <Button
                variant="ghost"
                size="lg"
                className="w-full cursor-pointer relative justify-start gap-2 text-muted-foreground hover:text-foreground"
              >
                <IconChevronLeft className="size-4 absolute left-2" />
                <div className="w-full">{t("sidebar.backToStore")}</div>
              </Button>
            </SidebarGroupContent>

            <SidebarMenu>
              <SidebarMenuItem className="py-0">
                <SidebarGroupLabel className="px-2 pt-2 h-fit text-[10px] uppercase text-muted-foreground">
                  {t("sidebar.groups.inventorySales")}
                </SidebarGroupLabel>
              </SidebarMenuItem>
              {storeItems.slice(0, 6).map((item) => (
                <SidebarMenuItem key={item.id}>
                  <button
                    type="button"
                    data-active={item.active}
                    className={cn(
                      "peer/menu-button flex h-10 w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground",
                      !item.active && "text-muted-foreground",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "size-4",
                        !item.active && "text-muted-foreground",
                      )}
                    />
                    <span className="w-full font-normal">{item.label}</span>
                  </button>
                </SidebarMenuItem>
              ))}

              <SidebarMenuItem className="py-0">
                <SidebarGroupLabel className="px-2 pt-2 h-fit text-[10px] uppercase text-muted-foreground">
                  {t("sidebar.groups.people")}
                </SidebarGroupLabel>
              </SidebarMenuItem>
              {storeItems.slice(6, 9).map((item) => (
                <SidebarMenuItem key={item.id}>
                  <button
                    type="button"
                    data-active={item.active}
                    className={cn(
                      "peer/menu-button flex h-10 w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground",
                      !item.active && "text-muted-foreground",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "size-4",
                        !item.active && "text-muted-foreground",
                      )}
                    />
                    <span className="w-full font-normal">{item.label}</span>
                  </button>
                </SidebarMenuItem>
              ))}

              <SidebarMenuItem className="py-0">
                <SidebarGroupLabel className="px-2 pt-2 h-fit text-[10px] uppercase text-muted-foreground">
                  {t("sidebar.groups.settings")}
                </SidebarGroupLabel>
              </SidebarMenuItem>
              {storeItems.slice(9, 10).map((item) => (
                <SidebarMenuItem key={item.id}>
                  <button
                    type="button"
                    className="peer/menu-button flex h-10 w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm text-muted-foreground outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground"
                  >
                    <item.icon className="size-4 text-muted-foreground" />
                    <span className="w-full font-normal">{item.label}</span>
                  </button>
                </SidebarMenuItem>
              ))}

              <SidebarMenuItem className="py-0">
                <SidebarGroupLabel className="px-2 pt-2 h-fit text-[10px] uppercase text-muted-foreground">
                  {t("sidebar.groups.subscription")}
                </SidebarGroupLabel>
              </SidebarMenuItem>
              {storeItems.slice(10).map((item) => (
                <SidebarMenuItem key={item.id}>
                  <button
                    type="button"
                    className="peer/menu-button flex h-10 w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm text-muted-foreground outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground"
                  >
                    <item.icon className="size-4 text-muted-foreground" />
                    <span className="w-full font-normal">{item.label}</span>
                  </button>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="border-t" />
    </aside>
  );
}

function StoreLogoSvg() {
  return (
    <motion.div
      className="size-full rounded-md"
      style={{
        backgroundImage:
          "linear-gradient(140deg, #60a5fa 0%, #6366f1 35%, #8b5cf6 65%, #34d399 100%)",
        backgroundSize: "180% 180%",
      }}
      animate={{
        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
      }}
      transition={{
        duration: 6,
        ease: "easeInOut",
        repeat: Number.POSITIVE_INFINITY,
      }}
      aria-label="Store logo"
      role="img"
    />
  );
}

function SellSession({
  stepIndex,
  isVisible,
}: {
  stepIndex: number;
  isVisible: boolean;
}) {
  const { t, i18n } = useTranslation("landing", { keyPrefix: "hero.demo" });
  type SellProduct = {
    id: string;
    name: string;
    code: string;
    price: number;
    image_url: string;
  };

  type SellLineItem = {
    id: string;
    name: string;
    qty: number;
    price: number;
    image_url: string;
  };

  type CartScriptAction =
    | { type: "add"; productId: string }
    | { type: "remove"; productId: string };

  const products = useMemo<SellProduct[]>(
    () => [
      {
        id: "sp1",
        name: t("datasets.products.0.name"),
        code: "7701230007777",
        price: 12900,
        image_url: "/demo/niches/barrio-minimercado.svg",
      },
      {
        id: "sp2",
        name: t("datasets.products.1.name"),
        code: "7701230008888",
        price: 28900,
        image_url: "/demo/niches/supermercado.svg",
      },
      {
        id: "sp3",
        name: t("datasets.products.2.name"),
        code: "7701230009999",
        price: 15900,
        image_url: "/demo/niches/papeleria.svg",
      },
      {
        id: "sp4",
        name: t("datasets.products.3.name"),
        code: "7701230010001",
        price: 45900,
        image_url: "/demo/niches/ferreteria.svg",
      },
      {
        id: "sp5",
        name: t("datasets.products.4.name"),
        code: "7701230011001",
        price: 38900,
        image_url: "/demo/niches/farmacia.svg",
      },
      {
        id: "sp6",
        name: t("datasets.products.5.name"),
        code: "7701230012001",
        price: 79900,
        image_url: "/demo/niches/ropa-calzado.svg",
      },
      {
        id: "sp7",
        name: t("datasets.products.10.name"),
        code: "7701230017001",
        price: 54900,
        image_url: "/demo/niches/supermercado.svg",
      },
      {
        id: "sp8",
        name: t("datasets.products.13.name"),
        code: "7701230020001",
        price: 14900,
        image_url: "/demo/niches/barrio-minimercado.svg",
      },
    ],
    [t],
  );

  const [lineItems, setLineItems] = useState<SellLineItem[]>(() => [
    {
      id: products[0].id,
      name: products[0].name,
      qty: 1,
      price: products[0].price,
      image_url: products[0].image_url,
    },
    {
      id: products[1].id,
      name: products[1].name,
      qty: 1,
      price: products[1].price,
      image_url: products[1].image_url,
    },
  ]);
  const [activeSidebarTab, setActiveSidebarTab] = useState<
    "checkout" | "customers"
  >("checkout");
  const [typedQuery, setTypedQuery] = useState("");
  const [typingTargetIndex, setTypingTargetIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingPause, setTypingPause] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  const [scriptStep, setScriptStep] = useState(0);
  const sellContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.02,
        delayChildren: 0,
      },
    },
    exit: {
      opacity: 0,
      transition: {
        staggerChildren: 0.02,
        staggerDirection: -1,
      },
    },
  } satisfies Variants;

  const sellItemVariants = {
    hidden: { opacity: 0, y: 4 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.14, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      y: -4,
      transition: { duration: 0.12, ease: "easeInOut" },
    },
  } satisfies Variants;

  const subtotal = lineItems.reduce(
    (acc, item) => acc + item.qty * item.price,
    0,
  );
  const tax = Math.round(subtotal * 0.19);
  const total = subtotal + tax;
  const paid = stepIndex >= 2 && lineItems.length > 0 ? total : 0;

  const typingTargets = useMemo(
    () => [
      products[0].name,
      products[2].name,
      products[5].name,
      products[7].name,
    ],
    [products],
  );

  const scriptActions: CartScriptAction[] = useMemo(
    () => [
      { type: "add", productId: "sp1" },
      { type: "add", productId: "sp1" },
      { type: "add", productId: "sp2" },
      { type: "add", productId: "sp4" },
      { type: "add", productId: "sp8" },
      { type: "remove", productId: "sp8" },
      { type: "remove", productId: "sp4" },
      { type: "remove", productId: "sp2" },
      { type: "remove", productId: "sp1" },
    ],
    [],
  );

  const addToCart = (product: SellProduct) => {
    setLineItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          qty: 1,
          price: product.price,
          image_url: product.image_url,
        },
      ];
    });
  };

  useEffect(() => {
    if (!isVisible) return;

    const currentTarget = typingTargets[typingTargetIndex] ?? "";
    const typingSpeed = isDeleting ? 70 : 110;
    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (typedQuery.length < currentTarget.length) {
          setTypedQuery(currentTarget.slice(0, typedQuery.length + 1));
          return;
        }
        if (typingPause < 12) {
          setTypingPause((prev) => prev + 1);
          return;
        }
        setIsDeleting(true);
        setTypingPause(0);
        return;
      }

      if (typedQuery.length > 0) {
        setTypedQuery((prev) => prev.slice(0, -1));
        return;
      }

      setIsDeleting(false);
      setTypingTargetIndex((prev) => (prev + 1) % typingTargets.length);
    }, typingSpeed);

    return () => window.clearTimeout(timer);
  }, [
    isDeleting,
    typedQuery,
    typingPause,
    typingTargetIndex,
    typingTargets,
    isVisible,
  ]);

  useEffect(() => {
    if (!isVisible) return;

    const cursorTimer = window.setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);
    return () => window.clearInterval(cursorTimer);
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    const action = scriptActions[scriptStep];
    if (!action) return;

    setLineItems((prev) => {
      if (action.type === "add") {
        const product = products.find((item) => item.id === action.productId);
        if (!product) return prev;
        const existing = prev.find((item) => item.id === action.productId);
        if (existing) {
          return prev.map((item) =>
            item.id === action.productId
              ? { ...item, qty: item.qty + 1 }
              : item,
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            qty: 1,
            price: product.price,
            image_url: product.image_url,
          },
        ];
      }

      return prev.filter((item) => item.id !== action.productId);
    });

    const nextTimer = window.setTimeout(() => {
      setScriptStep((prev) => (prev + 1) % scriptActions.length);
    }, 1600);

    return () => window.clearTimeout(nextTimer);
  }, [products, scriptActions, scriptStep, isVisible]);

  return (
    <motion.div
      className="grid h-full grid-cols-[1fr_370px] overflow-hidden"
      variants={sellContainerVariants}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <motion.div
        className="flex min-h-0 flex-col border-r"
        variants={sellItemVariants}
      >
        <motion.div
          className="sticky top-0 z-20 bg-background"
          variants={sellItemVariants}
        >
          <motion.div
            className="flex h-14 items-center justify-between border-b px-4"
            variants={sellItemVariants}
          >
            <div className="flex items-center gap-1 text-sm">
              <Image
                src="/logo-light.svg"
                alt="Mart POS"
                width={32}
                height={32}
                className="invert dark:invert-0"
              />
              <IconSlash className="size-3.5 text-muted-foreground/40" />
              <div className="flex items-center gap-1 rounded-md bg-sidebar-accent/20 px-1.5 py-1">
                <div className="flex size-8 items-center justify-center overflow-hidden rounded-md bg-sidebar-accent/30">
                  <StoreLogoSvg />
                </div>
                <div>
                  <p className="font-medium leading-none">{t("sellSession.store.name")}</p>
                  <p className="text-xs text-muted-foreground">{t("sellSession.store.register")}</p>
                </div>
              </div>
            </div>
            <Button size="sm" variant="ghost" className="h-10 gap-2 px-2">
              <div className="text-right max-md:hidden">
                <p className="text-sm font-medium leading-none">{t("sellSession.actions.closeRegister")}</p>
                <p className="text-xs text-muted-foreground">
                  {t("sellSession.actions.currentUser")}
                </p>
              </div>
              <div className="flex size-8 items-center justify-center">
                <IconX className="size-4" />
              </div>
            </Button>
          </motion.div>
          <motion.div
            className="flex h-16 items-center gap-3 border-b px-4"
            variants={sellItemVariants}
          >
            <div className="relative w-full">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={`${typedQuery}${showCursor ? "|" : ""}`}
                readOnly
                placeholder={t("sellSession.searchPlaceholder")}
                className="h-10 pl-9 shadow-none"
              />
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          className="min-h-0 flex-1 overflow-y-auto p-4"
          variants={sellItemVariants}
        >
          <div className="grid grid-cols-4 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                role="button"
                tabIndex={0}
                onClick={() => addToCart(product)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    addToCart(product);
                  }
                }}
                className="cursor-pointer rounded-xl border bg-card p-3 transition hover:border-primary/40"
              >
                <div className="mb-3 relative aspect-square w-full overflow-hidden rounded-lg bg-muted/30">
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    className="object-contain p-3"
                  />
                </div>
                <p className="line-clamp-1 text-sm font-medium">
                  {product.name}
                </p>
                <p className="text-xs text-muted-foreground">{product.code}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {formatCurrency(product.price, i18n.language)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <motion.aside
        className="flex h-full flex-col"
        variants={sellItemVariants}
      >
        <motion.div
          className="sticky top-0 z-20 bg-background"
          variants={sellItemVariants}
        >
          <motion.div
            className="flex h-14 flex-col items-start justify-center border-b px-4"
            variants={sellItemVariants}
          >
            <p className="text-sm font-medium">{t("sellSession.summary.title")}</p>
            <p className="text-xs text-muted-foreground">{t("sellSession.summary.defaultCustomer")}</p>
          </motion.div>
          <motion.div
            className="relative flex h-16 items-end border-b px-4 pb-0"
            variants={sellItemVariants}
          >
            <Tabs
              value={activeSidebarTab}
              onValueChange={(value) =>
                setActiveSidebarTab(value as "checkout" | "customers")
              }
              className="relative w-full gap-0"
            >
              <TabsList
                variant="line"
                className="relative bottom-0.5 grid w-fit grid-cols-2 p-0"
              >
                <TabsTrigger
                  className="cursor-pointer pb-0 after:-bottom-px"
                  value="checkout"
                >
                  {t("sellSession.tabs.checkout")}
                </TabsTrigger>
                <TabsTrigger
                  className="cursor-pointer pb-0 after:-bottom-px"
                  value="customers"
                >
                  {t("sellSession.tabs.customers")}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </motion.div>
        </motion.div>

        {activeSidebarTab === "checkout" ? (
          <>
            <div className="flex-1 overflow-y-auto">
              {lineItems.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  {t("sellSession.empty")}
                </p>
              )}
              <AnimatePresence initial={false}>
                {lineItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-between gap-3 border-b px-4 py-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="relative size-10 overflow-hidden rounded-md border bg-muted/20">
                        <Image
                          src={item.image_url}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <span className="truncate">
                        <motion.span
                          key={`${item.id}-${item.qty}`}
                          initial={{ scale: 1.18 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.15 }}
                          className="inline-block"
                        >
                          {item.qty}x
                        </motion.span>{" "}
                        {item.name}
                      </span>
                    </div>
                    <span className="shrink-0">
                      {formatCurrency(item.qty * item.price, i18n.language)}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="space-y-2 border-t px-4 py-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>{t("sellSession.totals.subtotal")}</span>
                <span>{formatCurrency(subtotal, i18n.language)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>{t("sellSession.totals.tax")}</span>
                <span>{formatCurrency(tax, i18n.language)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>{t("sellSession.totals.total")}</span>
                <span>{formatCurrency(total, i18n.language)}</span>
              </div>
              <Button
                className={cn(
                  "h-10 w-full justify-center",
                  paid > 0 &&
                    "bg-emerald-600 text-white hover:bg-emerald-600/90",
                )}
                disabled={lineItems.length === 0}
              >
                {paid > 0
                  ? t("sellSession.actions.saleCompleted")
                  : t("sellSession.actions.charge")}
              </Button>
              <Button className="w-full" variant="ghost" size="sm">
                {t("sellSession.actions.clearCart")}
              </Button>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              {[
                t("sellSession.customers.finalCustomer"),
                "Ana Pardo",
                "Empresa ABC SAS",
                "Carlos Molina",
                "María Gutiérrez",
              ].map((customer, index) => (
                <div
                  key={customer}
                  className={cn(
                    "rounded-md border px-3 py-2 text-sm",
                    index === 0
                      ? "bg-muted/40 font-medium"
                      : "hover:bg-muted/30",
                  )}
                >
                  {customer}
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.aside>
    </motion.div>
  );
}

function ProductsSession({ expandedId }: { expandedId: string | null }) {
  const { t, i18n } = useTranslation("landing", { keyPrefix: "hero.demo" });
  const productsDemo = useMemo(() => getProductsDemo(t), [t]);
  const formatCategory = (category: string) => {
    const categoryMap: Record<string, string> = {
      "Tienda de barrio y minimercado": t("common.categories.cornerStore"),
      "Supermercado pequeño": t("common.categories.smallSupermarket"),
      Papelería: t("common.categories.stationery"),
      Ferretería: t("common.categories.hardware"),
      Farmacia: t("common.categories.pharmacy"),
      "Ropa y calzado": t("common.categories.apparel"),
    };

    return categoryMap[category] ?? category;
  };

  return (
    <div className="p-4">
      <GenericExpandableList<ProductDemo>
        items={productsDemo.slice(0, 6)}
        identifier={(item) => item.id}
        initialExpandedId={productsDemo[0]?.id ?? null}
        expandedId={expandedId}
        isStatic
        actionsLabel={t("productsSession.actionsLabel")}
        actions={[
          {
            label: () => t("productsSession.actions.edit"),
            onClick: () => undefined,
          },
          {
            label: () => t("productsSession.actions.updateStock"),
            onClick: () => undefined,
          },
        ]}
        mainInfo={{
          title: (item) => item.name,
          subtitle: (item) => item.barcode,
          mobileSubtitle: (item) => formatCurrency(item.price, i18n.language),
          image: (item) => item.image_url,
          imageContainerClassName: "bg-transparent border-transparent",
          fallbackIcon: (
            <IconPackage className="size-4 text-muted-foreground/60" />
          ),
        }}
        columns={[
          {
            label: t("productsSession.columns.price"),
            render: (item) => formatCurrency(item.price, i18n.language),
          },
          {
            label: t("productsSession.columns.stock"),
            render: (item) => String(item.stock),
          },
          {
            label: t("productsSession.columns.category"),
            render: (item) => formatCategory(item.category),
          },
        ]}
        detailGroups={[
          {
            items: [
              { label: t("productsSession.detail.product"), render: (item) => item.name },
              { label: t("productsSession.detail.code"), render: (item) => item.barcode },
              {
                label: t("productsSession.detail.status"),
                render: (item) =>
                  item.status === "active"
                    ? t("common.status.active")
                    : t("common.status.inactive"),
              },
            ],
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.status === "active" ? "default" : "outline"}>
            {item.status === "active"
              ? t("common.status.active")
              : t("common.status.inactive")}
          </Badge>
        )}
      />
    </div>
  );
}

function EmployeesSession({ expandedId }: { expandedId: string | null }) {
  const { t } = useTranslation("landing", { keyPrefix: "hero.demo" });
  const employeesDemo = useMemo(() => getEmployeesDemo(t), [t]);
  const formatRole = (role: EmployeeDemo["role"]) => {
    if (role === "owner") return t("common.roles.owner");
    if (role === "admin") return t("common.roles.admin");
    return t("common.roles.cashier");
  };

  return (
    <div className="p-4">
      <GenericExpandableList<EmployeeDemo>
        items={employeesDemo.slice(0, 6)}
        identifier={(item) => item.id}
        initialExpandedId={employeesDemo[0]?.id ?? null}
        expandedId={expandedId}
        isStatic
        actionsLabel={t("employeesSession.actionsLabel")}
        actions={[
          {
            label: () => t("employeesSession.actions.edit"),
            onClick: () => undefined,
          },
          {
            label: () => t("employeesSession.actions.changeRole"),
            onClick: () => undefined,
          },
        ]}
        mainInfo={{
          title: (item) => item.name,
          subtitle: (item) => item.email,
          mobileSubtitle: (item) => formatRole(item.role),
          fallbackIcon: (
            <IconUserSquare className="size-4 text-muted-foreground/70" />
          ),
        }}
        columns={[
          {
            label: t("employeesSession.columns.role"),
            render: (item) => formatRole(item.role),
          },
          {
            label: t("employeesSession.columns.phone"),
            render: (item) => item.phone,
          },
          {
            label: t("employeesSession.columns.status"),
            render: (item) =>
              item.status === "active"
                ? t("common.status.active")
                : t("common.status.inactive"),
          },
        ]}
        detailGroups={[
          {
            items: [
              { label: t("employeesSession.detail.name"), render: (item) => item.name },
              { label: t("employeesSession.detail.email"), render: (item) => item.email },
              { label: t("employeesSession.detail.phone"), render: (item) => item.phone },
            ],
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.status === "active" ? "default" : "outline"}>
            {item.status === "active"
              ? t("common.status.active")
              : t("common.status.inactive")}
          </Badge>
        )}
      />
    </div>
  );
}

function SalesSession({ expandedId }: { expandedId: string | null }) {
  const { t, i18n } = useTranslation("landing", { keyPrefix: "hero.demo" });
  const salesHistoryDemo = useMemo(() => getSalesHistoryDemo(t), [t]);
  const formatPaymentMethodLabel = (
    method: SaleHistoryDemo["payment_method"],
  ) => {
    if (method === "cash") return t("common.paymentMethods.cash");
    if (method === "card") return t("common.paymentMethods.card");
    return t("common.paymentMethods.transfer");
  };
  const formatCustomerName = (customerName: string | null) => {
    if (!customerName || customerName === "Cliente final") {
      return t("sellSession.summary.defaultCustomer");
    }

    return customerName;
  };
  const formatRegisterName = (registerName: string | null) => {
    const registerMap: Record<string, string> = {
      "Caja Principal": t("salesSession.registers.main"),
      "Caja 2": t("salesSession.registers.second"),
      "Caja 3": t("salesSession.registers.third"),
    };

    if (!registerName) return "-";
    return registerMap[registerName] ?? registerName;
  };
  const formatElectronicStatus = (status?: string | null) => {
    const statusMap: Record<string, string> = {
      "Validada DIAN": t("salesSession.invoiceStatus.validated"),
      Aceptada: t("salesSession.invoiceStatus.accepted"),
    };

    if (!status) return "-";
    return statusMap[status] ?? status;
  };
  const formatNotes = (notes?: string | null) => {
    const notesMap: Record<string, string> = {
      "Entrega inmediata": t("salesSession.notes.immediateDelivery"),
      "Devolución parcial por producto defectuoso": t(
        "salesSession.notes.partialReturn",
      ),
      "Cobro duplicado anulado": t("salesSession.notes.duplicateCharge"),
      "Pago en efectivo": t("salesSession.notes.cashPayment"),
      "Venta normal": t("salesSession.notes.regularSale"),
      "Devolución por ajuste de pedido": t("salesSession.notes.orderAdjustment"),
      "Anulada por error en ítem": t("salesSession.notes.itemError"),
      "Compra mixta": t("salesSession.notes.mixedPurchase"),
    };

    if (!notes) return "-";
    return notesMap[notes] ?? notes;
  };

  return (
    <div className="p-4">
      <GenericExpandableList<SaleHistoryDemo>
        items={salesHistoryDemo.slice(0, 6)}
        identifier={(item) => item.sale_id}
        initialExpandedId={salesHistoryDemo[0]?.sale_id ?? null}
        expandedId={expandedId}
        isStatic
        actionsLabel={t("salesSession.actionsLabel")}
        actions={[
          {
            label: () => t("salesSession.actions.viewDetail"),
            onClick: () => undefined,
          },
          {
            label: () => t("salesSession.actions.downloadSummary"),
            onClick: () => undefined,
          },
        ]}
        mainInfo={{
          title: (item) => `${item.sale_number}`,
          subtitle: (item) => formatCurrency(item.total, i18n.language),
          mobileSubtitle: (item) =>
            `${t("salesSession.totalPrefix")} ${formatCurrency(item.total, i18n.language)}`,
          showImageContainer: false,
          fallbackIcon: (
            <IconReceipt className="size-5 text-muted-foreground" />
          ),
        }}
        columns={[
          {
            label: t("salesSession.columns.customer"),
            render: (item) => formatCustomerName(item.customer_name),
          },
          {
            label: t("salesSession.columns.method"),
            render: (item) => formatPaymentMethodLabel(item.payment_method),
          },
        ]}
        detailGroups={[
          {
            items: [
              {
                label: t("salesSession.detail.subtotal"),
                render: (item) => formatCurrency(item.subtotal, i18n.language),
              },
              {
                label: t("salesSession.detail.tax"),
                render: (item) => formatCurrency(item.tax, i18n.language),
              },
              {
                label: t("salesSession.detail.discount"),
                render: (item) =>
                  `-${formatCurrency(item.discount, i18n.language)}`,
              },
              {
                label: t("salesSession.detail.payment"),
                render: (item) => formatCurrency(item.payment_amount, i18n.language),
              },
            ],
          },
          {
            items: [
              {
                label: t("salesSession.detail.register"),
                render: (item) => formatRegisterName(item.cash_register_name),
              },
              {
                label: t("salesSession.detail.cashier"),
                render: (item) => item.employee_name || "-",
              },
              {
                label: t("salesSession.detail.change"),
                render: (item) =>
                  item.change_amount !== null
                    ? formatCurrency(item.change_amount, i18n.language)
                    : "-",
              },
              {
                label: t("salesSession.detail.date"),
                render: (item) =>
                  new Date(item.sale_date || item.created_at).toLocaleString(
                    getDemoLocale(i18n.language),
                    {
                      dateStyle: "short",
                      timeStyle: "short",
                    },
                  ),
              },
            ],
          },
          {
            items: [
              {
                label: t("salesSession.detail.electronicInvoice"),
                render: (item) =>
                  item.has_electronic_invoice
                    ? t("common.yes")
                    : t("common.no"),
              },
              {
                label: t("salesSession.detail.cufe"),
                render: (item) => item.cufe || "-",
                hidden: (item) => !item.has_electronic_invoice || !item.cufe,
              },
              {
                label: t("salesSession.detail.dianStatus"),
                render: (item) =>
                  formatElectronicStatus(item.electronic_invoice_status),
                hidden: (item) =>
                  !item.has_electronic_invoice ||
                  !item.electronic_invoice_status,
              },
              {
                label: t("salesSession.detail.notes"),
                render: (item) => formatNotes(item.notes),
              },
            ],
          },
        ]}
        statusBadge={(item) => {
          const statusMap: Record<
            SaleHistoryDemo["status"],
            { label: string; variant: "default" | "secondary" | "destructive" }
          > = {
            completed: { label: t("common.saleStatus.completed"), variant: "default" },
            returned: { label: t("common.saleStatus.returned"), variant: "secondary" },
            canceled: { label: t("common.saleStatus.canceled"), variant: "destructive" },
          };
          const config = statusMap[item.status];
          return <Badge variant={config.variant}>{config.label}</Badge>;
        }}
      />
    </div>
  );
}

function AppSessions({
  activeTab,
  isVisible,
}: {
  activeTab: "products" | "employees" | "sales";
  isVisible: boolean;
}) {
  const { t } = useTranslation("landing", { keyPrefix: "hero.demo" });
  const productsDemo = useMemo(() => getProductsDemo(t), [t]);
  const employeesDemo = useMemo(() => getEmployeesDemo(t), [t]);
  const salesHistoryDemo = useMemo(() => getSalesHistoryDemo(t), [t]);
  const [typedQuery, setTypedQuery] = useState("");
  const [typingTargetIndex, setTypingTargetIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingPause, setTypingPause] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  const typingTargets = useMemo(() => {
    if (activeTab === "products") {
      return [
        productsDemo[0]?.name ?? "",
        productsDemo[2]?.name ?? "",
        productsDemo[3]?.name ?? "",
        productsDemo[4]?.name ?? "",
      ];
    }

    if (activeTab === "employees") {
      return [
        employeesDemo[0]?.name ?? "",
        employeesDemo[1]?.name ?? "",
        employeesDemo[4]?.name ?? "",
        employeesDemo[5]?.name ?? "",
      ];
    }

    return [
      `Sale ${salesHistoryDemo[0]?.sale_number ?? 100231}`,
      t("salesSession.noCustomer"),
      t("common.paymentMethods.card"),
      t("sellSession.store.register"),
    ];
  }, [activeTab, employeesDemo, productsDemo, salesHistoryDemo, t]);

  useEffect(() => {
    setTypedQuery("");
    setTypingTargetIndex(0);
    setIsDeleting(false);
    setTypingPause(0);
  }, [activeTab]);

  useEffect(() => {
    if (!isVisible) return;

    const currentTarget = typingTargets[typingTargetIndex] ?? "";
    const typingSpeed = isDeleting ? 70 : 110;
    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (typedQuery.length < currentTarget.length) {
          setTypedQuery(currentTarget.slice(0, typedQuery.length + 1));
          return;
        }
        if (typingPause < 10) {
          setTypingPause((prev) => prev + 1);
          return;
        }
        setIsDeleting(true);
        setTypingPause(0);
        return;
      }

      if (typedQuery.length > 0) {
        setTypedQuery((prev) => prev.slice(0, -1));
        return;
      }

      setIsDeleting(false);
      setTypingTargetIndex((prev) => (prev + 1) % typingTargets.length);
    }, typingSpeed);

    return () => window.clearTimeout(timer);
  }, [
    isDeleting,
    typedQuery,
    typingPause,
    typingTargetIndex,
    typingTargets,
    isVisible,
  ]);

  useEffect(() => {
    if (!isVisible) return;

    const cursorTimer = window.setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);
    return () => window.clearInterval(cursorTimer);
  }, [isVisible]);

  const autoExpandSequence = useMemo(() => {
    const ids =
      activeTab === "products"
        ? productsDemo.slice(0, 3).map((item) => item.id)
        : activeTab === "employees"
          ? employeesDemo.slice(0, 3).map((item) => item.id)
          : salesHistoryDemo.slice(0, 3).map((item) => item.sale_id);

    if (ids.length < 3) return [ids[0] ?? null];
    return [null, ids[2], null, ids[1], null, ids[2], null, ids[0]];
  }, [activeTab, employeesDemo, productsDemo, salesHistoryDemo]);

  const [autoExpandStep, setAutoExpandStep] = useState(0);
  const [autoExpandedId, setAutoExpandedId] = useState<string | null>(
    autoExpandSequence[0] ?? null,
  );

  useEffect(() => {
    setAutoExpandStep(0);
    setAutoExpandedId(autoExpandSequence[0] ?? null);
  }, [autoExpandSequence]);

  useEffect(() => {
    if (!isVisible) return;

    const timer = window.setTimeout(() => {
      const nextStep = (autoExpandStep + 1) % autoExpandSequence.length;
      setAutoExpandStep(nextStep);
      setAutoExpandedId(autoExpandSequence[nextStep] ?? null);
    }, 3200);

    return () => window.clearTimeout(timer);
  }, [autoExpandStep, autoExpandSequence, isVisible]);

  const navItems: POSNavItem[] = [
    {
      id: "demo-search",
      type: "slot",
      region: "left",
      order: 1,
      component: (
        <div className="relative w-full">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={`${typedQuery}${showCursor ? "|" : ""}`}
            readOnly
            placeholder={
              activeTab === "products"
                ? t("appSessions.search.products")
                : activeTab === "employees"
                  ? t("appSessions.search.employees")
                  : t("appSessions.search.sales")
            }
            className="h-10 pl-9 pr-3 shadow-none"
          />
        </div>
      ),
    },
  ];

  const headerButtons = (() => {
    if (activeTab === "products") {
      return [
        {
          title: t("appSessions.buttons.goToSell"),
          icon: "IconShoppingCart" as const,
          href: "/sell",
        },
        {
          title: t("appSessions.buttons.newProduct"),
          icon: "IconPlus" as const,
          isPrimary: true,
        },
      ];
    }

    if (activeTab === "employees") {
      return [
        {
          title: t("appSessions.buttons.goToSell"),
          icon: "IconShoppingCart" as const,
          href: "/sell",
        },
        {
          title: t("appSessions.buttons.newEmployee"),
          icon: "IconUserPlus" as const,
          isPrimary: true,
        },
      ];
    }

    return [
      {
        title: t("appSessions.buttons.goToSell"),
        icon: "IconShoppingCart" as const,
        href: "/sell",
        isPrimary: true,
      },
    ];
  })();

  return (
    <div className="grid h-full grid-cols-[300px_1fr] overflow-hidden">
      <DemoSidebar activeTab={activeTab} />
      <div className="min-w-0 bg-background">
        <div className="sticky top-0 z-10">
          <POSHeader
            isStatic
            links={[
              {
                title:
                  activeTab === "products"
                    ? t("sidebar.items.products")
                    : activeTab === "employees"
                      ? t("sidebar.items.employees")
                      : t("sidebar.items.salesHistory"),
                href:
                  activeTab === "products"
                    ? "/store/products"
                    : activeTab === "employees"
                      ? "/store/employees"
                      : "/store/sales-history",
              },
            ]}
            buttons={headerButtons}
          />
          <POSNav items={navItems} />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.2 }}
            className="h-[calc(100%-109px)] overflow-y-auto"
          >
            {activeTab === "products" ? (
              <ProductsSession expandedId={autoExpandedId} />
            ) : null}
            {activeTab === "employees" ? (
              <EmployeesSession expandedId={autoExpandedId} />
            ) : null}
            {activeTab === "sales" ? (
              <SalesSession expandedId={autoExpandedId} />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function HeroInteractiveDemo() {
  const { t } = useTranslation("landing", { keyPrefix: "hero" });
  const [activeTab, setActiveTab] = useState<DemoTab>("products");
  const [stepIndex, setStepIndex] = useState(0);
  const demoInViewRef = useRef<HTMLDivElement | null>(null);
  const isDemoInView = useInView(demoInViewRef, { amount: 0.25 });
  const scaleHostRef = useRef<HTMLDivElement | null>(null);
  const [demoScale, setDemoScale] = useState(1);

  const DEMO_BASE_WIDTH = 1275;
  const DEMO_BASE_HEIGHT = 750;

  const flow = useMemo(() => getDemoFlows(t)[activeTab], [activeTab, t]);

  useEffect(() => {
    setStepIndex(0);
  }, [activeTab]);

  useEffect(() => {
    if (!isDemoInView) return;

    const timer = setInterval(() => {
      setStepIndex((prev) => (prev >= flow.steps.length - 1 ? 0 : prev + 1));
    }, 1500);

    return () => clearInterval(timer);
  }, [flow.steps.length, isDemoInView]);

  useEffect(() => {
    if (!isDemoInView) return;

    const TAB_DURATION_MS = 7000;
    const autoSwitchTimer = window.setTimeout(() => {
      setActiveTab((prev) => {
        const currentIndex = TAB_ORDER.indexOf(prev);
        const nextIndex = (currentIndex + 1) % TAB_ORDER.length;
        return TAB_ORDER[nextIndex];
      });
    }, TAB_DURATION_MS);

    return () => window.clearTimeout(autoSwitchTimer);
  }, [activeTab, isDemoInView]);

  useEffect(() => {
    const host = scaleHostRef.current;
    if (!host) return;

    const updateScale = () => {
      const availableWidth = host.clientWidth;
      const nextScale = Math.min(1, availableWidth / DEMO_BASE_WIDTH);
      setDemoScale(nextScale);
    };

    updateScale();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateScale);
      observer.observe(host);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  return (
    <motion.div
      ref={demoInViewRef}
      className="select-none relative flex items-center flex-col w-full"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.34, duration: 0.24, ease: "easeOut" }}
    >
      <motion.div
        className="pointer-events-auto w-full flex justify-center items-center mb-4 border-y sm:px-0"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.38, duration: 0.2, ease: "easeOut" }}
      >
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as DemoTab)}
          className="w-full max-w-275 items-start"
        >
          <div className="relative w-full">
            <TabsList className="grid border-x border-border w-full grid-cols-4 gap-x-px rounded-none bg-border  h-12! p-0 shadow-none">
              <TabsTrigger
                value="sell"
                className="relative cursor-pointer shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                {t("demo.tabs.sell")}
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-0.5",
                    activeTab === "sell" ? "bg-border/70" : "bg-transparent",
                  )}
                >
                  <motion.span
                    className="block h-full bg-primary"
                    initial={{ width: "0%" }}
                    animate={{ width: activeTab === "sell" ? "100%" : "0%" }}
                    transition={{
                      duration: activeTab === "sell" ? 7 : 0.2,
                      ease: "linear",
                    }}
                  />
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="products"
                className="relative cursor-pointer shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                {t("demo.tabs.products")}
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-0.5",
                    activeTab === "products"
                      ? "bg-border/70"
                      : "bg-transparent",
                  )}
                >
                  <motion.span
                    className="block h-full bg-primary"
                    initial={{ width: "0%" }}
                    animate={{
                      width: activeTab === "products" ? "100%" : "0%",
                    }}
                    transition={{
                      duration: activeTab === "products" ? 7 : 0.2,
                      ease: "linear",
                    }}
                  />
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="employees"
                className="relative cursor-pointer shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                {t("demo.tabs.employees")}
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-0.5",
                    activeTab === "employees"
                      ? "bg-border/70"
                      : "bg-transparent",
                  )}
                >
                  <motion.span
                    className="block h-full bg-primary"
                    initial={{ width: "0%" }}
                    animate={{
                      width: activeTab === "employees" ? "100%" : "0%",
                    }}
                    transition={{
                      duration: activeTab === "employees" ? 7 : 0.2,
                      ease: "linear",
                    }}
                  />
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="sales"
                className="relative cursor-pointer shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                {t("demo.tabs.sales")}
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-0.5",
                    activeTab === "sales" ? "bg-border/70" : "bg-transparent",
                  )}
                >
                  <motion.span
                    className="block h-full bg-primary"
                    initial={{ width: "0%" }}
                    animate={{ width: activeTab === "sales" ? "100%" : "0%" }}
                    transition={{
                      duration: activeTab === "sales" ? 7 : 0.2,
                      ease: "linear",
                    }}
                  />
                </span>
              </TabsTrigger>
            </TabsList>
          </div>
        </Tabs>
      </motion.div>
      <motion.div
        ref={scaleHostRef}
        className="relative p-5! w-full"
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.46, duration: 0.24, ease: "easeOut" }}
        style={{ height: `${DEMO_BASE_HEIGHT * demoScale}px` }}
      >
        <div
          className="absolute left-1/2 px-10 top-0"
          style={{
            width: `${DEMO_BASE_WIDTH}px`,
            height: `${DEMO_BASE_HEIGHT}px`,
            transform: `translateX(-50%) scale(${demoScale})`,
            transformOrigin: "top center",
          }}
        >
          <div className="h-full rounded-3xl bg-muted/90 p-1.5">
            <div className="h-full overflow-hidden rounded-2xl border-2 border-border bg-background">
              <div className="pointer-events-none h-full select-none">
                <AnimatePresence mode="wait">
                  {activeTab === "sell" ? (
                    <motion.div
                      key="demo-sell"
                      className="h-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <SellSession
                        stepIndex={stepIndex}
                        isVisible={isDemoInView}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`demo-app-${activeTab}`}
                      className="h-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <AppSessions
                        activeTab={
                          activeTab as "products" | "employees" | "sales"
                        }
                        isVisible={isDemoInView}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="border-t px-6 py-3 text-xs text-muted-foreground">
                  {t("demo.footer")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-24 bg-linear-to-t from-background via-background/95 to-transparent sm:h-28 md:h-32" />
    </motion.div>
  );
}

export default function Hero2() {
  return (
    <section id="hero">
      <div className="relative flex w-full space-y-20 justify-center items-center flex-col pt-20 sm:pt-24 md:pt-20">
        <div>
          <HeroTitles />
          <HeroCTA />
        </div>
        <HeroInteractiveDemo />
      </div>
    </section>
  );
}
