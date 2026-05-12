"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

export function Tool({ className, ...props }: React.DetailsHTMLAttributes<HTMLDetailsElement>) {
  return <details className={cn("w-full rounded-2xl border border-border/70 bg-muted/30", className)} {...props} />;
}

export function ToolHeader({
  title,
  toolName,
  state,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  title?: string;
  toolName?: string;
  type?: string;
  state: string;
}) {
  return (
    <summary className={cn("cursor-pointer list-none px-4 py-3 text-sm", className)} {...props}>
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">{title ?? toolName}</span>
        <span className="text-xs uppercase tracking-wide text-muted-foreground">{state}</span>
      </div>
    </summary>
  );
}

export function ToolContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-3 px-4 pb-4", className)} {...props} />;
}

export function ToolInput({ input, className, ...props }: React.HTMLAttributes<HTMLPreElement> & { input?: unknown }) {
  return <pre className={cn("overflow-x-auto rounded-xl bg-background p-3 text-xs", className)} {...props}>{JSON.stringify(input ?? {}, null, 2)}</pre>;
}

export function ToolOutput({ output, errorText, className, ...props }: React.HTMLAttributes<HTMLPreElement> & { output?: unknown; errorText?: string }) {
  return <pre className={cn("overflow-x-auto rounded-xl bg-background p-3 text-xs", className)} {...props}>{errorText ?? JSON.stringify(output ?? {}, null, 2)}</pre>;
}
