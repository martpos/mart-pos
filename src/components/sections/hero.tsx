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
import { AnimatePresence, motion, useInView } from "framer-motion";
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

const DEMO_FLOWS: Record<DemoTab, DemoFlow> = {
  sell: {
    route: "/sell",
    title: "Cobro rápido en caja",
    status: "Venta generada",
    steps: [
      "Buscar producto: Arroz 500g",
      "Agregar 2 unidades al carrito",
      "Seleccionar pago con tarjeta",
      "Cobrar y generar venta",
    ],
  },
  products: {
    route: "/store/products",
    title: "Gestión de inventario",
    status: "Productos sincronizados",
    steps: [
      "Abrir módulo de productos",
      "Buscar producto: Gaseosa 1.5L",
      "Actualizar precio y stock",
      "Guardar cambios",
    ],
  },
  employees: {
    route: "/store/employees",
    title: "Control de empleados",
    status: "Permisos actualizados",
    steps: [
      "Abrir módulo de empleados",
      "Seleccionar a Laura Sánchez",
      "Cambiar rol y estado",
      "Guardar configuración",
    ],
  },
  sales: {
    route: "/store/sales-history",
    title: "Historial de ventas",
    status: "Resumen actualizado",
    steps: [
      "Buscar venta #100231",
      "Ver método de pago y estado",
      "Revisar detalle de la venta",
      "Descargar resumen",
    ],
  },
};

const PRODUCTS_DEMO: ProductDemo[] = [
  {
    id: "p7",
    name: "Combo Aseo Hogar",
    barcode: "7701230007777",
    price: 12900,
    stock: 21,
    category: "Tienda de barrio y minimercado",
    status: "active",
    image_url: "/demo/niches/barrio-minimercado.svg",
  },
  {
    id: "p8",
    name: "Pack Familiar 24 und",
    barcode: "7701230008888",
    price: 28900,
    stock: 12,
    category: "Supermercado pequeño",
    status: "active",
    image_url: "/demo/niches/supermercado.svg",
  },
  {
    id: "p9",
    name: "Kit Cuaderno + Esferos",
    barcode: "7701230009999",
    price: 15900,
    stock: 34,
    category: "Papelería",
    status: "active",
    image_url: "/demo/niches/papeleria.svg",
  },
  {
    id: "p10",
    name: "Set Herramientas Básicas",
    barcode: "7701230010001",
    price: 45900,
    stock: 7,
    category: "Ferretería",
    status: "active",
    image_url: "/demo/niches/ferreteria.svg",
  },
  {
    id: "p11",
    name: "Botiquín Hogar Completo",
    barcode: "7701230011001",
    price: 38900,
    stock: 11,
    category: "Farmacia",
    status: "active",
    image_url: "/demo/niches/farmacia.svg",
  },
  {
    id: "p12",
    name: "Combo Camiseta + Tenis",
    barcode: "7701230012001",
    price: 79900,
    stock: 9,
    category: "Ropa y calzado",
    status: "active",
    image_url: "/demo/niches/ropa-calzado.svg",
  },
  {
    id: "p13",
    name: "Pack Dulcería Mostrador",
    barcode: "7701230013001",
    price: 9900,
    stock: 28,
    category: "Tienda de barrio y minimercado",
    status: "active",
    image_url: "/demo/niches/barrio-minimercado.svg",
  },
  {
    id: "p14",
    name: "Resma Oficio x500",
    barcode: "7701230014001",
    price: 21900,
    stock: 19,
    category: "Papelería",
    status: "active",
    image_url: "/demo/niches/papeleria.svg",
  },
  {
    id: "p15",
    name: "Taladro Percutor 1/2",
    barcode: "7701230015001",
    price: 189900,
    stock: 6,
    category: "Ferretería",
    status: "active",
    image_url: "/demo/niches/ferreteria.svg",
  },
  {
    id: "p16",
    name: "Set Cuidado Personal",
    barcode: "7701230016001",
    price: 26900,
    stock: 15,
    category: "Farmacia",
    status: "active",
    image_url: "/demo/niches/farmacia.svg",
  },
  {
    id: "p17",
    name: "Canasta Familiar Ahorro",
    barcode: "7701230017001",
    price: 54900,
    stock: 10,
    category: "Supermercado pequeño",
    status: "active",
    image_url: "/demo/niches/supermercado.svg",
  },
  {
    id: "p18",
    name: "Kit Regreso a Clases",
    barcode: "7701230018001",
    price: 32900,
    stock: 17,
    category: "Papelería",
    status: "active",
    image_url: "/demo/niches/papeleria.svg",
  },
  {
    id: "p19",
    name: "Botas Seguridad Pro",
    barcode: "7701230019001",
    price: 129900,
    stock: 5,
    category: "Ropa y calzado",
    status: "active",
    image_url: "/demo/niches/ropa-calzado.svg",
  },
  {
    id: "p20",
    name: "Combo Limpieza Express",
    barcode: "7701230020001",
    price: 14900,
    stock: 24,
    category: "Tienda de barrio y minimercado",
    status: "active",
    image_url: "/demo/niches/barrio-minimercado.svg",
  },
  {
    id: "p21",
    name: "Pack Tornillería Mixta",
    barcode: "7701230021001",
    price: 17900,
    stock: 31,
    category: "Ferretería",
    status: "active",
    image_url: "/demo/niches/ferreteria.svg",
  },
  {
    id: "p22",
    name: "Kit Escolar Primaria",
    barcode: "7701230022001",
    price: 24900,
    stock: 22,
    category: "Papelería",
    status: "active",
    image_url: "/demo/niches/papeleria.svg",
  },
  {
    id: "p23",
    name: "Set Vitaminas Diario",
    barcode: "7701230023001",
    price: 31900,
    stock: 13,
    category: "Farmacia",
    status: "active",
    image_url: "/demo/niches/farmacia.svg",
  },
  {
    id: "p24",
    name: "Combo Deportivo Urbano",
    barcode: "7701230024001",
    price: 89900,
    stock: 8,
    category: "Ropa y calzado",
    status: "active",
    image_url: "/demo/niches/ropa-calzado.svg",
  },
  {
    id: "p25",
    name: "Mercado Básico Semanal",
    barcode: "7701230025001",
    price: 63900,
    stock: 16,
    category: "Supermercado pequeño",
    status: "active",
    image_url: "/demo/niches/supermercado.svg",
  },
];

