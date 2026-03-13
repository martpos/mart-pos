"use client";

import GenericExpandableList from "@/components/pos/expandable-list";
import POSHeader from "@/components/pos/pos-header";
import POSNav, { type POSNavItem } from "@/components/pos/pos-nav";
import { BorderBeam } from "@/components/ui/border-beam";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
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
  IconChevronRight,
  IconCashRegister,
  IconCreditCard,
  IconFileInvoice,
  IconHistory,
  IconInvoice,
  IconLayoutDashboard,
  IconPackage,
  IconSearch,
  IconSettings,
  IconSlash,
  IconTruck,
  IconChevronLeft,
  IconUserSquare,
  IconUsers,
  IconUserPlus,
  IconX,
} from "@tabler/icons-react";
import { Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

type DemoTab = "sell" | "products" | "employees";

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

const TAB_ORDER: DemoTab[] = ["sell", "products", "employees"];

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
];

function HeroTitles() {
  return (
    <div className="flex w-full max-w-204.5 justify-center items-center flex-col space-y-2 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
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
            <span>Rápido, simple y confiable</span>
            <IconChevronRight className="size-3!" />
          </span>
        </Button>
      </motion.div>
      <motion.h1
        className="text-4xl text-center font-semibold leading-tight text-foreground  sm:text-5xl md:text-6xl"
        initial={{ filter: "blur(10px)", opacity: 0, y: 50 }}
        animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
        transition={{ duration: 1, staggerChildren: 0.2 }}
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
        transition={{ delay: 0.6, duration: 0.8 }}
      >
        Mart POS: el POS para tu negocio.
      </motion.p>
    </div>
  );
}

function HeroCTA() {
  const toastT = useTranslation("landing", { keyPrefix: "hero" }).t;

  return (
    <div className="flex w-full justify-center items-center flex-col ">
      <motion.div
        className="flex w-full sm:flex-row sm:space-x-4 sm:space-y-0"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.8 }}
      >
        <div className="flex flex-col justify-center items-center w-full sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
          <div className="w-full flex gap-4 justify-center items-center">
            <Button className="rounded-lg" asChild>
              <Link href="/signup?plan=trial">
                {toastT("buttons.startTrial")}
              </Link>
            </Button>
            <Button className="rounded-lg" variant={"outline"}>
              <Link href="/login">{toastT("buttons.login")}</Link>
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
      active: false,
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
      <SidebarHeader className="gap-2 space-y-0 border-b pb-2">
        <div className="flex items-center gap-2 py-1">
          <div className="flex size-12 items-center justify-center overflow-hidden rounded-md bg-sidebar-accent/30">
            <StoreLogoSvg />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">
              Store Demo Centro
            </p>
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
            <span className="text-muted-foreground">Buscar comando...</span>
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
    <svg
      viewBox="0 0 64 64"
      className="size-11"
      aria-label="Store logo"
      role="img"
    >
      <rect x="8" y="8" width="48" height="48" rx="14" fill="#0f172a" />
      <rect x="16" y="18" width="32" height="8" rx="3" fill="#2563eb" />
      <rect x="16" y="26" width="32" height="5" rx="2.5" fill="#60a5fa" />
      <rect x="18" y="31.5" width="28" height="14.5" rx="4" fill="#e2e8f0" />
      <rect x="28.5" y="35" width="7" height="11" rx="2" fill="#1e293b" />
    </svg>
  );
}

function SellSession({ stepIndex }: { stepIndex: number }) {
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
  }, [isDeleting, typedQuery, typingPause, typingTargetIndex, typingTargets]);

  useEffect(() => {
    const cursorTimer = window.setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);
    return () => window.clearInterval(cursorTimer);
  }, []);

  useEffect(() => {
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
  }, [products, scriptActions, scriptStep]);

  return (
    <div className="grid min-h-[560px] grid-cols-[1fr_370px] overflow-hidden">
      <div className="flex min-h-0 flex-col border-r">
        <div className="sticky top-0 z-20 border-b bg-background">
          <div className="flex h-14 items-center justify-between px-4">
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
                <div className="flex size-9 items-center justify-center overflow-hidden rounded-md bg-sidebar-accent/30">
                  <StoreLogoSvg />
                </div>
                <div>
                  <p className="font-medium leading-none">Tienda Centro</p>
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
          </div>
          <div className="flex h-16 items-center gap-3 border-t px-4">
            <div className="relative w-full">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={`${typedQuery}${showCursor ? "|" : ""}`}
                readOnly
                placeholder="Buscar producto por nombre o código"
                className="h-10 pl-9 shadow-none"
              />
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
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
        </div>
      </div>

      <aside className="flex h-full flex-col">
        <div className="flex h-14 flex-col items-start justify-center border-b px-4">
          <p className="text-sm font-medium">Venta</p>
          <p className="text-xs text-muted-foreground">Cliente final</p>
        </div>
        <div className="flex h-16 items-end border-b px-4">
          <Tabs
            value={activeSidebarTab}
            onValueChange={(value) =>
              setActiveSidebarTab(value as "checkout" | "customers")
            }
            className="w-full gap-0"
          >
            <TabsList variant="line" className="w-fit p-0 grid grid-cols-2">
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
        </div>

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
      </aside>
    </div>
  );
}

