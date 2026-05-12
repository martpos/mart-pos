"use client";

import { cn } from "@/lib/utils";
import { Streamdown } from "streamdown";
import * as React from "react";

export function Message({
  from = "assistant",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  from?: "user" | "assistant" | "system";
}) {
  return (
    <div
      className={cn(
        "flex w-full",
        from === "user" ? "justify-end" : "justify-start",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function MessageContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("max-w-[90%] px-3 py-2 sm:max-w-[80%]", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function MessageResponse({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { children?: string }) {
  return (
    <div
      className={cn(
        "prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-headings:mb-2 prose-headings:mt-4 prose-ul:my-2 prose-ol:my-2 prose-li:my-1",
        className,
      )}
      {...props}
    >
      <Streamdown>{children ?? ""}</Streamdown>
    </div>
  );
}
