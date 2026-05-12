"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

export function Reasoning({ className, ...props }: React.DetailsHTMLAttributes<HTMLDetailsElement>) {
  return <details className={cn("w-full rounded-2xl border border-border/70 bg-muted/40", className)} {...props} />;
}

export function ReasoningTrigger({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <summary className={cn("cursor-pointer list-none px-4 py-3 text-sm font-medium text-muted-foreground", className)} {...props}>{children}</summary>;
}

export function ReasoningContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-4 pb-4 text-sm text-muted-foreground whitespace-pre-wrap", className)} {...props} />;
}
