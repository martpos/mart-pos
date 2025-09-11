"use client";
import * as React from "react";
import { useFormContext, Controller, useWatch } from "react-hook-form";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };
type OptionsInput =
  | Option[]
  | ((ctx: {
      values: Record<string, any>;
      watch: ReturnType<typeof useFormContext>["watch"];
      getValues: ReturnType<typeof useFormContext>["getValues"];
    }) => Option[]);

export function SelectField({
  name,
  label,
  placeholder,
  options,
  hint,
  disable = false,
  deps = [],
  clearOnDepsChange = false,
  clearTo,
  forceRemountOnDeps = true,
}: {
  name: string;
  label: string;
  placeholder?: string;
  options: OptionsInput;
  hint?: string;
  disable?: boolean;
  deps?: string[];
  clearOnDepsChange?: boolean;
  clearTo?: string | null | undefined;
  forceRemountOnDeps?: boolean;
}) {
  const form = useFormContext();
  const {
    control,
    getValues,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const depsValues = useWatch({ control, name: deps as any });

  const resolvedOptions = React.useMemo<Option[]>(() => {
    const opts =
      typeof options === "function"
        ? options({ values: getValues(), watch, getValues }) ?? []
        : options ?? [];
    return opts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options, getValues, watch, JSON.stringify(depsValues)]);

  // Limpia al cambiar deps (a undefined) para que se vea placeholder
  React.useEffect(() => {
    if (clearOnDepsChange && deps.length > 0) {
      setValue(name as any, clearTo ?? undefined, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(depsValues), clearOnDepsChange, clearTo, name]);

  React.useEffect(() => {
    const v = getValues(name as any);
    if (v !== undefined && v !== null && v !== "") {
      const exists = resolvedOptions.some((o) => o.value === v);
      if (!exists) {
        setValue(name as any, clearTo ?? undefined, { shouldValidate: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(resolvedOptions), name, clearTo]);

  const err = (errors as any)?.[name]?.message as string | undefined;

  const coerce = (v: any) => (v === "" || v === null ? undefined : v);

  const selectKey = forceRemountOnDeps
    ? `${name}:${JSON.stringify(depsValues)}`
    : name;

  return (
    <div className="grid w-full gap-1.5">
      <Label>{label}</Label>
      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          const safeValue = coerce(field.value);
          const selected = resolvedOptions.find((o) => o.value === safeValue);
          const hasValue = !!selected;

          return (
            <Select
              key={selectKey}
              disabled={disable}
              value={hasValue ? selected!.value : resolvedOptions[0]?.value}
              defaultValue={resolvedOptions[0]?.value}
              onValueChange={(val) => field.onChange(val)}
            >
              <SelectTrigger className="w-full text-start">
                <span
                  className={cn("w-full flex justify-start text-start", {
                    hasValue: "text-muted-foreground",
                  })}
                >
                  {hasValue ? selected!.label : placeholder ?? "Selecciona..."}
                </span>
              </SelectTrigger>

              <SelectContent>
                {resolvedOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }}
      />
      {err ? (
        <p className="text-sm text-red-600">{err}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
