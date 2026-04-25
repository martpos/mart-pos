"use client";

import { FieldDescription } from "@/components/ui/field";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { useWatch } from "react-hook-form";

type ProductDescriptionFieldProps<TFieldValues extends FieldValues> = {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  placeholder: string;
  helperText?: string;
  maxLength: number;
  rows?: number;
};

export function ProductDescriptionField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  helperText,
  maxLength,
  rows = 4,
}: ProductDescriptionFieldProps<TFieldValues>) {
  const value = useWatch({ control, name });

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Textarea
              rows={rows}
              maxLength={maxLength}
              className="min-h-24 resize-y"
              placeholder={placeholder}
              value={String(field.value ?? "")}
              onChange={(event) =>
                field.onChange(event.target.value.slice(0, maxLength))
              }
              onBlur={field.onBlur}
              name={field.name}
              ref={field.ref}
            />
          </FormControl>
          <div className="flex items-center justify-between gap-3">
            {helperText ? (
              <FieldDescription className="text-xs">{helperText}</FieldDescription>
            ) : (
              <span />
            )}
            <span className="text-xs tabular-nums text-muted-foreground">
              {String(value ?? "").length}/{maxLength}
            </span>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
