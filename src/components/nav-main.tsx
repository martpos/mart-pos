"use client";

import { type Icon } from "@tabler/icons-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: Icon;
  }[];
}) {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const { toggleSidebar } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-1">
        <SidebarMenu>
          {items.map((item) => {
            const isActive = pathname.startsWith(item.url);

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  className={cn(
                    "flex items-center active:bg-transparent gap-2 rounded-md transition-colors",
                    "hover:bg-muted/60 hover:text-foreground",
                    "data-[state=open]:bg-muted/70",
                    isActive
                      ? "dark:bg-accent dark:hover:bg-accent bg-primary/5 hover:bg-primary/5 text-accent-foreground font-medium"
                      : "text-muted-foreground"
                  )}
                >
                  <Link
                    onClick={() => {
                      if (isMobile) {
                        toggleSidebar();
                      }
                    }}
                    href={item.url}
                  >
                    {item.icon && (
                      <item.icon
                        className={cn(
                          "h-4 w-4 shrink-0 stroke-[1.8px] transition-colors",
                          isActive
                            ? "text-accent-foreground"
                            : "text-muted-foreground"
                        )}
                      />
                    )}
                    <span className="truncate">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
