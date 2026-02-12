"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { bgGradient } from "@/lib/bg-gradient";
import { cn } from "@/lib/utils";
import { IconSmartHome } from "@tabler/icons-react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { StoreData } from "@/pos/hooks/use-stores";
import type { POSSessionEmployee } from "@/pos/hooks/use-pos-session";

interface SidebarContextHeaderProps {
  config: any;
  activeStore?: StoreData | null;
  currentEmployee?: POSSessionEmployee | null;
}

export function SidebarContextHeader({
  config,
  activeStore,
  currentEmployee,
}: SidebarContextHeaderProps) {
  const { isMobile } = useSidebar();

  if (!config) return null;
  if (config.type === "switch" && !activeStore) {
    return (
      <div className="h-14 w-full px-4 flex items-center gap-3">
        <Skeleton className="size-8 rounded-md shrink-0" />
        <div className="flex-1 space-y-2 overflow-hidden">
          <Skeleton className="h-3 w-3/4 rounded" />
          <Skeleton className="h-2 w-1/2 rounded" />
        </div>
        <Skeleton className="size-4 shrink-0 rounded" />
      </div>
    );
  }

  if (config.type === "basic") {
    return (
      <div className="h-14 flex flex-col justify-center leading-tight px-1 text-center">
        <span className="text-sm font-medium truncate">{config.title}</span>
        {config.subtitle && (
          <span className="text-xs text-muted-foreground truncate">
            {config.subtitle}
          </span>
        )}
      </div>
    );
  }

  if (config.type === "switch") {
    return (
      <Button variant={"ghost"} size={"lg"} asChild>
        <div className="w-full h-full px-4 flex justify-center items-center gap-3 cursor-pointer hover:bg-sidebar-accent/50 transition-colors">
          <div
            className={cn(
              "text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md shrink-0",
              activeStore
                ? bgGradient[activeStore.name[0].toLowerCase()]
                : "bg-muted",
            )}
          >
            {activeStore?.logo_url ? (
              <Image
                src={activeStore.logo_url}
                alt="Logo Store"
                width={12}
                height={12}
                className="size-full rounded-md object-cover"
                quality={100}
                priority
              />
            ) : (
              <IconSmartHome className="size-3! fill-white text-white" />
            )}
          </div>

          <div className="flex-1 w-full leading-tight text-left">
            <div className="text-sm font-medium truncate">
              {activeStore?.name || "Selecciona tu negocio"}
            </div>
            <div className="text-xs text-muted-foreground truncate">
              {currentEmployee?.full_name || "Empleado"}
            </div>
          </div>
        </div>
      </Button>
    );
  }

  return null;
}
