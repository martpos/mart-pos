"use client";

import { Icons } from "@/components/common/icons";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Icons.logo className="h-5 w-auto" />
      <Icons.logotipo className="h-5 w-auto" />
    </div>
  );
}
