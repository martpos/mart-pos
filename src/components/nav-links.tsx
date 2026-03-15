import type { ReactNode } from "react";
import {
  BadgeDollarSign,
  BarChart3,
  Boxes,
  FileSpreadsheet,
  HelpCircle,
  Layers3,
  Receipt,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";

export type NavLinkItem = {
  label: string;
  href: string;
  icon: ReactNode;
  description?: string;
};

export const productLinks: NavLinkItem[] = [
  {
    label: "Vender",
    href: "#hero",
    description: "Checkout rapido con caja, cliente y medios de pago.",
    icon: <Receipt />,
  },
  {
    label: "Inventario",
    href: "#hero",
    description: "Control de stock, movimientos y catalogo por tienda.",
    icon: <Boxes />,
  },
  {
    label: "Facturacion",
    href: "#faq",
    description: "Comprobantes, PDF y facturacion electronica.",
    icon: <FileSpreadsheet />,
  },
  {
    label: "Clientes",
    href: "#problem",
    description: "Busqueda, asociacion y creacion rapida en caja.",
    icon: <Users />,
  },
  {
    label: "Cajas",
    href: "#hero",
    description: "Apertura, cierre y control por sesion activa.",
    icon: <Store />,
  },
  {
    label: "Reportes",
    href: "#pricing",
    description: "Resumenes de ventas y operacion del negocio.",
    icon: <BarChart3 />,
  },
];

export const companyLinks: NavLinkItem[] = [
  {
    label: "Solucion",
    href: "#solution",
    description: "Como Mart POS organiza la operacion diaria.",
    icon: <Layers3 />,
  },
  {
    label: "Precios",
    href: "#pricing",
    description: "Planes para negocios pequenos y en crecimiento.",
    icon: <BadgeDollarSign />,
  },
  {
    label: "Seguridad",
    href: "#faq",
    description: "Respaldo, control y continuidad operativa.",
    icon: <ShieldCheck />,
  },
];

export const companyLinks2: NavLinkItem[] = [
  {
    label: "FAQ",
    href: "#faq",
    icon: <HelpCircle />,
  },
];
