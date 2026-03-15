"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  IconBolt,
  IconCash,
  IconChartBar,
  IconClipboardList,
  IconCreditCard,
  IconHistory,
  IconPackage,
  IconReceipt,
  IconShieldLock,
  IconShoppingCart,
  IconUsers,
  IconWallet,
} from "@tabler/icons-react";
import React, { useEffect, useRef, useState } from "react";

type CardDataProps = {
  id: number;
  title: string;
  content: string;
  image?: string;
  video?: string;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
};

export type FeaturesProps = {
  collapseDelay?: number;
  ltr?: boolean;
  linePosition?: "left" | "right" | "top" | "bottom";
  data: CardDataProps[];
};

function MockAppCard() {
  const quickModules = [
    { label: "Vender", icon: IconShoppingCart, tone: "text-foreground/70" },
    { label: "Productos", icon: IconPackage, tone: "text-muted-foreground" },
    { label: "Empleados", icon: IconUsers, tone: "text-muted-foreground" },
    { label: "Cajas", icon: IconWallet, tone: "text-muted-foreground" },
    { label: "Ventas", icon: IconChartBar, tone: "text-muted-foreground" },
    { label: "Clientes", icon: IconClipboardList, tone: "text-muted-foreground" },
    { label: "Facturación", icon: IconReceipt, tone: "text-muted-foreground" },
    { label: "Suscripción", icon: IconBolt, tone: "text-muted-foreground" },
  ];

  const kpis = [
    { label: "Ventas hoy", value: "$3.480.000", color: "bg-emerald-500", icon: IconCash },
    { label: "Productos vendidos", value: "214", color: "bg-blue-500", icon: IconPackage },
    { label: "Stock bajo", value: "9", color: "bg-amber-500", icon: IconClipboardList },
    { label: "Facturas DIAN OK", value: "97%", color: "bg-indigo-500", icon: IconReceipt },
  ];

  const activity = [
    { text: "Venta #V-1032 sincronizada", meta: "Hace 2 min", icon: IconShoppingCart, tone: "text-foreground/70 bg-muted" },
    { text: "Stock +24 en Arroz 500g", meta: "Hace 9 min", icon: IconPackage, tone: "text-muted-foreground bg-muted" },
    { text: "Empleado nuevo invitado", meta: "Hace 18 min", icon: IconUsers, tone: "text-muted-foreground bg-muted" },
    { text: "Caja principal abierta", meta: "Hace 31 min", icon: IconWallet, tone: "text-muted-foreground bg-muted" },
    { text: "Factura FE-922 validada", meta: "Hace 44 min", icon: IconReceipt, tone: "text-muted-foreground bg-muted" },
  ];

  const userActions = [
    "Cobrar rápido en caja",
    "Buscar y editar productos",
    "Controlar stock en segundos",
    "Gestionar empleados y PIN",
    "Revisar historial de ventas",
    "Enviar comprobantes al cliente",
    "Controlar cajas abiertas/cerradas",
    "Ver métricas del negocio",
  ];

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-border bg-[#EEEFF1] shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-background/80 to-transparent" />
      <div
        className="relative grid h-full w-full gap-px"
        style={{ gridTemplateColumns: "320px 1fr", gridTemplateRows: "auto 1fr" }}
      >
        <div className="relative flex flex-col bg-background p-4">
          <div className="absolute -right-14 -top-14 size-36 rounded-full bg-primary/8 blur-2xl" />
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-gradient-to-br from-cyan-500/70 via-blue-500/60 to-indigo-500/70" />
            <div>
              <p className="text-sm font-semibold text-foreground">Mi Tienda</p>
              <p className="text-xs text-muted-foreground">Administrador • Caja Principal</p>
            </div>
            <span className="ml-auto size-2 rounded-full bg-emerald-500" />
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Todo el flujo del punto de venta en la nube, sincronizado en tiempo real.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            {kpis.slice(0, 2).map((item) => {
              const KpiIcon = item.icon;
              return (
              <div
                key={item.label}
                className="rounded-lg border border-border bg-muted/35 px-2 py-1.5"
              >
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <span className={cn("size-1.5 rounded-full", item.color)} />
                  <KpiIcon className="size-3.5" />
                  {item.label}
                </p>
                <p className="font-semibold text-foreground">{item.value}</p>
              </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {quickModules.map((item, idx) => (
              <motion.span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/60 px-2 py-1 text-xs text-muted-foreground"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
              >
                <item.icon className={cn("size-3.5", item.tone)} />
                {item.label}
              </motion.span>
            ))}
          </div>
        </div>

        <div className="bg-background px-6 pb-4 pt-6">
          <div className="flex items-center gap-2 pl-1">
            <span className="size-2 rounded-full bg-primary/70" />
            <p className="text-xs font-semibold text-foreground">Funcionalidades activas</p>
          </div>

          <div className="mt-3 grid grid-cols-[1fr_1fr_1.2fr] grid-rows-2 gap-2">
            <div className="col-span-2 rounded-xl border border-border bg-muted/[0.28] p-3">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <IconCreditCard className="size-3.5 text-emerald-600" />
                Vender y checkout
              </p>
              <p className="mt-2 text-xs leading-relaxed text-foreground/90">
                Búsqueda o escaneo, carrito por caja, métodos de pago, cambio y cierre de venta
                con persistencia local + remota.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/[0.28] p-3">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <IconBolt className="size-3.5 text-sky-600" />
                Estado del sistema
              </p>
              <motion.p
                className="mt-2 text-lg font-semibold text-foreground"
                animate={{ opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              >
                En línea
              </motion.p>
            </div>
            <div className="rounded-xl border border-border bg-muted/[0.28] p-3">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <IconPackage className="size-3.5 text-blue-600" />
                Inventario
              </p>
              <p className="mt-2 text-xs leading-relaxed text-foreground/90">
                Crear/editar productos, stock por lotes, ingresos/retiros y movimientos.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/[0.28] p-3">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <IconShieldLock className="size-3.5 text-violet-600" />
                Empleados y permisos
              </p>
              <p className="mt-2 text-xs leading-relaxed text-foreground/90">
                Roles owner/admin/cashier, PIN, bloqueo POS y enmascarado de datos sensibles.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/[0.28] p-3">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <IconReceipt className="size-3.5 text-indigo-600" />
                Facturación electrónica
              </p>
              <div className="mt-2 h-2 rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-primary/80"
                  initial={{ width: "0%" }}
                  animate={{ width: ["66%", "88%", "66%"] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">envío, validación y seguimiento</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-background/95 px-4 pb-4 pt-2.5">
        <div className="flex items-start gap-4">
          <div className="w-[52%]">
            <div className="mb-2 flex items-center gap-2">
              <span className="size-2 rounded-full bg-muted-foreground/70" />
              <span className="text-xs font-medium text-muted-foreground">Actividad reciente</span>
            </div>

            <div className="space-y-2">
              {activity.map((item, index) => (
                <motion.div
                  key={item.text}
                  className="flex items-center justify-between rounded-md border border-border/70 bg-background/95 px-2 py-1.5 text-xs"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08, duration: 0.24 }}
                >
                  <p className="flex items-center gap-1.5 text-foreground/90">
                    <span className={cn("inline-flex size-5 items-center justify-center rounded-full", item.tone)}>
                      <item.icon className="size-3.5" />
                    </span>
                    {item.text}
                  </p>
                  <p className="text-muted-foreground">{item.meta}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="w-[48%] border-l border-border/80 pl-4">
            <div className="grid auto-rows-[30px] grid-cols-[110px_1fr] items-center gap-x-3">
              {userActions.map((action, idx) => (
                <React.Fragment key={action}>
                  <span className="text-xs font-medium text-muted-foreground">
                    Acción {idx + 1}
                  </span>
                  <span className="text-xs text-foreground">{action}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Features(props: FeaturesProps) {
  const DEMO_BASE_WIDTH = 1100;
  const DEMO_BASE_HEIGHT = 980;
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  void props;

  useEffect(() => {
    const host = wrapperRef.current;
    if (!host) return;

    const resize = () => {
      const width = host.clientWidth || window.innerWidth || DEMO_BASE_WIDTH;
      if (width < 120) {
        setScale(1);
        return;
      }
      const nextScale = Math.min(1, width / DEMO_BASE_WIDTH);
      setScale(nextScale);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <div id="features" className="select-none">
      <div
        ref={wrapperRef}
        className="relative p-5! w-full"
        style={{ height: `${DEMO_BASE_HEIGHT * scale}px` }}
      >
        <motion.div
          className="absolute left-1/2 px-10 top-0"
          style={{
            width: `${DEMO_BASE_WIDTH}px`,
            height: `${DEMO_BASE_HEIGHT}px`,
            transform: `translateX(-50%) scale(${scale})`,
            transformOrigin: "top center",
          }}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <div className="h-full rounded-3xl bg-muted/90 p-1.5">
            <div className="h-full overflow-hidden rounded-2xl border-2 border-border bg-background">
              <div className="pointer-events-none h-full select-none">
                <MockAppCard />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
