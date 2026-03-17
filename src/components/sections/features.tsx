"use client";

import Section from "@/components/section";
import GenericExpandableList from "@/components/pos/expandable-list";
import POSHeader from "@/components/pos/pos-header";
import POSNav, { type POSNavItem } from "@/components/pos/pos-nav";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { cn } from "@/lib/utils";
import {
  IconBuildingWarehouse,
  IconChartLine,
  IconCashRegister,
  IconFileInvoice,
  IconHistory,
  IconInvoice,
  IconLayoutDashboard,
  IconPackage,
  IconReceipt,
  IconSearch,
  IconSettings,
  IconTruck,
  IconChevronLeft,
  IconUserSquare,
  IconUsers,
  IconUserPlus,
} from "@tabler/icons-react";
import {
  AtSign,
  Building2,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Glasses,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Search,
  Send,
  Sparkles,
  User,
  UserPlus as UserPlusIcon,
  Users as UsersIcon,
} from "lucide-react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  type ComponentType,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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

type FeatureContactDemo = {
  name: string;
  title: string;
  email: string;
  company: string;
  lastInteraction: string;
};

type FeatureHighlightDemo = {
  summary: string;
  website: string;
  upcoming: {
    title: string;
    date: string;
    day: string;
    dayLabel: string;
  };
  company: {
    name: string;
    location: string;
  };
  salesOutreach: {
    step: number;
    status: string;
  };
};

type FeatureActivityDemo = {
  id: number;
  icon: ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  user: string;
  action: string;
  link: string;
  time: string;
};

const TAB_ORDER: DemoTab[] = ["sell"];

function getDemoLocale(language: string) {
  return language.startsWith("en") ? "en-US" : "es-CO";
}

function formatCurrency(value: number, language: string) {
  return `$${value.toLocaleString(getDemoLocale(language))}`;
}

function getDemoFlows(
  tDemo: (key: string, options?: Record<string, unknown>) => string | object,
): Record<DemoTab, DemoFlow> {
  return {
    sell: {
      route: "/sell",
      title: tDemo("flows.sell.title") as string,
      status: tDemo("flows.sell.status") as string,
      steps: tDemo("flows.sell.steps", { returnObjects: true }) as string[],
    },
    products: {
      route: "/store/products",
      title: tDemo("flows.products.title") as string,
      status: tDemo("flows.products.status") as string,
      steps: tDemo("flows.products.steps", { returnObjects: true }) as string[],
    },
    employees: {
      route: "/store/employees",
      title: tDemo("flows.employees.title") as string,
      status: tDemo("flows.employees.status") as string,
      steps: tDemo("flows.employees.steps", {
        returnObjects: true,
      }) as string[],
    },
    sales: {
      route: "/store/sales-history",
      title: tDemo("flows.sales.title") as string,
      status: tDemo("flows.sales.status") as string,
      steps: tDemo("flows.sales.steps", { returnObjects: true }) as string[],
    },
  };
}

function getProductsDemo(
  tDemo: (key: string, options?: Record<string, unknown>) => string,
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

  const prices = [
    12900, 28900, 15900, 45900, 38900, 79900, 9900, 21900, 189900, 26900,
    54900, 32900, 129900, 14900, 17900, 24900, 31900, 89900, 63900,
  ];
  const stocks = [21, 12, 34, 7, 11, 9, 28, 19, 6, 15, 10, 17, 5, 24, 31, 22, 13, 8, 16];

  return Array.from({ length: 19 }, (_, index) => ({
    id: `p${index + 7}`,
    name: tDemo(`datasets.products.${index}.name`),
    barcode: `77012300${String(7777 + index * 1111).padStart(4, "0")}`,
    price: prices[index],
    stock: stocks[index],
    category: tDemo(`datasets.products.${index}.category`),
    status: "active",
    image_url: imageMap[index],
  }));
}

function getEmployeesDemo(
  tDemo: (key: string, options?: Record<string, unknown>) => string,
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
    name: tDemo(`datasets.employees.${index}.name`),
    role: roles[index],
    email: tDemo(`datasets.employees.${index}.email`),
    phone: tDemo(`datasets.employees.${index}.phone`),
    status: statuses[index],
  }));
}

