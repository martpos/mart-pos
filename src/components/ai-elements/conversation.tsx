"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IconArrowDown } from "@tabler/icons-react";
import * as React from "react";

const ConversationScrollContext = React.createContext<{
  viewportRef: React.RefObject<HTMLDivElement | null>;
} | null>(null);

export function Conversation({
  className,
  children,
  viewportRef,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  viewportRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const fallbackRef = React.useRef<HTMLDivElement>(null);
  const value = React.useMemo(
    () => ({ viewportRef: viewportRef ?? fallbackRef }),
    [viewportRef],
  );

  return (
    <ConversationScrollContext.Provider value={value}>
      <div className={cn("relative flex min-h-0 flex-1 flex-col", className)} {...props}>
        {children}
      </div>
    </ConversationScrollContext.Provider>
  );
}

export function ConversationContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const context = React.useContext(ConversationScrollContext);

  return (
    <div
      ref={context?.viewportRef}
      className={cn("min-h-0 flex-1 overflow-y-auto", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function ConversationScrollButton({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  const context = React.useContext(ConversationScrollContext);

  return (
    <Button
      type="button"
      size="icon"
      variant="secondary"
      className={cn("absolute right-4 bottom-4", className)}
      onClick={() => {
        const viewport = context?.viewportRef.current;
        if (!viewport) return;
        viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
      }}
      {...props}
    >
      <IconArrowDown className="size-4" />
    </Button>
  );
}