const EMPLOYEES_DEMO: EmployeeDemo[] = [
  {
    id: "e1",
    name: "Laura Sánchez",
    role: "admin",
    email: "l***a@tienda-demo.com",
    phone: "+57 *** *** 4567",
    status: "active",
  },
  {
    id: "e2",
    name: "Carlos Mena",
    role: "cashier",
    email: "c****s@tienda-demo.com",
    phone: "+57 *** *** 6543",
    status: "active",
  },
  {
    id: "e3",
    name: "Ana Molina",
    role: "cashier",
    email: "a**@tienda-demo.com",
    phone: "+57 *** *** 7788",
    status: "inactive",
  },
  {
    id: "e4",
    name: "Julián Rojas",
    role: "cashier",
    email: "j****n@tienda-demo.com",
    phone: "+57 *** *** 1144",
    status: "active",
  },
  {
    id: "e5",
    name: "María Pardo",
    role: "admin",
    email: "m***a@tienda-demo.com",
    phone: "+57 *** *** 7733",
    status: "active",
  },
  {
    id: "e6",
    name: "Sergio León",
    role: "cashier",
    email: "s****o@tienda-demo.com",
    phone: "+57 *** *** 6611",
    status: "inactive",
  },
  {
    id: "e7",
    name: "Paula Castillo",
    role: "cashier",
    email: "p***a@tienda-demo.com",
    phone: "+57 *** *** 9922",
    status: "active",
  },
  {
    id: "e8",
    name: "Andrés Mejía",
    role: "cashier",
    email: "a****s@tienda-demo.com",
    phone: "+57 *** *** 4477",
    status: "active",
  },
  {
    id: "e9",
    name: "Diana Cárdenas",
    role: "admin",
    email: "d***a@tienda-demo.com",
    phone: "+57 *** *** 5512",
    status: "active",
  },
  {
    id: "e10",
    name: "Felipe Torres",
    role: "cashier",
    email: "f****e@tienda-demo.com",
    phone: "+57 *** *** 2276",
    status: "inactive",
  },
  {
    id: "e11",
    name: "Natalia Cruz",
    role: "cashier",
    email: "n****a@tienda-demo.com",
    phone: "+57 *** *** 8804",
    status: "active",
  },
];