function getSalesHistoryDemo(
  tDemo: (key: string, options?: Record<string, unknown>) => string,
): SaleHistoryDemo[] {
  const base = [
    { n: 100231, pm: "card", pay: 58900, recv: null, ch: null, sub: 49500, d: 1500, tax: 10900, total: 58900, status: "completed", inv: true, cufe: "a6f4c1e9-1c53-4d95-9e16-1010231", date: "2026-03-10T15:22:00.000Z" },
    { n: 100232, pm: "cash", pay: 32800, recv: 35000, ch: 2200, sub: 27500, d: 0, tax: 5300, total: 32800, status: "completed", inv: false, cufe: null, date: "2026-03-10T17:41:00.000Z" },
    { n: 100233, pm: "transfer", pay: 129900, recv: null, ch: null, sub: 110000, d: 3000, tax: 22900, total: 129900, status: "returned", inv: true, cufe: "b4d7f92c-6cb6-4a3a-9aac-1010233", date: "2026-03-11T09:08:00.000Z" },
    { n: 100234, pm: "card", pay: 21900, recv: null, ch: null, sub: 18400, d: 0, tax: 3500, total: 21900, status: "canceled", inv: false, cufe: null, date: "2026-03-11T12:14:00.000Z" },
    { n: 100235, pm: "cash", pay: 45800, recv: 50000, ch: 4200, sub: 38500, d: 1200, tax: 8500, total: 45800, status: "completed", inv: false, cufe: null, date: "2026-03-11T18:05:00.000Z" },
    { n: 100236, pm: "card", pay: 74200, recv: null, ch: null, sub: 62300, d: 2100, tax: 14000, total: 74200, status: "completed", inv: true, cufe: "c8b2f1f0-2f19-47da-b3bc-1010236", date: "2026-03-12T09:22:00.000Z" },
    { n: 100237, pm: "cash", pay: 19800, recv: 20000, ch: 200, sub: 16600, d: 0, tax: 3200, total: 19800, status: "completed", inv: false, cufe: null, date: "2026-03-12T11:14:00.000Z" },
    { n: 100238, pm: "transfer", pay: 156300, recv: null, ch: null, sub: 132000, d: 5000, tax: 29300, total: 156300, status: "returned", inv: true, cufe: "f1a7de48-31ec-4f58-99d8-1010238", date: "2026-03-12T13:47:00.000Z" },
    { n: 100239, pm: "card", pay: 26700, recv: null, ch: null, sub: 22400, d: 0, tax: 4300, total: 26700, status: "canceled", inv: false, cufe: null, date: "2026-03-12T16:03:00.000Z" },
    { n: 100240, pm: "cash", pay: 88400, recv: 90000, ch: 1600, sub: 74300, d: 1900, tax: 16000, total: 88400, status: "completed", inv: true, cufe: "d0c6db7b-8fef-470f-9e1e-1010240", date: "2026-03-12T18:28:00.000Z" },
  ] as const;

  return base.map((item, index) => ({
    sale_id: `s${index + 1}`,
    sale_number: item.n,
    customer_name: tDemo(`datasets.sales.${index}.customer`),
    employee_name: tDemo(`datasets.sales.${index}.employee`),
    cash_register_name: tDemo(`datasets.sales.${index}.register`),
    payment_method: item.pm as SaleHistoryDemo["payment_method"],
    payment_amount: item.pay,
    money_received: item.recv,
    change_amount: item.ch,
    subtotal: item.sub,
    discount: item.d,
    tax: item.tax,
    total: item.total,
    status: item.status as SaleHistoryDemo["status"],
    has_electronic_invoice: item.inv,
    electronic_invoice_status: item.inv
      ? tDemo(`datasets.sales.${index}.invoiceStatus`)
      : null,
    cufe: item.cufe ?? null,
    notes: tDemo(`datasets.sales.${index}.note`) || null,
    sale_date: item.date,
    created_at: item.date,
  }));
}

function getFeatureContactDemo(
  tFeatures: (key: string, options?: Record<string, unknown>) => string,
): FeatureContactDemo {
  return {
    name: tFeatures("sellSession.contact.name"),
    title: tFeatures("sellSession.contact.title"),
    email: tFeatures("sellSession.contact.email"),
    company: tFeatures("sellSession.contact.company"),
    lastInteraction: tFeatures("sellSession.contact.lastInteraction"),
  };
}

