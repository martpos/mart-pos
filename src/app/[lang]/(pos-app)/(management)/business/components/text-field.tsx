"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormContext } from "react-hook-form";

export function TextField({
  name,
  label,
  type = "text",
  placeholder,
  hint,
}: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  hint?: string;
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext();
  const err = (errors as any)?.[name]?.message as string | undefined;

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="off"
        {...register(name)}
      />
      {err ? (
        <p className="text-xs text-red-600">{err}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
