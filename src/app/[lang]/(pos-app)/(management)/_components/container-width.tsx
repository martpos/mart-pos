"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function ContainerWidth({ children }: { children: ReactNode }) {
  const { open } = useSidebar();
  return (
    <div
      className={cn(
        "md:w-[calc(100vw-var(--sidebar-width))]! max-md:w-full!",
        !open && "md:w-full!"
      )}
    >
      {children}
    </div>
  );
}