const SALES_HISTORY_DEMO: SaleHistoryDemo[] = [
  {
    sale_id: "s1",
    sale_number: 100231,
    customer_name: "María Gómez",
    employee_name: "Laura Sánchez",
    cash_register_name: "Caja Principal",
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
    electronic_invoice_status: "Validada DIAN",
    cufe: "a6f4c1e9-1c53-4d95-9e16-1010231",
    notes: "Entrega inmediata",
    sale_date: "2026-03-10T15:22:00.000Z",
    created_at: "2026-03-10T15:22:00.000Z",
  },
  {
    sale_id: "s2",
    sale_number: 100232,
    customer_name: "Cliente final",
    employee_name: "Carlos Mena",
    cash_register_name: "Caja Principal",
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
    customer_name: "Distribuciones Norte SAS",
    employee_name: "María Pardo",
    cash_register_name: "Caja 2",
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
    electronic_invoice_status: "Aceptada",
    cufe: "b4d7f92c-6cb6-4a3a-9aac-1010233",
    notes: "Devolución parcial por producto defectuoso",
    sale_date: "2026-03-11T09:08:00.000Z",
    created_at: "2026-03-11T09:08:00.000Z",
  },
  {
    sale_id: "s4",
    sale_number: 100234,
    customer_name: "Ana Molina",
    employee_name: "Julián Rojas",
    cash_register_name: "Caja Principal",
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
    notes: "Cobro duplicado anulado",
    sale_date: "2026-03-11T12:14:00.000Z",
    created_at: "2026-03-11T12:14:00.000Z",
  },
  {
    sale_id: "s5",
    sale_number: 100235,
    customer_name: "Cliente final",
    employee_name: "Sergio León",
    cash_register_name: "Caja 2",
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
    notes: "Pago en efectivo",
    sale_date: "2026-03-11T18:05:00.000Z",
    created_at: "2026-03-11T18:05:00.000Z",
  },
  {
    sale_id: "s6",
    sale_number: 100236,
    customer_name: "Luis Herrera",
    employee_name: "Paula Castillo",
    cash_register_name: "Caja 2",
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
    electronic_invoice_status: "Validada DIAN",
    cufe: "c8b2f1f0-2f19-47da-b3bc-1010236",
    notes: "Venta normal",
    sale_date: "2026-03-12T09:22:00.000Z",
    created_at: "2026-03-12T09:22:00.000Z",
  },
  {
    sale_id: "s7",
    sale_number: 100237,
    customer_name: "Cliente final",
    employee_name: "Andrés Mejía",
    cash_register_name: "Caja Principal",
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
    customer_name: "Colegio San José",
    employee_name: "Diana Cárdenas",
    cash_register_name: "Caja 3",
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
    electronic_invoice_status: "Aceptada",
    cufe: "f1a7de48-31ec-4f58-99d8-1010238",
    notes: "Devolución por ajuste de pedido",
    sale_date: "2026-03-12T13:47:00.000Z",
    created_at: "2026-03-12T13:47:00.000Z",
  },
  {
    sale_id: "s9",
    sale_number: 100239,
    customer_name: "Cliente final",
    employee_name: "Felipe Torres",
    cash_register_name: "Caja Principal",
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
    notes: "Anulada por error en ítem",
    sale_date: "2026-03-12T16:03:00.000Z",
    created_at: "2026-03-12T16:03:00.000Z",
  },
  {
    sale_id: "s10",
    sale_number: 100240,
    customer_name: "Martha Quintana",
    employee_name: "Natalia Cruz",
    cash_register_name: "Caja 2",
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
    electronic_invoice_status: "Validada DIAN",
    cufe: "d0c6db7b-8fef-470f-9e1e-1010240",
    notes: "Compra mixta",
    sale_date: "2026-03-12T18:28:00.000Z",
    created_at: "2026-03-12T18:28:00.000Z",
  },
];

