"use client";
import * as React from "react";
import { useFormContext, Controller } from "react-hook-form";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export function SelectField({
  name,
  label,
  placeholder,
  options,
  hint,
}: {
  name: string;
  label: string;
  placeholder?: string;
  options: { value: string; label: string }[];
  hint?: string;
}) {
  const { control } = useFormContext();
  const {
    formState: { errors },
  } = useFormContext();
  const err = (errors as any)?.[name]?.message as string | undefined;

  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Select onValueChange={field.onChange} value={field.value}>
            <SelectTrigger>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      {err ? (
        <p className="text-sm text-red-600">{err}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
