"use client";

import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { POSCountryConfig } from "@/lib/geo/country-config";
import { cn } from "@/lib/utils";
import type { ComponentProps, Ref } from "react";
import { NumericFormat } from "react-number-format";

type CurrencyFieldProps = {
  label: React.ReactNode;
  value: number | null;
  config: POSCountryConfig;
  onChange: (v: number | null) => void;
  hasForm?: boolean;
  className?: string;
  placeholder?: string;
  required?: boolean;
  showSymbol?: boolean;
  decimalScale?: number;
  name?: string;
  onBlur?: ComponentProps<typeof Input>["onBlur"];
  inputRef?: Ref<HTMLInputElement>;
};

export function CurrencyField({
  label,
  value,
  config,
  onChange,
  hasForm = true,
  className,
  placeholder = "0",
  required = false,
  showSymbol = true,
  decimalScale,
  name,
  onBlur,
  inputRef,
}: CurrencyFieldProps) {
  return hasForm ? (
    <FormItem>
      <FormLabel className="gap-1">
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </FormLabel>
      <FormControl>
        <div className="relative">
          {showSymbol ? (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              {config.symbol}
            </span>
          ) : null}

          <NumericFormat
            value={value ?? ""}
            thousandSeparator={config.thousandSeparator}
            decimalSeparator={config.decimalSeparator}
            decimalScale={decimalScale ?? config.decimals}
            allowNegative={false}
            fixedDecimalScale={false}
            customInput={Input}
            name={name}
            className={cn(showSymbol ? "pl-7 shadow-none" : "shadow-none", className)}
            placeholder={placeholder}
            onBlur={onBlur}
            getInputRef={inputRef}
            onValueChange={(values) => {
              onChange(values.floatValue ?? null);
            }}
          />
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  ) : (
    <FormControl>
      <div className="relative">
        {showSymbol ? (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
            {config.symbol}
          </span>
        ) : null}

        <NumericFormat
          value={value ?? ""}
          thousandSeparator={config.thousandSeparator}
          decimalSeparator={config.decimalSeparator}
          decimalScale={decimalScale ?? config.decimals}
          allowNegative={false}
          fixedDecimalScale={false}
          customInput={Input}
          name={name}
          className={cn(showSymbol ? "pl-7 shadow-none" : "shadow-none", className)}
          placeholder={placeholder}
          onBlur={onBlur}
          getInputRef={inputRef}
          onValueChange={(values) => {
            onChange(values.floatValue ?? null);
          }}
        />
      </div>
    </FormControl>
  );
}