function getFeatureHighlightsDemo(
  tFeatures: (key: string, options?: Record<string, unknown>) => string,
): FeatureHighlightDemo {
  return {
    summary: tFeatures("sellSession.highlights.summary"),
    website: tFeatures("sellSession.highlights.website"),
    upcoming: {
      title: tFeatures("sellSession.highlights.upcoming.title"),
      date: tFeatures("sellSession.highlights.upcoming.date"),
      day: tFeatures("sellSession.highlights.upcoming.day"),
      dayLabel: tFeatures("sellSession.highlights.upcoming.dayLabel"),
    },
    company: {
      name: tFeatures("sellSession.highlights.company.name"),
      location: tFeatures("sellSession.highlights.company.location"),
    },
    salesOutreach: {
      step: Number(tFeatures("sellSession.highlights.salesOutreach.step")),
      status: tFeatures("sellSession.highlights.salesOutreach.status"),
    },
  };
}

function getFeatureActivitiesDemo(
  tFeatures: (key: string, options?: Record<string, unknown>) => string,
): FeatureActivityDemo[] {
  return [
    {
      id: 1,
      icon: Glasses,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      user: tFeatures("sellSession.activities.0.user"),
      action: tFeatures("sellSession.activities.0.action"),
      link: tFeatures("sellSession.activities.0.link"),
      time: tFeatures("sellSession.activities.0.time"),
    },
    {
      id: 2,
      icon: Calendar,
      iconBg: "bg-slate-100",
      iconColor: "text-slate-600",
      user: tFeatures("sellSession.activities.1.user"),
      action: tFeatures("sellSession.activities.1.action"),
      link: tFeatures("sellSession.activities.1.link"),
      time: tFeatures("sellSession.activities.1.time"),
    },
    {
      id: 3,
      icon: Phone,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      user: tFeatures("sellSession.activities.2.user"),
      action: tFeatures("sellSession.activities.2.action"),
      link: tFeatures("sellSession.activities.2.link"),
      time: tFeatures("sellSession.activities.2.time"),
    },
  ];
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
            <p className="text-sm font-semibold leading-tight">
              {t("sidebar.store.name")}
            </p>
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

function DetailRow({
  icon: Icon,
  label,
  value,
  isLink = false,
  hasCompanyMark = false,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  isLink?: boolean;
  hasCompanyMark?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex min-w-28 items-center gap-2 text-muted-foreground">
        <Icon className="size-4" />
        <span>{label}</span>
      </div>
      {isLink ? (
        <a
          href={`mailto:${value}`}
          className="rounded bg-blue-500/10 px-2 py-0.5 text-blue-500 hover:underline"
        >
          {value}
        </a>
      ) : hasCompanyMark ? (
        <div className="flex items-center gap-2">
          <div className="flex size-5 items-center justify-center rounded bg-emerald-600 text-white">
            <Building2 className="size-3" />
          </div>
          <span className="text-foreground underline decoration-muted-foreground/50 underline-offset-2">
            {value}
          </span>
        </div>
      ) : (
        <span className="text-foreground">{value}</span>
      )}
    </div>
  );
}

function ActivityRow({
  activity,
  isActive,
}: {
  activity: FeatureActivityDemo;
  isActive: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 p-4 transition-colors",
        isActive && "bg-muted/40",
      )}
    >
      <Avatar className="size-7 text-white">
        <AvatarFallback>{activity.user.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 text-sm">
        <span className="font-medium text-foreground">{activity.user}</span>{" "}
        <span className="text-muted-foreground">{activity.action}</span>{" "}
        <a
          href="#"
          className="text-foreground underline hover:text-foreground/80"
        >
          {activity.link}
        </a>
      </div>
      <span className="text-xs text-muted-foreground">{activity.time}</span>
    </div>
  );
}

