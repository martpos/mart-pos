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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  IconBarcode,
  IconBuildingWarehouse,
  IconChartLine,
  IconCashRegister,
  IconCreditCard,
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
  LayoutGrid,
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
import Image from "next/image";
import { type ComponentType, useEffect, useMemo, useRef, useState } from "react";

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

const TAB_ORDER: DemoTab[] = ["sell"];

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

const CONTACT_DEMO = {
  name: "Minimercado Aurora",
  title: "Tienda de barrio operando con Mart POS",
  email: "aurora@martpos-demo.com",
  company: "Mart POS",
  lastInteraction: "Caja abierta hace 6 horas",
};

const HIGHLIGHTS_DEMO = {
  summary:
    "Minimercado Aurora vende en caja, controla inventario, registra clientes y genera comprobantes desde una sola interfaz. El equipo puede cobrar rapido, revisar stock por producto y mantener historial local y remoto por sesion.",
  linkedin: "martpos.co",
  upcoming: {
    title: "Cierre de caja",
    date: "28 Nov, 8:00 PM",
    day: "28",
    dayLabel: "JUE",
  },
  company: {
    name: "Minimercado Aurora",
    location: "1 tienda, 2 cajas activas",
  },
  salesOutreach: {
    step: 3,
    status: "Facturacion activa",
  },
};

