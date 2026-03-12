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
import { NumericFormat } from "react-number-format";

type CurrencyFieldProps = {
  label: string;
  value: number | null;
  config: POSCountryConfig;
  onChange: (v: number | null) => void;
  hasForm?: boolean;
  className?: string;
  placeholder?: string;
};

export function CurrencyField({
  label,
  value,
  config,
  onChange,
  hasForm = true,
  className,
  placeholder = "0",
}: CurrencyFieldProps) {
  return hasForm ? (
    <FormItem>
      <FormLabel>{label}</FormLabel>
      <FormControl>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
            {config.symbol}
          </span>

          <NumericFormat
            value={value ?? ""}
            thousandSeparator={config.thousandSeparator}
            decimalSeparator={config.decimalSeparator}
            decimalScale={config.decimals}
            allowNegative={false}
            fixedDecimalScale={false}
            customInput={Input}
            className={cn("pl-7 shadow-none", className)}
            placeholder={placeholder}
            onValueChange={(values) => {
              onChange(values.floatValue ?? null);
            }}
          />
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  ) : (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
        {config.symbol}
      </span>

      <NumericFormat
        value={value ?? ""}
        thousandSeparator={config.thousandSeparator}
        decimalSeparator={config.decimalSeparator}
        decimalScale={config.decimals}
        allowNegative={false}
        fixedDecimalScale={false}
        customInput={Input}
        className={cn("pl-7 shadow-none", className)}
        placeholder={placeholder}
        onValueChange={(values) => {
          onChange(values.floatValue ?? null);
        }}
      />
    </div>
  );
}
