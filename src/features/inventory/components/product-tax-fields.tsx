"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  getProductTaxOptionById,
  getProductTaxOptionsByCountry,
} from "@/lib/product-tax/product-tax";
import { Percent } from "lucide-react";
import { useEffect } from "react";
import { NumericFormat } from "react-number-format";
import type {
  Control,
  FieldPath,
  FieldValues,
  UseFormClearErrors,
  UseFormSetFocus,
  UseFormSetValue,
} from "react-hook-form";
import { useWatch } from "react-hook-form";

type TaxTranslator = (key: string) => string;

interface ProductTaxFieldsProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  setValue: UseFormSetValue<TFieldValues>;
  setFocus: UseFormSetFocus<TFieldValues>;
  clearErrors: UseFormClearErrors<TFieldValues>;
  country: string | null | undefined;
  t: TaxTranslator;
  optionFieldName: FieldPath<TFieldValues>;
  manualRateFieldName: FieldPath<TFieldValues>;
}

export function ProductTaxFields<TFieldValues extends FieldValues>({
  clearErrors,
  control,
  country,
  manualRateFieldName,
  optionFieldName,
  setFocus,
  setValue,
  t,
}: ProductTaxFieldsProps<TFieldValues>) {
  const taxOptions = getProductTaxOptionsByCountry(country, t);
  const selectedOptionId = useWatch({
    control,
    name: optionFieldName,
  }) as string | undefined;

  const selectedOption = getProductTaxOptionById(
    country,
    selectedOptionId ?? "",
    t,
  );

  useEffect(() => {
    if (!selectedOption?.requiresManualRate) return;

    const frame = requestAnimationFrame(() => {
      setFocus(manualRateFieldName);
    });

    return () => cancelAnimationFrame(frame);
  }, [
    manualRateFieldName,
    selectedOption?.id,
    selectedOption?.requiresManualRate,
    setFocus,
  ]);

  return (
    <div
      className={
        selectedOption?.requiresManualRate
          ? "grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_180px] md:items-start"
          : "flex flex-col gap-3"
      }
    >
      <FormField
        control={control}
        name={optionFieldName}
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {t("form.fields.tax")}
              <span className="text-destructive">*</span>
            </FormLabel>
            <Select
              value={(field.value as string | undefined) ?? ""}
              onValueChange={(value) => {
                field.onChange(value);
                clearErrors(optionFieldName);
                const option = getProductTaxOptionById(country, value, t);

                if (!option?.requiresManualRate) {
                  setValue(manualRateFieldName, "" as TFieldValues[typeof manualRateFieldName], {
                    shouldDirty: true,
                    shouldTouch: true,
                  });
                  clearErrors(manualRateFieldName);
                }
              }}
            >
              <FormControl>
                <SelectTrigger
                  className="w-full"
                  data-field-path={String(optionFieldName)}
                >
                  <SelectValue placeholder={t("form.taxUi.selectPlaceholder")} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectGroup>
                  {taxOptions.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {selectedOption?.requiresManualRate ? (
        <FormField
          control={control}
          name={manualRateFieldName}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("form.taxUi.manualLabel")}</FormLabel>
              <FormControl>
                <InputGroup>
                  <InputGroupAddon>
                    <Percent className="size-4" />
                  </InputGroupAddon>
                  <NumericFormat
                    value={(field.value as string | undefined) ?? ""}
                    customInput={InputGroupInput}
                    allowNegative={false}
                    decimalScale={2}
                    fixedDecimalScale={false}
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step="0.01"
                    placeholder={t("form.taxUi.manualPlaceholder")}
                    isAllowed={({ floatValue, value }) => {
                      if (!value) return true;
                      const digitsCount = value.replace(/\D/g, "").length;
                      return digitsCount <= 4 && (floatValue ?? 0) <= 100;
                    }}
                    onValueChange={(values) => {
                      field.onChange(values.value);
                    }}
                    onBlur={field.onBlur}
                    name={field.name}
                    getInputRef={field.ref}
                  />
                </InputGroup>
              </FormControl>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t("form.taxUi.manualHelp")}
              </p>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : null}
    </div>
  );
}