const ACTIVITIES_DEMO = [
  {
    id: 1,
    icon: Glasses,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    user: "Caja Principal",
    action: "registró una",
    link: "venta con tarjeta",
    time: "Hace 6 horas",
  },
  {
    id: 2,
    icon: Calendar,
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    user: "Inventario",
    action: "programó una",
    link: "reposicion de stock",
    time: "Hace 2 dias",
  },
  {
    id: 3,
    icon: Phone,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    user: "Administrador",
    action: "realizó un",
    link: "cierre de caja",
    time: "Hace 4 dias",
  },
] as const;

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
          className="rounded bg-blue-50 px-2 py-0.5 text-blue-600 hover:underline"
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
  activity: (typeof ACTIVITIES_DEMO)[number];
  isActive: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 p-4 transition-colors",
        isActive && "bg-muted/40",
      )}
    >
      <Avatar className="size-7 bg-linear-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white">
        <AvatarFallback>{activity.user.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 text-sm">
        <span className="font-medium text-foreground">{activity.user}</span>{" "}
        <span className="text-muted-foreground">{activity.action}</span>{" "}
        <a href="#" className="text-foreground underline hover:text-foreground/80">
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
  const activeActivityId =
    ACTIVITIES_DEMO[stepIndex % ACTIVITIES_DEMO.length]?.id ?? ACTIVITIES_DEMO[0].id;
  const storeLocation = userLocation ?? "Medellin, CO";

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
          <Avatar className="mb-4 size-16 bg-linear-to-br from-sky-500 via-indigo-500 to-emerald-500 text-white ring-4 ring-muted/50">
            <AvatarFallback>MP</AvatarFallback>
          </Avatar>
          <h1 className="text-xl font-semibold text-foreground">
            {CONTACT_DEMO.name}
          </h1>
          <p className="text-sm text-muted-foreground">{CONTACT_DEMO.title}</p>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <Mail className="size-4" />
            Enviar factura
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <UserPlusIcon className="size-4" />
            Cliente rapido
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <UsersIcon className="size-4" />
            Ver clientes
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <CheckSquare className="size-4" />
            Abrir caja
          </Button>
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <MoreHorizontal className="size-4" />
            Historial ventas
          </Button>
        </div>

        <Collapsible defaultOpen>
          <CollapsibleTrigger className="mb-4 flex items-center gap-2 text-sm font-medium text-foreground hover:text-foreground/80">
            <ChevronDown className="size-4" />
            Detalles
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4">
            <DetailRow icon={User} label="Tienda" value={CONTACT_DEMO.name} />
            <DetailRow
              icon={FileText}
              label="Operacion"
              value={CONTACT_DEMO.title}
            />
            <DetailRow
              icon={AtSign}
              label="Correo"
              value={CONTACT_DEMO.email}
              isLink
            />
            <DetailRow
              icon={MapPin}
              label="Ubicacion"
              value={storeLocation}
            />
            <DetailRow
              icon={Building2}
              label="Sistema"
              value={CONTACT_DEMO.company}
              hasCompanyMark
            />
            <DetailRow
              icon={Clock}
              label="Última act."
              value={CONTACT_DEMO.lastInteraction}
            />
          </CollapsibleContent>
        </Collapsible>
      </motion.aside>

      <motion.div
        className="flex min-w-0 flex-col bg-[linear-gradient(180deg,rgba(248,250,252,0.95)_0%,rgba(255,255,255,1)_18%)] p-6"
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
      >
        <div className="mb-6 flex items-center gap-2">
          <LayoutGrid className="size-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">Resumen</h2>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-4">
          <div className="col-span-2 rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Vista general</span>
              <Sparkles className="size-4 text-muted-foreground" />
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              {HIGHLIGHTS_DEMO.summary}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Sitio</span>
              <div className="rounded-full bg-blue-50 p-1 text-blue-600">
                <UsersIcon className="size-4" />
              </div>
            </div>
            <a href="#" className="text-sm font-medium text-blue-600 hover:underline">
              {HIGHLIGHTS_DEMO.linkedin}
            </a>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Próximo paso</span>
              <Calendar className="size-4 text-muted-foreground" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {HIGHLIGHTS_DEMO.upcoming.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {HIGHLIGHTS_DEMO.upcoming.date}
                </p>
              </div>
              <div className="rounded-lg border border-border px-2 py-1 text-center">
                <span className="block text-[10px] text-muted-foreground">
                  {HIGHLIGHTS_DEMO.upcoming.dayLabel}
                </span>
                <span className="text-lg font-semibold text-foreground">
                  {HIGHLIGHTS_DEMO.upcoming.day}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Producto</span>
              <Building2 className="size-4 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex size-6 shrink-0 items-center justify-center rounded bg-emerald-600 text-white">
                <Building2 className="size-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {HIGHLIGHTS_DEMO.company.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {HIGHLIGHTS_DEMO.company.location}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Activación
              </span>
              <Send className="size-4 text-muted-foreground" />
            </div>
            <p className="text-sm text-foreground">
              <span className="font-semibold">
                Paso {HIGHLIGHTS_DEMO.salesOutreach.step}
              </span>{" "}
              {HIGHLIGHTS_DEMO.salesOutreach.status}
            </p>
            <div className="mt-2 flex gap-1">
              {[0, 1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    item < HIGHLIGHTS_DEMO.salesOutreach.step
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
            <div className="rounded-full bg-muted p-1">
              <Sparkles className="size-3 text-muted-foreground" />
            </div>
            Actividad
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {ACTIVITIES_DEMO.map((activity, index) => (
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

function HeroInteractiveDemo({ userLocation }: { userLocation?: string }) {
  const [activeTab, setActiveTab] = useState<DemoTab>("sell");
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
                  Simulación visual del flujo real de Mart POS. Datos ficticios.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-24 bg-linear-to-t from-background via-background/95 to-transparent sm:h-28 md:h-32" />
    </motion.div>
  );
}

export default function Hero2({
  userLocation,
}: {
  userLocation?: string;
}) {
  return (
    <Section
      id="hero"
      title="Sistema POS"
      subtitle="Todo lo que necesita tu negocio"
      description="Ventas, inventario y equipo en un solo lugar."
      className="pt-20 sm:pt-24 md:pt-20"
    >
      <div className="relative flex w-full space-y-20 justify-center items-center flex-col">
        <HeroInteractiveDemo userLocation={userLocation} />
      </div>
    </Section>
  );
}
