"use client";

import type React from "react";

export function AuthDivider({
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className="relative flex w-full items-center" {...props}>
      <div className="w-full border-t" />
      <div className="flex w-max justify-center px-3 text-center text-muted-foreground text-xs uppercase tracking-[0.35em]">
        {children}
      </div>
      <div className="w-full border-t" />
    </div>
  );
}
