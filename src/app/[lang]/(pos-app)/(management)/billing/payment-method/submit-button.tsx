"use client";

import { Button } from "@/components/ui/button";
import { useFormStatus } from "react-dom";
import {
  IconLoader,
  IconCirclePlus,
  IconRefresh,
  IconStar,
  IconTrash,
} from "@tabler/icons-react";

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
      ? IconRefresh
      : icon === "trash"
        ? IconTrash
        : icon === "star"
          ? IconStar
          : IconCirclePlus;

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
          <IconLoader className="h-4 w-4 animate-spin" />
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