function ProductsSession() {
  return (
    <div className="p-4">
      <GenericExpandableList<ProductDemo>
        items={PRODUCTS_DEMO}
        identifier={(item) => item.id}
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

function EmployeesSession() {
  return (
    <div className="p-4">
      <GenericExpandableList<EmployeeDemo>
        items={EMPLOYEES_DEMO}
        identifier={(item) => item.id}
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

function AppSessions({ activeTab }: { activeTab: "products" | "employees" }) {
  const navItems: POSNavItem[] = [
    {
      id: "demo-search",
      type: "slot",
      region: "left",
      order: 1,
      component: (
        <div className="w-full flex items-center gap-2 rounded-md border px-3 py-2 text-sm text-muted-foreground">
          <IconSearch className="size-4" />
          {activeTab === "products"
            ? "Buscar en catálogo..."
            : "Buscar empleado..."}
        </div>
      ),
    },
  ];

  const headerButtons =
    activeTab === "products"
      ? [
          {
            title: "Nuevo producto",
            icon: "IconPlus" as const,
            isPrimary: true,
          },
        ]
      : [
          {
            title: "Nuevo empleado",
            icon: "IconUserPlus" as const,
            isPrimary: true,
          },
        ];

  return (
    <div className="grid min-h-[560px] grid-cols-[300px_1fr]">
      <DemoSidebar activeTab={activeTab} />
      <div className="min-w-0 bg-background">
        <div className="sticky top-0 z-10">
          <POSHeader
            links={[
              {
                title: activeTab === "products" ? "Productos" : "Empleados",
                href:
                  activeTab === "products"
                    ? "/store/products"
                    : "/store/employees",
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
          >
            {activeTab === "products" ? (
              <ProductsSession />
            ) : (
              <EmployeesSession />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function HeroInteractiveDemo() {
  const [activeTab, setActiveTab] = useState<DemoTab>("products");
  const [stepIndex, setStepIndex] = useState(0);
  const scaleHostRef = useRef<HTMLDivElement | null>(null);
  const [demoScale, setDemoScale] = useState(1);

  const DEMO_BASE_WIDTH = 1275;
  const DEMO_BASE_HEIGHT = 750;

  const flow = useMemo(() => DEMO_FLOWS[activeTab], [activeTab]);

  useEffect(() => {
    setStepIndex(0);
  }, [activeTab]);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev >= flow.steps.length - 1 ? 0 : prev + 1));
    }, 1500);

    return () => clearInterval(timer);
  }, [flow.steps.length]);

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
      className="select-none relative flex items-center flex-col w-full"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.1, duration: 0.8 }}
    >
      <div className="pointer-events-auto w-full flex justify-center items-center mb-4 border-y sm:px-0">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as DemoTab)}
          className="w-full max-w-[1100px] items-start"
        >
          <div className="relative w-full">
            <TabsList className="grid border-x border-border w-full grid-cols-4 gap-x-px rounded-none bg-border  h-12! p-0 shadow-none">
              <TabsTrigger
                value="sell"
                className="relative shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                Vender
              </TabsTrigger>
              <TabsTrigger
                value="products"
                className="relative shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                Productos
              </TabsTrigger>
              <TabsTrigger
                value="employees"
                className="relative shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                Empleados
              </TabsTrigger>
              <TabsTrigger
                value="employees"
                className="relative shadow-none h-12 overflow-hidden rounded-none border-b px-4 text-[15px] leading-5 font-medium data-[state=active]:bg-muted data-[state=active]:text-foreground data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground after:hidden"
              >
                Sales
              </TabsTrigger>
            </TabsList>
          </div>
        </Tabs>
      </div>
      <div
        ref={scaleHostRef}
        className="relative p-5! w-full"
        style={{ height: `${DEMO_BASE_HEIGHT * demoScale}px` }}
      >
        <div
          className="absolute left-1/2 px-10 top-0"
          style={{
            width: `${DEMO_BASE_WIDTH}px`,
            transform: `translateX(-50%) scale(${demoScale})`,
            transformOrigin: "top center",
          }}
        >
          <div className="rounded-3xl bg-muted/90 p-1.5">
            <div className="overflow-hidden rounded-2xl border-2 border-border bg-background">
              <div className="pointer-events-none select-none">
                {activeTab === "sell" ? (
                  <SellSession stepIndex={stepIndex} />
                ) : (
                  <AppSessions
                    activeTab={activeTab as "products" | "employees"}
                  />
                )}

                <div className="border-t px-6 py-3 text-xs text-muted-foreground">
                  Simulación visual del flujo real de Mart POS. Datos ficticios.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Hero2() {
  return (
    <section id="hero">
      <div className="relative flex w-full justify-center items-center flex-col pt-20 sm:pt-24 md:pt-20">
        <div className="min-h-[45dvh]">
          <HeroTitles />
          <HeroCTA />
        </div>
        <HeroInteractiveDemo />
        <div className="pointer-events-none absolute inset-x-0 -bottom-12 z-50 h-1/5 bg-linear-to-t from-background via-background to-transparent lg:h-1/5"></div>
      </div>
    </section>
  );
}
