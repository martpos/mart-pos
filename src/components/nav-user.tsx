"use client";

import {
  IconAppWindow,
  IconCreditCard,
  IconDotsVertical,
  IconLogout,
  IconUserCircle,
} from "@tabler/icons-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/client";
import { Session } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { maskEmail } from "@/lib/mask-email";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { clearPosEmployeeSessionAction } from "@/pos/actions/clear-pos-employee-session";
import { clearActiveStoreSessionAction } from "@/pos/actions/clear-active-store-session";
import { setLastCashRegisterId } from "@/app/[lang]/(pos-app)/_actions/set-last-cash-register";
import { setLastStoreId } from "@/app/[lang]/(pos-app)/_actions/set-last-store";

export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
  };
}) {
  const { isMobile } = useSidebar();
  const supabase = createClient();
  const [data, setData] = useState<{ session: Session | null }>();
  const navigation = useRouter();

  const initial = data?.session?.user.email?.charAt(0)?.toUpperCase() ?? "MP";

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase.auth.getSession();
      setData(data);
    };
    fetchData();
  }, [supabase]);

  return (
    <Suspense fallback={<div className="h-10 w-10 rounded-lg bg-muted" />}>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="h-8 w-8 rounded-lg grayscale">
                  <AvatarFallback className="rounded-lg">
                    {initial}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {maskEmail(data?.session?.user.email)}
                  </span>
                </div>
                <IconDotsVertical className="ml-auto size-4" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarFallback className="rounded-lg">
                      {initial}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="text-muted-foreground truncate text-xs">
                      {data?.session?.user.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => navigation.push("/settings")}>
                  <IconUserCircle />
                  Cuenta
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigation.push("/billing")}>
                  <IconCreditCard />
                  Suscripción
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigation.push("/")}>
                  <IconAppWindow />
                  Home Page
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={async () => {
                  await clearClientPOSData();
                  await Promise.allSettled([
                    clearPosEmployeeSessionAction(),
                    clearActiveStoreSessionAction(),
                    setLastCashRegisterId(""),
                    setLastStoreId(""),
                  ]);
                  await supabase.auth.signOut();
                  navigation.push("/login");
                }}
              >
                <IconLogout />
                Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </Suspense>
  );
}
