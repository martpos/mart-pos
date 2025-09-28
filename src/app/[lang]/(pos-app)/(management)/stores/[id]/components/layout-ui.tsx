"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    tax_id?: string | null;
  };
}

export function LayoutUI({ children, singleStore }: StoreLayoutProps) {
  return (
    <div className="h-full w-full space-y-6 p-4 py-6 md:px-16 md:py-10">
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          {singleStore.logo_url ? (
            <Image
              height={56}
              width={56}
              src={singleStore.logo_url}
              alt={singleStore.name}
              className="h-10 w-10 rounded-lg border"
            />
          ) : (
            <IconBuildingStore className="h-10 w-10 text-muted-foreground" />
          )}
          <div className="flex-1">
            <CardTitle className="text-lg">{singleStore.name}</CardTitle>
            <p className="text-sm text-muted-foreground">
              Creado el {new Date(singleStore.created_at).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link href={`/stores/${singleStore.id}/settings`}>Settings</Link>
            </Button>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4 text-sm">
          <div>
            <p className="flex items-center gap-1 text-muted-foreground">
              <IconCoins className="h-4 w-4" /> Moneda
            </p>
            <p className="ml-5 font-medium">
              {singleStore.currency_code || "—"}
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-muted-foreground">
              <IconPercentage className="h-4 w-4" /> Impuesto por defecto
            </p>
            <p className="ml-5 font-medium">
              {singleStore.default_tax !== null
                ? `${singleStore.default_tax}%`
                : "—"}
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-muted-foreground">
              <IconMapPin className="h-4 w-4" /> Dirección
            </p>
            <p className="ml-5 font-medium">{singleStore.address || "—"}</p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-muted-foreground">
              <IconPhone className="h-4 w-4" /> Teléfono
            </p>
            <p className="ml-5 font-medium">{singleStore.phone || "—"}</p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-muted-foreground">
              <IconBuilding className="h-4 w-4" /> Razón social
            </p>
            <p className="ml-5 font-medium">{singleStore.legal_name || "—"}</p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-muted-foreground">
              <IconHash className="h-4 w-4" /> Tax ID
            </p>
            <p className="ml-5 font-medium">{singleStore.tax_id || "—"}</p>
          </div>
        </CardContent>
        <Separator />
        <StoreNav storeId={singleStore.id} />
      </Card>

      <div>{children}</div>
    </div>
  );
}
