"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { IconArrowLeft, IconBuildingStore } from "@tabler/icons-react";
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
    <div className="h-full w-full overflow-hidden space-y-8 p-4 py-6 md:px-16 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-6">
          <Button
            size="sm"
            variant="ghost"
            className="text-start flex justify-start w-fit"
            asChild
          >
            <Link href="/stores">
              <IconArrowLeft />
              All Stores
            </Link>
          </Button>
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
              <div className="flex items-center justify-center h-11 w-11  bg-muted rounded-md size-12">
                <IconBuildingStore className="h-5 w-5 stroke-[1.5px] text-muted-foreground" />
              </div>
            )}

            <div>
              <h1 className="text-sm font-semibold">
                {singleStore.name} ({singleStore.currency_code})
              </h1>
              <Badge variant="secondary" className="capitalize">
                {singleStore.current_user_role}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isManager && (
            <Button size={"sm"} asChild>
              <Link href={`/stores/${singleStore.id}/settings`}>
                Configuración
              </Link>
            </Button>
          )}
        </div>
      </div>

      <StoreNav storeId={singleStore.id} singleStore={singleStore} />
      {children}
    </div>
  );
}
