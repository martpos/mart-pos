"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { IconArrowUp } from "@tabler/icons-react";
import * as React from "react";

export type PromptInputMessage = {
  text: string;
};

const PromptInputStatusContext = React.createContext<
  "submitted" | "streaming" | "ready" | "error"
>("ready");

export function PromptInput({
  className,
  children,
  onSubmit,
  status = "ready",
  ...props
}: React.FormHTMLAttributes<HTMLFormElement> & {
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  status?: "submitted" | "streaming" | "ready" | "error";
}) {
  return (
    <PromptInputStatusContext.Provider value={status}>
      <form className={cn("w-full", className)} onSubmit={onSubmit} {...props}>
        {children}
      </form>
    </PromptInputStatusContext.Provider>
  );
}

export function PromptInputBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("border bg-background", className)} {...props} />;
}

export function PromptInputFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 px-3 pb-3",
        className,
      )}
      {...props}
    />
  );
}

export const PromptInputTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<typeof Textarea>
>(function PromptInputTextarea({ className, ...props }, ref) {
  return (
    <Textarea
      ref={ref}
      className={cn(
        "min-h-10 resize-none border-0 bg-transparent p-3 pt-2 shadow-none focus-visible:ring-0",
        className,
      )}
      {...props}
    />
  );
});

export function PromptInputSubmit({
  className,
  status,
  children,
  ...props
}: React.ComponentProps<typeof Button> & {
  status?: "submitted" | "streaming" | "ready" | "error";
}) {
  return (
    <Button
      size={"icon-sm"}
      className={cn("px-4", className)}
      type="submit"
      {...props}
    >
      <IconArrowUp className="size-4" />
    </Button>
  );
}
