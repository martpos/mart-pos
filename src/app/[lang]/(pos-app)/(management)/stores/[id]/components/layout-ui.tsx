"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import Link from "next/link";

import {
  IconBuilding,
  IconBuildingStore,
  IconCoins,
  IconHash,
  IconMapPin,
  IconPercentage,
  IconPhone,
} from "@tabler/icons-react";
import { StoreNav } from "./layout-store-nav";

interface StoreLayoutProps {
  children: React.ReactNode;
  singleStore: {
    id: string;
    name: string;
    logo_url?: string | null;
    created_at: string;
    currency_code?: string | null;
    default_tax?: number | null;
    address?: string | null;
    phone?: string | null;
    legal_name?: string | null;
    current_user_role: "owner" | "admin" | "cashier";
    tax_id?: string | null;
  };
}

export function LayoutUI({ children, singleStore }: StoreLayoutProps) {
  const role = singleStore.current_user_role;
  const isManager = role === "owner" || role === "admin";

  return (
    <div className="h-full w-full space-y-8 p-4 py-6 md:px-16 md:py-10">
      {/* 🔹 Header tienda */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {singleStore.logo_url ? (
            <Image
              height={48}
              width={48}
              src={singleStore.logo_url}
              alt={singleStore.name}
              className="h-12 w-12 rounded-md border object-cover"
            />
          ) : (
            <IconBuildingStore className="h-10 w-10 text-muted-foreground" />
          )}

          <div>
            <h1 className="text-xl font-semibold">{singleStore.name}</h1>
            <p className="text-sm text-muted-foreground">
              Creado el{" "}
              {new Date(singleStore.created_at).toLocaleDateString("es-CO")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" asChild>
            <Link href="/stores">Ver todas las tiendas</Link>
          </Button>
          {isManager && (
            <Button size="sm" variant="outline" asChild>
              <Link href={`/stores/${singleStore.id}/settings`}>
                Configuración
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* 🔹 Información general */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-sm">
        <StoreInfo
          icon={<IconBuildingStore className="h-4 w-4" />}
          label="Tu rol actual"
          value={
            role === "owner"
              ? "Propietario"
              : role === "admin"
                ? "Administrador"
                : "Cajero"
          }
        />
        <StoreInfo
          icon={<IconMapPin className="h-4 w-4" />}
          label="Dirección"
          value={singleStore.address || "—"}
        />
        <StoreInfo
          icon={<IconPhone className="h-4 w-4" />}
          label="Teléfono"
          value={singleStore.phone || "—"}
        />

        {isManager && (
          <>
            <StoreInfo
              icon={<IconCoins className="h-4 w-4" />}
              label="Moneda"
              value={singleStore.currency_code || "—"}
            />
            <StoreInfo
              icon={<IconPercentage className="h-4 w-4" />}
              label="Impuesto por defecto"
              value={
                singleStore.default_tax !== null
                  ? `${singleStore.default_tax}%`
                  : "—"
              }
            />
            <StoreInfo
              icon={<IconBuilding className="h-4 w-4" />}
              label="Razón social"
              value={singleStore.legal_name || "—"}
            />
            <StoreInfo
              icon={<IconHash className="h-4 w-4" />}
              label="Tax ID"
              value={singleStore.tax_id || "—"}
            />
          </>
        )}
      </div>

      <Separator />

      {/* 🔹 Navegación contextual */}
      <StoreNav storeId={singleStore.id} singleStore={singleStore} />

      {/* 🔹 Contenido principal */}
      <div>{children}</div>
    </div>
  );
}

// Componente auxiliar
function StoreInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="flex items-center gap-2 text-muted-foreground">
        {icon} {label}
      </p>
      <p className="ml-6 font-medium">{value}</p>
    </div>
  );
}
