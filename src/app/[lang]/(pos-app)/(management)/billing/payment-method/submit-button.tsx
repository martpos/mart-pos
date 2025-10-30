"use client";

import { Button } from "@/components/ui/button";
import { useFormStatus } from "react-dom";
import { Loader2, PlusCircle, RefreshCcw, Star, Trash2 } from "lucide-react";

export function SubmitButton({
  label,
  icon = "plus",
  variant = "default",
}: {
  label?: string;
  icon?: "plus" | "refresh" | "trash" | "star";
  variant?: "default" | "secondary" | "destructive";
}) {
  const { pending } = useFormStatus();

  const IconComponent =
    icon === "refresh"
      ? RefreshCcw
      : icon === "trash"
        ? Trash2
        : icon === "star"
          ? Star
          : PlusCircle;

  return (
    <Button
      type="submit"
      size="sm"
      variant={variant}
      disabled={pending}
      className="gap-2"
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Procesando...
        </>
      ) : (
        <>
          <IconComponent className="h-4 w-4" />
          {label}
        </>
      )}
    </Button>
  );
}
