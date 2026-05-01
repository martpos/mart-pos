import Link from "next/link";

import FeaturesHero from "@/components/marketing/features-hero";
import DemoPlayer from "@/components/demo/demo-player";
import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowUpRight,
  Boxes,
  Building2,
  CreditCard,
  Receipt,
  Settings2,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import {
  IconBarcode,
  IconBuildingStore,
  IconCashRegister,
  IconChartBar,
  IconClock,
  IconFileInvoice,
  IconPackage,
  IconReceipt2,
  IconSearch,
  IconSettings,
  IconShoppingCart,
  IconUserCircle,
  IconUsersGroup,
  IconWorld,
} from "@tabler/icons-react";
import type { ComponentType, ReactNode } from "react";

type Props = {
  params: Promise<{ lang: string }>;
};

type FeatureId =
  | "products"
  | "sales"
  | "registers"
  | "closures"
  | "history"
  | "employees"
  | "customers"
  | "settings"
  | "public-page";

type FeatureItem = {
  id: FeatureId;
  label: string;
  title: string;
  description: string;
  bullets: string[];
};

const previewTimeline = [{ type: "wait", delay: 2400 }] as const;

function getCopy(lang: string) {
  const es = !lang.startsWith("en");

  const sections: FeatureItem[] = es
    ? [
        {
          id: "products",
          label: "Productos",
          title: "Productos e inventario",
          description:
            "Mart POS permite operar productos reales de tienda: simples, por presentación, a granel y con variantes, con stock y visibilidad pública.",
          bullets: [
            "Productos simples, empaquetados, a granel y variantes",
            "Stock y movimientos de inventario",
            "SKU, código de barras, categorías e imágenes",
            "Estado activo e integración con catálogo público",
          ],
        },
        {
          id: "sales",
          label: "Ventas",
          title: "Ventas rápidas en POS",
          description:
            "La experiencia de venta está pensada para caja: buscar, escanear, agregar al carrito y cobrar sin fricción.",
          bullets: [
            "Búsqueda manual y escaneo por código de barras",
            "Carrito conectado a la caja seleccionada",
            "Soporte para presentaciones, variantes y productos a granel",
            "Flujo optimizado para uso diario en tienda",
          ],
        },
        {
          id: "registers",
          label: "Cajas",
          title: "Cajas registradoras",
          description:
            "Cada caja registradora puede configurarse, protegerse con PIN y administrarse de forma independiente dentro de la tienda.",
          bullets: [
            "Creación de cajas registradoras con PIN",
            "Activar, desactivar y renombrar cajas",
            "Cambio de PIN y selección de caja activa",
            "Control operativo por register",
          ],
        },
        {
          id: "closures",
          label: "Cierres",
          title: "Aperturas y cierres de caja",
          description:
            "Mart POS registra la sesión de caja completa para saber cuánto debía haber, cuánto hubo y qué ocurrió durante el turno.",
          bullets: [
            "Apertura con monto inicial",
            "Cierre con monto final y validación por PIN",
            "Cálculo de efectivo esperado y diferencia",
            "Ventas, reembolsos e impuestos por sesión",
          ],
        },
        {
          id: "history",
          label: "Historial",
          title: "Historial de ventas",
          description:
            "El historial de ventas centraliza búsquedas, filtros, detalle de la venta y acciones posteriores como devolución o cancelación.",
          bullets: [
            "Búsqueda por texto, número o cliente",
            "Filtros por estado de la venta",
            "Detalle completo de productos y pagos",
            "Documentos fiscales, PDF y envío por email",
          ],
        },
        {
          id: "employees",
          label: "Empleados",
          title: "Empleados y permisos",
          description:
            "El equipo puede organizarse por roles con invitaciones, PIN y restricciones de acceso según el nivel del usuario.",
          bullets: [
            "Invitaciones por email para admins y cajeros",
            "Roles, activación y desactivación",
            "PIN del empleado y control de acceso",
            "Permisos por rol dentro del sistema",
          ],
        },
        {
          id: "customers",
          label: "Clientes",
          title: "Clientes",
          description:
            "Los clientes pueden gestionarse para agilizar ventas, mejorar seguimiento y preparar facturación electrónica cuando aplique.",
          bullets: [
            "Listado y búsqueda por tienda",
            "Creación y edición de contacto",
            "Activación y desactivación",
            "Datos fiscales y protección de información sensible",
          ],
        },
        {
          id: "settings",
          label: "Configuración",
          title: "Configuración de la tienda",
          description:
            "La tienda puede configurarse en identidad, ubicación, horarios operativos y fiscalidad desde una sola área de trabajo.",
          bullets: [
            "Nombre, logo, dirección y teléfono",
            "Ciudad, timezone, locale y datos operativos",
            "Perfil fiscal por ambiente",
            "Credenciales y setup del proveedor fiscal",
          ],
        },
        {
          id: "public-page",
          label: "Página pública",
          title: "Página pública y catálogo",
          description:
            "Mart POS también incluye una tienda pública con catálogo, QR y botones de contacto para compartir con clientes.",
          bullets: [
            "Slug público configurable",
            "Catálogo con búsqueda de productos",
            "Horarios, sitio web, email y WhatsApp",
            "QR y vista pública lista para compartir",
          ],
        },
      ]
    : [];

  return {
    hero: {
      title: es
        ? "Funciones reales para operar tu tienda"
        : "Real features to run your store",
      description: es
        ? "Conoce cómo Mart POS organiza ventas, inventario, cajas, clientes y más dentro de un solo sistema."
        : "See how Mart POS organizes sales, inventory, registers, customers, and more in one system.",
      ctaPrimary: es ? "Empieza gratis" : "Start free",
    },
    sections,
    cta: {
      title: es
        ? "¿Quieres probar Mart POS en tu tienda?"
        : "Want to try Mart POS in your store?",
      description: es
        ? "Crea tu cuenta y empieza a configurar tu operación, tu catálogo y tu flujo de ventas."
        : "Create your account and start configuring your operations, catalog, and sales flow.",
      primary: es ? "Crear cuenta" : "Create account",
      secondary: es ? "Ver pricing" : "See pricing",
    },
  };
}