function SellSession({
  stepIndex,
  userLocation,
}: {
  stepIndex: number;
  userLocation?: string;
}) {
  const { t } = useTranslation("landing", { keyPrefix: "features" });
  const contactDemo = useMemo(() => getFeatureContactDemo(t), [t]);
  const highlightsDemo = useMemo(() => getFeatureHighlightsDemo(t), [t]);
  const activitiesDemo = useMemo(() => getFeatureActivitiesDemo(t), [t]);
  const activeActivityId =
    activitiesDemo[stepIndex % activitiesDemo.length]?.id ?? activitiesDemo[0]?.id;
  const storeLocation = userLocation ?? t("sellSession.contact.locationFallback");

  return (
    <motion.div
      className="grid h-full grid-cols-[340px_1fr] overflow-hidden bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.aside
        className="border-r border-border bg-card p-6"
        initial={{ opacity: 0, x: -14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className="mb-6">
          <Avatar className="mb-4 size-16">
            <AvatarFallback>MP</AvatarFallback>
          </Avatar>
          <h1 className="text-xl font-semibold text-foreground">
            {contactDemo.name}
          </h1>
          <p className="text-sm text-muted-foreground">{contactDemo.title}</p>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <Mail className="size-4" />
            {t("sellSession.actions.sendInvoice")}
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <UserPlusIcon className="size-4" />
            {t("sellSession.actions.quickCustomer")}
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <UsersIcon className="size-4" />
            {t("sellSession.actions.viewCustomers")}
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <CheckSquare className="size-4" />
            {t("sellSession.actions.openRegister")}
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <MoreHorizontal className="size-4" />
            {t("sellSession.actions.salesHistory")}
          </Button>
        </div>

        <Collapsible defaultOpen>
          <CollapsibleTrigger className="mb-4 flex items-center gap-2 text-sm font-medium text-foreground hover:text-foreground/80">
            <ChevronDown className="size-4" />
            {t("sellSession.detailsTitle")}
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4">
            <DetailRow
              icon={User}
              label={t("sellSession.detailLabels.store")}
              value={contactDemo.name}
            />
            <DetailRow
              icon={FileText}
              label={t("sellSession.detailLabels.operation")}
              value={contactDemo.title}
            />
            <DetailRow
              icon={AtSign}
              label={t("sellSession.detailLabels.email")}
              value={contactDemo.email}
              isLink
            />
            <DetailRow
              icon={MapPin}
              label={t("sellSession.detailLabels.location")}
              value={storeLocation}
            />
            <DetailRow
              icon={Building2}
              label={t("sellSession.detailLabels.system")}
              value={contactDemo.company}
              hasCompanyMark
            />
            <DetailRow
              icon={Clock}
              label={t("sellSession.detailLabels.lastActivity")}
              value={contactDemo.lastInteraction}
            />
          </CollapsibleContent>
        </Collapsible>
      </motion.aside>

      <motion.div
        className="flex min-w-0 flex-col  p-6"
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
      >
        <div className="mb-6 flex items-center gap-2">
          <h2 className="text-lg font-semibold text-foreground">
            {t("sellSession.summaryTitle")}
          </h2>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-4">
          <div className="col-span-2 rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {t("sellSession.labels.overview")}
              </span>
              <Sparkles className="size-4 text-muted-foreground" />
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              {highlightsDemo.summary}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {t("sellSession.labels.site")}
              </span>
              <div className="rounded-full bg-blue-500/10 p-2 text-blue-500">
                <UsersIcon className="size-4!" />
              </div>
            </div>
            <a
              href="#"
              className="text-sm font-medium text-blue-500 hover:underline"
            >
              {highlightsDemo.website}
            </a>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {t("sellSession.labels.nextStep")}
              </span>
              <Calendar className="size-4 text-muted-foreground" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {highlightsDemo.upcoming.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {highlightsDemo.upcoming.date}
                </p>
              </div>
              <div className="rounded-lg border border-border px-2 py-1 text-center">
                <span className="block text-[10px] text-muted-foreground">
                  {highlightsDemo.upcoming.dayLabel}
                </span>
                <span className="text-lg font-semibold text-foreground">
                  {highlightsDemo.upcoming.day}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {t("sellSession.labels.product")}
              </span>
              <Building2 className="size-4 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex size-6 shrink-0 items-center justify-center rounded bg-emerald-600 text-white">
                <Building2 className="size-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {highlightsDemo.company.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {highlightsDemo.company.location}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {t("sellSession.labels.activation")}
              </span>
              <Send className="size-4 text-muted-foreground" />
            </div>
            <p className="text-sm text-foreground">
              <span className="font-semibold">
                {t("sellSession.highlights.salesOutreach.stepLabel", {
                  step: highlightsDemo.salesOutreach.step,
                })}
              </span>{" "}
              {highlightsDemo.salesOutreach.status}
            </p>
            <div className="mt-2 flex gap-1">
              {[0, 1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    item < highlightsDemo.salesOutreach.step
                      ? "bg-emerald-500"
                      : "bg-border",
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mb-4">
          <button className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-foreground/80">
            {t("sellSession.activityTitle")}
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {activitiesDemo.map((activity, index) => (
            <div
              key={activity.id}
              className={cn(index > 0 && "border-t border-border")}
            >
              <ActivityRow
                activity={activity}
                isActive={activity.id === activeActivityId}
              />
            </div>
          ))}
        </div>
      </motion.div>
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
      "Corner store and mini market": t("common.categories.cornerStore"),
      "Small supermarket": t("common.categories.smallSupermarket"),
      Stationery: t("common.categories.stationery"),
      "Hardware store": t("common.categories.hardware"),
      Pharmacy: t("common.categories.pharmacy"),
      "Clothing and footwear": t("common.categories.apparel"),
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
    if (
      !customerName ||
      customerName === "Cliente final" ||
      customerName === "Walk-in customer"
    ) {
      return t("sellSession.summary.defaultCustomer");
    }

    return customerName;
  };
  const formatRegisterName = (registerName: string | null) => {
    const registerMap: Record<string, string> = {
      "Caja Principal": t("salesSession.registers.main"),
      "Caja 2": t("salesSession.registers.second"),
      "Caja 3": t("salesSession.registers.third"),
      "Main Register": t("salesSession.registers.main"),
      "Register 2": t("salesSession.registers.second"),
      "Register 3": t("salesSession.registers.third"),
    };

    if (!registerName) return "-";
    return registerMap[registerName] ?? registerName;
  };
  const formatElectronicStatus = (status?: string | null) => {
    const statusMap: Record<string, string> = {
      "Validada DIAN": t("salesSession.invoiceStatus.validated"),
      Aceptada: t("salesSession.invoiceStatus.accepted"),
      "Validated by DIAN": t("salesSession.invoiceStatus.validated"),
      Accepted: t("salesSession.invoiceStatus.accepted"),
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
      "Immediate delivery": t("salesSession.notes.immediateDelivery"),
      "Partial return for defective product": t(
        "salesSession.notes.partialReturn",
      ),
      "Canceled due to duplicate charge": t("salesSession.notes.duplicateCharge"),
      "Cash payment": t("salesSession.notes.cashPayment"),
      "Regular sale": t("salesSession.notes.regularSale"),
      "Return due to order adjustment": t("salesSession.notes.orderAdjustment"),
      "Canceled due to item error": t("salesSession.notes.itemError"),
      "Mixed purchase": t("salesSession.notes.mixedPurchase"),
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
                render: (item) => `-${formatCurrency(item.discount, i18n.language)}`,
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
                  item.has_electronic_invoice ? t("common.yes") : t("common.no"),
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
      `${t("tabs.sales")} ${salesHistoryDemo[0]?.sale_number ?? 100231}`,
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
                    ? t("tabs.products")
                    : activeTab === "employees"
                      ? t("tabs.employees")
                      : t("tabs.sales"),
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

function HeroInteractiveDemo({ userLocation }: { userLocation?: string }) {
  const { t: tFeatures } = useTranslation("landing", { keyPrefix: "features" });
  const { t } = useTranslation("landing", { keyPrefix: "hero.demo" });
  const [activeTab, setActiveTab] = useState<DemoTab>("sell");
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
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.1, duration: 0.8 }}
    >
      <div
        ref={scaleHostRef}
        className="relative p-5! w-full"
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
                        userLocation={userLocation}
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
                  {tFeatures("footer")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-24 bg-linear-to-t from-background via-background/95 to-transparent sm:h-28 md:h-32" />
    </motion.div>
  );
}

export default function Hero2({ userLocation }: { userLocation?: string }) {
  const { t } = useTranslation("landing", { keyPrefix: "features" });

  return (
    <Section
      id="hero"
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
      className="pt-20 sm:pt-24 md:pt-20"
    >
      <div className="relative flex w-full space-y-20 justify-center items-center flex-col">
        <HeroInteractiveDemo userLocation={userLocation} />
      </div>
    </Section>
  );
}
