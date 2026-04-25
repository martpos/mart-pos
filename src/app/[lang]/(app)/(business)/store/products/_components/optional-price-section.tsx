import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IconX } from "@tabler/icons-react";

export function hasOptionalPriceValue(value: unknown) {
  return value !== "" && value !== null && value !== undefined;
}

interface OptionalPriceSectionProps {
  visible: boolean;
  addLabel: string;
  onAdd: () => void;
  onRemove: () => void;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  addButtonClassName?: string;
}

export function OptionalPriceSection({
  visible,
  addLabel,
  onAdd,
  onRemove,
  children,
  className,
  contentClassName,
  addButtonClassName,
}: OptionalPriceSectionProps) {
  if (!visible) {
    return (
      <div className={className}>
        <Button
          type="button"
          variant="secondary"
          className={cn("h-10 w-full justify-start", addButtonClassName)}
          onClick={onAdd}
        >
          <span aria-hidden="true">+</span>
          {addLabel}
        </Button>
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        className={cn(
          "relative space-y-3 rounded-md border p-4",
          contentClassName,
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="absolute top-2 right-2"
          onClick={onRemove}
        >
          <IconX className="size-4 text-muted-foreground" />
        </Button>

        {children}
      </div>
    </div>
  );
}
