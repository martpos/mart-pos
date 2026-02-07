"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import { bgGradient } from "@/lib/bg-gradient";
import { cn } from "@/lib/utils";
import { IconSelector, IconSmartHome } from "@tabler/icons-react";
import { useEffect } from "react";
import { useStore } from "../hooks/use-stores";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

export function SidebarContextHeader({ config }: any) {
  const { isMobile } = useSidebar();
  const {
    stores,
    activeStore,
    setActiveStore,
    isLoaded,
    fetchStores,
    _hasHydrated,
  } = useStore();

  useEffect(() => {
    if (isLoaded) return;
    if (_hasHydrated && config.type === "switch") {
      fetchStores();
    }
  }, [_hasHydrated, config.type, fetchStores, isLoaded]);

  if (!config) return null;
  if (!_hasHydrated) {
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
    const current = activeStore || stores[0];

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="w-full h-full px-4 flex justify-center items-center gap-3 cursor-pointer hover:bg-sidebar-accent/50 transition-colors">
            <div
              className={cn(
                "text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md shrink-0",
                current
                  ? bgGradient[current.name[0].toLowerCase()]
                  : "bg-muted",
              )}
            >
              {current?.logo_url ? (
                <Image
                  src={current.logo_url}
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
                {current?.name || "Selecciona tu negocio"}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {current?.name_employee || "Empleado"}
              </div>
            </div>

            <IconSelector className="size-4 shrink-0 text-muted-foreground" />
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
          align="start"
          side={isMobile ? "bottom" : "right"}
          sideOffset={10}
          alignOffset={10}
        >
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            My Stores
          </DropdownMenuLabel>

          {stores.map((store) => (
            <DropdownMenuItem
              key={store.id}
              className="gap-2 p-2 cursor-pointer"
              onClick={() => setActiveStore(store)}
            >
              <div
                className={cn(
                  "flex size-6 items-center justify-center rounded-sm shrink-0 text-[10px] text-white",
                  bgGradient[store.name[0].toLowerCase()],
                )}
              >
                {current?.logo_url ? (
                  <Image
                    src={current.logo_url}
                    alt="Logo Store"
                    width={12}
                    height={12}
                    className="size-full rounded-sm object-cover"
                  />
                ) : (
                  <IconSmartHome className="size-3! fill-white text-white" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{store.name}</span>
                <span className="text-[10px] text-muted-foreground">
                  {store.name_employee}
                </span>
              </div>
            </DropdownMenuItem>
          ))}

          {/* {config.actions?.length > 0 && (
            <>
              <DropdownMenuSeparator />
              {config.actions.map((action: any, i: number) => (
                <DropdownMenuItem
                  key={i}
                  className="gap-2 p-2 text-muted-foreground"
                >
                  <action.icon className="size-4" />
                  {action.label}
                </DropdownMenuItem>
              ))}
            </>
          )} */}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return null;
}