function HeroTitles() {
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
            <span>Ágil, claro y confiable</span>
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
        <span className="block text-balance max-w-3xl">Sistema POS</span>
        <span className="block text-balance max-w-3xl">
          Hecho para tu negocio
        </span>
      </motion.h1>
      <motion.p
        className="max-w-2xl text-center text-lg leading-7 text-muted-foreground sm:text-xl sm:leading-9 text-balance"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.24 }}
      >
        Ventas, inventario y equipo en un solo lugar.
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
  const isProducts = activeTab === "products";
  const isEmployees = activeTab === "employees";
  const isSales = activeTab === "sales";

  const storeItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: IconLayoutDashboard,
      active: false,
    },
    {
      id: "products",
      label: "Productos",
      icon: IconPackage,
      active: isProducts,
    },
    {
      id: "stock-movements",
      label: "Mov. de Stock",
      icon: IconBuildingWarehouse,
      active: false,
    },
    {
      id: "sales-history",
      label: "Historial de Ventas",
      icon: IconHistory,
      active: isSales,
    },
    {
      id: "cash-registers",
      label: "Cajas",
      icon: IconCashRegister,
      active: false,
    },
    {
      id: "electronic-invoicing",
      label: "Facturación Electrónica",
      icon: IconFileInvoice,
      active: false,
    },
    {
      id: "employees",
      label: "Empleados",
      icon: IconUserSquare,
      active: isEmployees,
    },
    { id: "customers", label: "Clientes", icon: IconUsers, active: false },
    { id: "suppliers", label: "Proveedores", icon: IconTruck, active: false },
    {
      id: "store-settings",
      label: "Configuración",
      icon: IconSettings,
      active: false,
    },
    { id: "usage", label: "Uso", icon: IconChartLine, active: false },
    { id: "invoices", label: "Facturas", icon: IconInvoice, active: false },
    { id: "plans", label: "Planes", icon: IconPackage, active: false },
  ];

  return (
    <aside className="z-20 flex h-full flex-col gap-0 border-r bg-sidebar text-sidebar-foreground">
      <SidebarHeader className="h-[120px] justify-center gap-2 space-y-0 border-b py-2">
        <div className="flex items-center gap-2 py-1">
          <div className="flex size-8 items-center justify-center overflow-hidden rounded-md bg-sidebar-accent/30">
            <StoreLogoSvg />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Mi Tienda</p>
            <p className="text-[11px] text-sidebar-foreground/70 leading-tight">
              Laura Sánchez · Admin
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
            <span className="text-muted-foreground">Buscar</span>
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
                <div className="w-full">Tienda</div>
              </Button>
            </SidebarGroupContent>

            <SidebarMenu>
              <SidebarMenuItem className="py-0">
                <SidebarGroupLabel className="px-2 pt-2 h-fit text-[10px] uppercase text-muted-foreground">
                  Inventario y Ventas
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
                  Personas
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
                  Configuración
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
                  Suscripción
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
        name: "Combo Aseo Hogar",
        code: "7701230007777",
        price: 12900,
        image_url: "/demo/niches/barrio-minimercado.svg",
      },
      {
        id: "sp2",
        name: "Pack Familiar 24 und",
        code: "7701230008888",
        price: 28900,
        image_url: "/demo/niches/supermercado.svg",
      },
      {
        id: "sp3",
        name: "Kit Cuaderno + Esferos",
        code: "7701230009999",
        price: 15900,
        image_url: "/demo/niches/papeleria.svg",
      },
      {
        id: "sp4",
        name: "Set Herramientas Básicas",
        code: "7701230010001",
        price: 45900,
        image_url: "/demo/niches/ferreteria.svg",
      },
      {
        id: "sp5",
        name: "Botiquín Hogar Completo",
        code: "7701230011001",
        price: 38900,
        image_url: "/demo/niches/farmacia.svg",
      },
      {
        id: "sp6",
        name: "Combo Camiseta + Tenis",
        code: "7701230012001",
        price: 79900,
        image_url: "/demo/niches/ropa-calzado.svg",
      },
      {
        id: "sp7",
        name: "Canasta Familiar Ahorro",
        code: "7701230017001",
        price: 54900,
        image_url: "/demo/niches/supermercado.svg",
      },
      {
        id: "sp8",
        name: "Combo Limpieza Express",
        code: "7701230020001",
        price: 14900,
        image_url: "/demo/niches/barrio-minimercado.svg",
      },
    ],
    [],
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
  };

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
  };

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
                  <p className="font-medium leading-none">Mi Tienda</p>
                  <p className="text-xs text-muted-foreground">
                    Caja Principal
                  </p>
                </div>
              </div>
            </div>
            <Button size="sm" variant="ghost" className="h-10 gap-2 px-2">
              <div className="text-right max-md:hidden">
                <p className="text-sm font-medium leading-none">Fechar caixa</p>
                <p className="text-xs text-muted-foreground">
                  Jefferson Lopez • owner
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
                placeholder="Buscar producto por nombre o código"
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
                    ${product.price.toLocaleString()}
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
            <p className="text-sm font-medium">Venta</p>
            <p className="text-xs text-muted-foreground">Cliente final</p>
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
                className="relative bottom-[2px] w-fit p-0 grid grid-cols-2"
              >
                <TabsTrigger
                  className="cursor-pointer pb-0 after:bottom-[-1px]"
                  value="checkout"
                >
                  Checkout
                </TabsTrigger>
                <TabsTrigger
                  className="cursor-pointer pb-0 after:bottom-[-1px]"
                  value="customers"
                >
                  Clientes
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
                  Agrega productos para iniciar la venta.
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
                      ${(item.qty * item.price).toLocaleString()}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="space-y-2 border-t px-4 py-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>${subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Impuestos</span>
                <span>${tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>${total.toLocaleString()}</span>
              </div>
              <Button
                className={cn(
                  "h-10 w-full justify-center",
                  paid > 0 &&
                    "bg-emerald-600 text-white hover:bg-emerald-600/90",
                )}
                disabled={lineItems.length === 0}
              >
                {paid > 0 ? "Venta completada" : "Cobrar"}
              </Button>
              <Button className="w-full" variant="ghost" size="sm">
                Limpiar carrito
              </Button>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              {[
                "Cliente final",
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
  return (
    <div className="p-4">
      <GenericExpandableList<ProductDemo>
        items={PRODUCTS_DEMO.slice(0, 6)}
        identifier={(item) => item.id}
        initialExpandedId={PRODUCTS_DEMO[0]?.id ?? null}
        expandedId={expandedId}
        isStatic
        actionsLabel="Acciones"
        actions={[
          {
            label: () => "Editar",
            onClick: () => undefined,
          },
          {
            label: () => "Actualizar stock",
            onClick: () => undefined,
          },
        ]}
        mainInfo={{
          title: (item) => item.name,
          subtitle: (item) => item.barcode,
          mobileSubtitle: (item) => `$${item.price.toLocaleString()}`,
          image: (item) => item.image_url,
          imageContainerClassName: "bg-transparent border-transparent",
          fallbackIcon: (
            <IconPackage className="size-4 text-muted-foreground/60" />
          ),
        }}
        columns={[
          {
            label: "Precio",
            render: (item) => `$${item.price.toLocaleString()}`,
          },
          {
            label: "Stock",
            render: (item) => String(item.stock),
          },
          {
            label: "Categoría",
            render: (item) => item.category,
          },
        ]}
        detailGroups={[
          {
            items: [
              { label: "Producto", render: (item) => item.name },
              { label: "Código", render: (item) => item.barcode },
              { label: "Estado", render: (item) => item.status },
            ],
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.status === "active" ? "default" : "outline"}>
            {item.status === "active" ? "Activo" : "Inactivo"}
          </Badge>
        )}
      />
    </div>
  );
}

function EmployeesSession({ expandedId }: { expandedId: string | null }) {
  return (
    <div className="p-4">
      <GenericExpandableList<EmployeeDemo>
        items={EMPLOYEES_DEMO.slice(0, 6)}
        identifier={(item) => item.id}
        initialExpandedId={EMPLOYEES_DEMO[0]?.id ?? null}
        expandedId={expandedId}
        isStatic
        actionsLabel="Acciones"
        actions={[
          {
            label: () => "Editar empleado",
            onClick: () => undefined,
          },
          {
            label: () => "Cambiar rol",
            onClick: () => undefined,
          },
        ]}
        mainInfo={{
          title: (item) => item.name,
          subtitle: (item) => item.email,
          mobileSubtitle: (item) => item.role,
          fallbackIcon: (
            <IconUserSquare className="size-4 text-muted-foreground/70" />
          ),
        }}
        columns={[
          {
            label: "Rol",
            render: (item) => item.role,
          },
          {
            label: "Teléfono",
            render: (item) => item.phone,
          },
          {
            label: "Estado",
            render: (item) => item.status,
          },
        ]}
        detailGroups={[
          {
            items: [
              { label: "Nombre", render: (item) => item.name },
              { label: "Email", render: (item) => item.email },
              { label: "Teléfono", render: (item) => item.phone },
            ],
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.status === "active" ? "default" : "outline"}>
            {item.status === "active" ? "Activo" : "Inactivo"}
          </Badge>
        )}
      />
    </div>
  );
}

function SalesSession({ expandedId }: { expandedId: string | null }) {
  const formatPaymentMethodLabel = (
    method: SaleHistoryDemo["payment_method"],
  ) => {
    if (method === "cash") return "Efectivo";
    if (method === "card") return "Tarjeta";
    return "Transferencia";
  };

  return (
    <div className="p-4">
      <GenericExpandableList<SaleHistoryDemo>
        items={SALES_HISTORY_DEMO.slice(0, 6)}
        identifier={(item) => item.sale_id}
        initialExpandedId={SALES_HISTORY_DEMO[0]?.sale_id ?? null}
        expandedId={expandedId}
        isStatic
        actionsLabel="Acciones"
        actions={[
          {
            label: () => "Ver detalle",
            onClick: () => undefined,
          },
          {
            label: () => "Descargar resumen",
            onClick: () => undefined,
          },
        ]}
        mainInfo={{
          title: (item) => `${item.sale_number}`,
          subtitle: (item) => `$${item.total.toLocaleString("es-CO")}`,
          mobileSubtitle: (item) =>
            `Total: $${item.total.toLocaleString("es-CO")}`,
          showImageContainer: false,
          fallbackIcon: (
            <IconReceipt className="size-5 text-muted-foreground" />
          ),
        }}
        columns={[
          {
            label: "Cliente",
            render: (item) => item.customer_name || "Ninguno",
          },
          {
            label: "Método",
            render: (item) => formatPaymentMethodLabel(item.payment_method),
          },
        ]}
        detailGroups={[
          {
            items: [
              {
                label: "Subtotal",
                render: (item) => `$${item.subtotal.toLocaleString("es-CO")}`,
              },
              {
                label: "Impuestos",
                render: (item) => `$${item.tax.toLocaleString("es-CO")}`,
              },
              {
                label: "Descuento",
                render: (item) => `-$${item.discount.toLocaleString("es-CO")}`,
              },
              {
                label: "Pago",
                render: (item) =>
                  `$${item.payment_amount.toLocaleString("es-CO")}`,
              },
            ],
          },
          {
            items: [
              {
                label: "Caja",
                render: (item) => item.cash_register_name || "-",
              },
              {
                label: "Cajero",
                render: (item) => item.employee_name || "-",
              },
              {
                label: "Cambio",
                render: (item) =>
                  item.change_amount !== null
                    ? `$${item.change_amount.toLocaleString("es-CO")}`
                    : "-",
              },
              {
                label: "Fecha",
                render: (item) =>
                  new Date(item.sale_date || item.created_at).toLocaleString(
                    "es-CO",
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
                label: "Factura electrónica",
                render: (item) => (item.has_electronic_invoice ? "Sí" : "No"),
              },
              {
                label: "CUFE",
                render: (item) => item.cufe || "-",
                hidden: (item) => !item.has_electronic_invoice || !item.cufe,
              },
              {
                label: "Estado DIAN",
                render: (item) => item.electronic_invoice_status || "-",
                hidden: (item) =>
                  !item.has_electronic_invoice ||
                  !item.electronic_invoice_status,
              },
              {
                label: "Notas",
                render: (item) => item.notes || "-",
              },
            ],
          },
        ]}
        statusBadge={(item) => {
          const statusMap: Record<
            SaleHistoryDemo["status"],
            { label: string; variant: "default" | "secondary" | "destructive" }
          > = {
            completed: { label: "Completada", variant: "default" },
            returned: { label: "Devuelta", variant: "secondary" },
            canceled: { label: "Cancelada", variant: "destructive" },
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
  const [typedQuery, setTypedQuery] = useState("");
  const [typingTargetIndex, setTypingTargetIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingPause, setTypingPause] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  const typingTargets = useMemo(() => {
    if (activeTab === "products") {
      return [
        "Combo Aseo Hogar",
        "Kit Cuaderno + Esferos",
        "Set Herramientas Básicas",
        "Botiquín Hogar Completo",
      ];
    }

    if (activeTab === "employees") {
      return ["Laura Sánchez", "Carlos Mena", "María Pardo", "Sergio León"];
    }

    return ["Venta 100231", "Cliente final", "Tarjeta", "Caja Principal"];
  }, [activeTab]);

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
        ? PRODUCTS_DEMO.slice(0, 3).map((item) => item.id)
        : activeTab === "employees"
          ? EMPLOYEES_DEMO.slice(0, 3).map((item) => item.id)
          : SALES_HISTORY_DEMO.slice(0, 3).map((item) => item.sale_id);

    if (ids.length < 3) return [ids[0] ?? null];
    return [null, ids[2], null, ids[1], null, ids[2], null, ids[0]];
  }, [activeTab]);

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
                ? "Buscar en catálogo..."
                : activeTab === "employees"
                  ? "Buscar empleado..."
                  : "Buscar venta..."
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
          title: "Ir a vender",
          icon: "IconShoppingCart" as const,
          href: "/sell",
        },
        {
          title: "Nuevo producto",
          icon: "IconPlus" as const,
          isPrimary: true,
        },
      ];
    }

    if (activeTab === "employees") {
      return [
        {
          title: "Ir a vender",
          icon: "IconShoppingCart" as const,
          href: "/sell",
        },
        {
          title: "Nuevo empleado",
          icon: "IconUserPlus" as const,
          isPrimary: true,
        },
      ];
    }

    return [
      {
        title: "Ir a vender",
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
                    ? "Productos"
                    : activeTab === "employees"
                      ? "Empleados"
                      : "Sales",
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
  const [activeTab, setActiveTab] = useState<DemoTab>("products");
  const [stepIndex, setStepIndex] = useState(0);
  const demoInViewRef = useRef<HTMLDivElement | null>(null);
  const isDemoInView = useInView(demoInViewRef, { amount: 0.25 });
  const scaleHostRef = useRef<HTMLDivElement | null>(null);
  const [demoScale, setDemoScale] = useState(1);

  const DEMO_BASE_WIDTH = 1275;
  const DEMO_BASE_HEIGHT = 750;

  const flow = useMemo(() => DEMO_FLOWS[activeTab], [activeTab]);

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
          className="w-full max-w-[1100px] items-start"
        >
          <div className="relative w-full">
            <TabsList className="grid border-x border-border w-full grid-cols-4 gap-x-px rounded-none bg-border  h-12! p-0 shadow-none">
              <TabsTrigger
                value="sell"
                className="relative cursor-pointer shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                Vender
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-[2px]",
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
                Productos
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-[2px]",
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
                Empleados
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-[2px]",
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
                Sales
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-[2px]",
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
                  Simulación visual del flujo real de Mart POS. Datos ficticios.
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[40] h-24 bg-linear-to-t from-background via-background/95 to-transparent sm:h-28 md:h-32" />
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