function Hero({
  lang,
  copy,
}: {
  lang: string;
  copy: ReturnType<typeof getCopy>;
}) {
  return (
    <FeaturesHero
      lang={lang}
      title={copy.hero.title}
      description={copy.hero.description}
      buttonLabel={copy.hero.ctaPrimary}
    />
  );
}

function SidebarPill({
  icon,
  label,
  active = false,
}: {
  icon: ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border px-3 py-2 text-sm",
        active
          ? "border-border bg-background text-foreground"
          : "border-transparent text-muted-foreground",
      )}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}

function FeaturesContent({ sections }: { sections: FeatureItem[] }) {
  return (
    <div>
      {sections.map((section, index) => (
        <FeatureSection
          key={section.id}
          section={section}
          reverse={index % 2 === 1}
        />
      ))}
    </div>
  );
}

function FeatureSection({
  section,
  reverse,
}: {
  section: FeatureItem;
  reverse?: boolean;
}) {
  return (
    <section className="bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-16 md:py-20">
        <div
          className={cn(
            "grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12",
            reverse && "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]",
          )}
        >
          <div className={cn(reverse && "lg:order-2")}>
            <h2 className="mt-4 text-balance text-lg font-semibold">
              {section.title}
            </h2>
            <p className="mt-2 max-w-xl text-lg leading-8 text-muted-foreground">
              {section.description}
            </p>

            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {section.bullets.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-1.5 size-2 rounded-full bg-foreground" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={cn(reverse && "lg:order-1")}>
            <FeaturePlayer id={section.id} />
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturePlayer({ id }: { id: FeatureId }) {
  return (
    <Card className="overflow-hidden pt-0">
      <DemoPlayer
        timeline={[...previewTimeline]}
        isActive
        activationDelayMs={0}
        introAnimationMs={0}
        baseWidth={860}
        baseHeight={420}
        defaultScale={1}
        padded={false}
        showFrame={false}
        showControls={false}
        showCenterOverlayButton={false}
        cursor={false}
      >
        {id === "products" ? <ProductsPreview /> : null}
        {id === "sales" ? <SalesPreview /> : null}
        {id === "registers" ? <RegistersPreview /> : null}
        {id === "closures" ? <ClosuresPreview /> : null}
        {id === "history" ? <HistoryPreview /> : null}
        {id === "employees" ? <EmployeesPreview /> : null}
        {id === "customers" ? <CustomersPreview /> : null}
        {id === "settings" ? <SettingsPreview /> : null}
        {id === "public-page" ? <PublicPagePreview /> : null}
      </DemoPlayer>
    </Card>
  );
}

function PreviewShell({
  title,
  subtitle,
  sidebar,
  content,
}: {
  title: string;
  subtitle: string;
  sidebar?: ReactNode;
  content: ReactNode;
}) {
  return (
    <div className="flex h-full bg-background">
      <div className="w-56 border-r border-border bg-muted/15 p-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-3 py-3">
          <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-muted/40">
            <IconBuildingStore className="size-5 text-foreground" />
          </div>
          <div>
            <div className="text-sm font-medium text-foreground">{title}</div>
            <div className="text-xs text-muted-foreground">{subtitle}</div>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2">{sidebar}</div>
      </div>
      <div className="flex-1 p-4">{content}</div>
    </div>
  );
}

function ProductsPreview() {
  return (
    <PreviewShell
      title="Productos"
      subtitle="Inventario"
      sidebar={
        <>
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label="Buscar producto"
            active
          />
          <SidebarPill
            icon={<IconBarcode className="size-4 text-foreground" />}
            label="Código de barras"
          />
          <SidebarPill
            icon={<IconPackage className="size-4 text-foreground" />}
            label="Stock"
          />
        </>
      }
      content={
        <div className="grid gap-4">
          <div className="grid grid-cols-3 gap-3">
            <MetricTile label="Productos" value="1.248" />
            <MetricTile label="Bajo stock" value="6" />
            <MetricTile label="Públicos" value="328" />
          </div>
          <div className="grid gap-3">
            <ProductRow
              name="Arroz Diana"
              meta="Simple · SKU 1002"
              stock="28 und"
            />
            <ProductRow
              name="Gaseosa 6 pack"
              meta="Presentación · Barcode"
              stock="14 pack"
            />
            <ProductRow name="Banano" meta="A granel · kg" stock="56 kg" />
            <ProductRow
              name="Camiseta básica"
              meta="Variante · talla/color"
              stock="32 und"
            />
          </div>
        </div>
      }
    />
  );
}

function SalesPreview() {
  return (
    <PreviewShell
      title="Ventas"
      subtitle="POS"
      sidebar={
        <>
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label="Buscar"
            active
          />
          <SidebarPill
            icon={<IconBarcode className="size-4 text-foreground" />}
            label="Escanear"
          />
          <SidebarPill
            icon={<IconShoppingCart className="size-4 text-foreground" />}
            label="Carrito"
          />
        </>
      }
      content={
        <div className="grid h-full grid-cols-[1.15fr_0.85fr] gap-4">
          <div className="grid gap-3">
            <SearchResultRow name="Café latte" price="$12.000" />
            <SearchResultRow name="Croissant" price="$8.000" />
            <SearchResultRow name="Jugo naranja" price="$7.500" />
            <SearchResultRow name="Sandwich" price="$14.000" />
          </div>
          <div className="rounded-2xl border border-border bg-muted/20 p-4">
            <div className="text-sm font-medium text-foreground">Carrito</div>
            <div className="mt-4 grid gap-2">
              <MiniLine label="2 items" value="$20.000" />
              <MiniLine label="Caja" value="Principal" />
              <MiniLine label="Pago" value="Tarjeta" />
              <MiniLine label="Total" value="$20.000" strong />
            </div>
          </div>
        </div>
      }
    />
  );
}

function RegistersPreview() {
  return (
    <PreviewShell
      title="Cajas"
      subtitle="Registers"
      sidebar={
        <>
          <SidebarPill
            icon={<IconCashRegister className="size-4 text-foreground" />}
            label="Caja principal"
            active
          />
          <SidebarPill
            icon={<IconCashRegister className="size-4 text-foreground" />}
            label="Caja auxiliar"
          />
          <SidebarPill
            icon={<IconSettings className="size-4 text-foreground" />}
            label="PIN y estado"
          />
        </>
      }
      content={
        <div className="grid gap-3">
          <RegisterCard
            name="Caja principal"
            detail="Activa · PIN configurado"
            badge="Abierta"
          />
          <RegisterCard
            name="Caja auxiliar"
            detail="Activa · PIN configurado"
            badge="Cerrada"
          />
          <RegisterCard
            name="Caja express"
            detail="Desactivada"
            badge="Inactiva"
          />
        </div>
      }
    />
  );
}

function ClosuresPreview() {
  return (
    <PreviewShell
      title="Cierres"
      subtitle="Sesión de caja"
      sidebar={
        <>
          <SidebarPill
            icon={<IconClock className="size-4 text-foreground" />}
            label="Apertura"
            active
          />
          <SidebarPill
            icon={<IconReceipt2 className="size-4 text-foreground" />}
            label="Movimientos"
          />
          <SidebarPill
            icon={<IconChartBar className="size-4 text-foreground" />}
            label="Diferencia"
          />
        </>
      }
      content={
        <div className="grid grid-cols-[1fr_1fr] gap-4">
          <div className="rounded-2xl border border-border bg-background p-4">
            <div className="text-sm font-medium text-foreground">
              Turno actual
            </div>
            <div className="mt-4 grid gap-2">
              <MiniLine label="Apertura" value="$150.000" />
              <MiniLine label="Esperado" value="$480.000" />
              <MiniLine label="Reportado" value="$478.000" />
              <MiniLine label="Diferencia" value="-$2.000" strong />
            </div>
          </div>
          <div className="grid gap-2">
            <StatusTile label="Cash" value="$320.000" />
            <StatusTile label="Card" value="$160.000" />
            <StatusTile label="Refunds" value="2" />
            <StatusTile label="Duración" value="8h 21m" />
          </div>
        </div>
      }
    />
  );
}

function HistoryPreview() {
  return (
    <PreviewShell
      title="Historial"
      subtitle="Ventas"
      sidebar={
        <>
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label="Buscar venta"
            active
          />
          <SidebarPill
            icon={<IconReceipt2 className="size-4 text-foreground" />}
            label="Estados"
          />
          <SidebarPill
            icon={<IconFileInvoice className="size-4 text-foreground" />}
            label="Fiscal"
          />
        </>
      }
      content={
        <div className="grid gap-3">
          <SaleHistoryRow sale="#100231" status="Completada" total="$58.900" />
          <SaleHistoryRow sale="#100232" status="Devuelta" total="$32.800" />
          <SaleHistoryRow sale="#100233" status="Cancelada" total="$19.500" />
          <SaleHistoryRow sale="#100234" status="Completada" total="$86.000" />
        </div>
      }
    />
  );
}

function EmployeesPreview() {
  return (
    <PreviewShell
      title="Empleados"
      subtitle="Equipo"
      sidebar={
        <>
          <SidebarPill
            icon={<IconUsersGroup className="size-4 text-foreground" />}
            label="Equipo"
            active
          />
          <SidebarPill
            icon={<IconUserCircle className="size-4 text-foreground" />}
            label="Roles"
          />
          <SidebarPill
            icon={<IconSettings className="size-4 text-foreground" />}
            label="Permisos"
          />
        </>
      }
      content={
        <div className="grid gap-3">
          <EmployeeRow name="Laura Gómez" role="Admin" status="Activa" />
          <EmployeeRow name="Carlos Ruiz" role="Cajero" status="Pendiente" />
          <EmployeeRow name="Diana Vega" role="Cajero" status="Activa" />
          <EmployeeRow name="Andrés Gil" role="Cajero" status="Inactivo" />
        </div>
      }
    />
  );
}

function CustomersPreview() {
  return (
    <PreviewShell
      title="Clientes"
      subtitle="Directorio"
      sidebar={
        <>
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label="Buscar cliente"
            active
          />
          <SidebarPill
            icon={<IconUserCircle className="size-4 text-foreground" />}
            label="Datos"
          />
          <SidebarPill
            icon={<IconFileInvoice className="size-4 text-foreground" />}
            label="Fiscal"
          />
        </>
      }
      content={
        <div className="grid grid-cols-[1fr_0.9fr] gap-4">
          <div className="grid gap-3">
            <CustomerRow name="María Pérez" detail="+57 300 123 4567" />
            <CustomerRow name="Juan Torres" detail="juan@email.com" />
            <CustomerRow name="Tienda Rivera" detail="NIT registrado" />
          </div>
          <div className="rounded-2xl border border-border bg-muted/20 p-4">
            <div className="text-sm font-medium text-foreground">
              Ficha del cliente
            </div>
            <div className="mt-4 grid gap-2">
              <MiniLine label="Estado" value="Activo" />
              <MiniLine label="Email" value="cliente@correo.com" />
              <MiniLine label="Fiscal" value="Disponible" />
            </div>
          </div>
        </div>
      }
    />
  );
}

function SettingsPreview() {
  return (
    <PreviewShell
      title="Store settings"
      subtitle="Configuración"
      sidebar={
        <>
          <SidebarPill
            icon={<IconSettings className="size-4 text-foreground" />}
            label="General"
            active
          />
          <SidebarPill
            icon={<IconBuildingStore className="size-4 text-foreground" />}
            label="Tienda"
          />
          <SidebarPill
            icon={<IconFileInvoice className="size-4 text-foreground" />}
            label="Fiscal"
          />
        </>
      }
      content={
        <div className="grid grid-cols-[1fr_1fr] gap-4">
          <div className="rounded-2xl border border-border bg-background p-4">
            <div className="text-sm font-medium text-foreground">
              Información general
            </div>
            <div className="mt-4 grid gap-2">
              <MiniLine label="Nombre" value="Tienda Central" />
              <MiniLine label="Ciudad" value="Bogotá" />
              <MiniLine label="Timezone" value="America/Bogota" />
              <MiniLine label="Locale" value="es-CO" />
            </div>
          </div>
          <div className="grid gap-2">
            <StatusTile label="Proveedor" value="Factus" />
            <StatusTile label="Ambiente" value="Sandbox" />
            <StatusTile label="Numeración" value="Lista" />
            <StatusTile label="Credenciales" value="Guardadas" />
          </div>
        </div>
      }
    />
  );
}

function PublicPagePreview() {
  return (
    <PreviewShell
      title="Página pública"
      subtitle="Catálogo"
      sidebar={
        <>
          <SidebarPill
            icon={<IconWorld className="size-4 text-foreground" />}
            label="Tienda pública"
            active
          />
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label="Catálogo"
          />
          <SidebarPill
            icon={<IconBarcode className="size-4 text-foreground" />}
            label="QR"
          />
        </>
      }
      content={
        <div className="grid grid-cols-[1fr_0.9fr] gap-4">
          <div className="rounded-2xl border border-border bg-background p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-foreground">
                  martpos.app/s/tienda-central
                </div>
                <div className="text-xs text-muted-foreground">
                  Catálogo público
                </div>
              </div>
              <Badge variant="secondary">Verificada</Badge>
            </div>
            <div className="mt-4 grid gap-2">
              <MiniLine label="WhatsApp" value="Activo" />
              <MiniLine label="Horarios" value="Configurados" />
              <MiniLine label="Web" value="Disponible" />
              <MiniLine label="QR" value="Compartible" />
            </div>
          </div>
          <div className="grid gap-2">
            <ProductCard name="Arroz Diana" price="$6.500" />
            <ProductCard name="Aceite 1L" price="$14.900" />
            <ProductCard name="Pasta" price="$4.200" />
          </div>
        </div>
      }
    />
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background px-3 py-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-base font-semibold text-foreground">
        {value}
      </div>
    </div>
  );
}

function StatusTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}

function MiniLine({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-foreground", strong && "font-semibold")}>
        {value}
      </span>
    </div>
  );
}

function ProductRow({
  name,
  meta,
  stock,
}: {
  name: string;
  meta: string;
  stock: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <div className="text-sm font-medium text-foreground">{name}</div>
        <div className="text-xs text-muted-foreground">{meta}</div>
      </div>
      <span className="text-sm font-medium text-foreground">{stock}</span>
    </div>
  );
}

function SearchResultRow({ name, price }: { name: string; price: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-muted/40">
          <IconPackage className="size-5 text-foreground" />
        </div>
        <div className="text-sm font-medium text-foreground">{name}</div>
      </div>
      <span className="text-sm font-semibold text-foreground">{price}</span>
    </div>
  );
}

function RegisterCard({
  name,
  detail,
  badge,
}: {
  name: string;
  detail: string;
  badge: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <div className="text-sm font-medium text-foreground">{name}</div>
        <div className="text-xs text-muted-foreground">{detail}</div>
      </div>
      <Badge variant="outline">{badge}</Badge>
    </div>
  );
}

function SaleHistoryRow({
  sale,
  status,
  total,
}: {
  sale: string;
  status: string;
  total: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <div className="text-sm font-medium text-foreground">{sale}</div>
        <div className="text-xs text-muted-foreground">{status}</div>
      </div>
      <div className="text-sm font-semibold text-foreground">{total}</div>
    </div>
  );
}

function EmployeeRow({
  name,
  role,
  status,
}: {
  name: string;
  role: string;
  status: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full border border-border bg-muted/40 text-sm font-medium text-foreground">
          {name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)}
        </div>
        <div>
          <div className="text-sm font-medium text-foreground">{name}</div>
          <div className="text-xs text-muted-foreground">{role}</div>
        </div>
      </div>
      <Badge variant="outline">{status}</Badge>
    </div>
  );
}

function CustomerRow({ name, detail }: { name: string; detail: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <div className="text-sm font-medium text-foreground">{name}</div>
        <div className="text-xs text-muted-foreground">{detail}</div>
      </div>
      <Badge variant="outline">Activo</Badge>
    </div>
  );
}

function ProductCard({ name, price }: { name: string; price: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-3">
      <div className="text-sm font-medium text-foreground">{name}</div>
      <div className="mt-1 text-xs text-muted-foreground">Producto público</div>
      <div className="mt-3 text-sm font-semibold text-foreground">{price}</div>
    </div>
  );
}

function Cta({
  lang,
  copy,
}: {
  lang: string;
  copy: ReturnType<typeof getCopy>;
}) {
  return (
    <section className="bg-background">
      <div className="container mx-auto max-w-5xl px-4 py-16 text-center md:py-20">
        <Badge variant="secondary">Mart POS</Badge>
        <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          {copy.cta.title}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          {copy.cta.description}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href={`/${lang}/signup`}>{copy.cta.primary}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={`/${lang}/pricing`}>{copy.cta.secondary}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default async function FeaturesPage({ params }: Props) {
  const { lang } = await params;
  const copy = getCopy(lang);

  return (
    <main>
      <Header />
      <div className="overflow-x-hidden">
        <Hero lang={lang} copy={copy} />
        <FeaturesContent sections={copy.sections} />
        <Cta lang={lang} copy={copy} />
        <Footer lang={lang} />
      </div>
    </main>
  );
}
