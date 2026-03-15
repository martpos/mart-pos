"use client";

import type React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import type { NavLinkItem } from "@/components/nav-links";

export function HeaderLinkItem({
  label,
  description,
  icon,
  className,
  href,
  ...props
}: React.ComponentProps<typeof Link> & NavLinkItem) {
  return (
    <Link
      className={cn(
        "flex items-center gap-x-3 rounded-lg p-2 transition-colors hover:bg-accent",
        className,
      )}
      href={href}
      {...props}
    >
      <div className="flex size-12 items-center justify-center rounded-md border bg-card text-sm [&_svg:not([class*='size-'])]:size-5 [&_svg:not([class*='size-'])]:text-foreground">
        {icon}
      </div>
      <div className="flex flex-col items-start justify-center">
        <span className="font-medium">{label}</span>
        {description ? (
          <span className="line-clamp-2 text-xs text-muted-foreground">
            {description}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
