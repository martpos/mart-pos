"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { addMonths, addYears, startOfMonth, startOfYear } from "date-fns";
import { IconPackageImport } from "@tabler/icons-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CurrencyField } from "@features/pos";
import { Product } from "@features/inventory";
import { useProductStock } from "@features/inventory";
import { useStore, useStoreDateFormatter } from "@features/stores";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { cn } from "@/lib/utils";
import { NumericFormat } from "react-number-format";
import { useTranslation } from "react-i18next";

const formSchema = z.object({
  qty: z.coerce.number().positive(),
  cost: z.coerce.number().min(0),
  expirationDate: z.date().nullable().optional(),
});
const MAX_QTY_DIGITS = 9;
const MAX_QTY_VALUE = 999_999_999;

interface AddStockSheetProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AddStockSheet({
  product,
  isOpen,
  onClose,
}: AddStockSheetProps) {
  const { t } = useTranslation("app-store-products");
  const { formatDateOnly } = useStoreDateFormatter();
  const { addStock, isPending } = useProductStock();
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const today = new Date();
  const [month, setMonth] = useState(today);
  const currencyConfig =
    POS_COUNTRY_CONFIG[activeStoreCountry ?? "CO"] ?? POS_COUNTRY_CONFIG.CO;

  const normalizeCalendarDate = (value: Date) =>
    new Date(
      Date.UTC(value.getFullYear(), value.getMonth(), value.getDate(), 12),
    );

  const dynamicSchema = formSchema.superRefine((data, ctx) => {
    if (product?.has_expiration && !data.expirationDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("stockIn.errors.expirationRequired"),
        path: ["expirationDate"],
      });
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(dynamicSchema),
    defaultValues: {
      qty: undefined,
      cost: undefined,
      expirationDate: null,
    },
  });

  useEffect(() => {
    if (product && isOpen) {
      form.reset({
        qty: undefined,
        cost: product.cost_price ?? undefined,
        expirationDate: null,
      });
      setMonth(today);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, isOpen]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!product) return;
    const result = await addStock({
      productId: product.id,
      qty: values.qty,
      cost: values.cost,
      expirationDate: values.expirationDate?.toISOString() || null,
    });
    if (result.success) onClose();
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-3">
            <SheetTitle>{t("stockIn.title")}</SheetTitle>
          </div>
          <SheetDescription>
            {t("stockIn.description")}{" "}
            <span className="text-foreground">{product?.name}</span>
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 px-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="qty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="gap-1">
                      {t("stockIn.fields.quantity")}
                      <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <NumericFormat
                        value={field.value ?? ""}
                        thousandSeparator={currencyConfig.thousandSeparator}
                        decimalSeparator={currencyConfig.decimalSeparator}
                        decimalScale={0}
                        allowNegative={false}
                        fixedDecimalScale={false}
                        customInput={Input}
                        placeholder="0"
                        required
                        isAllowed={(values) => {
                          const raw = values.value ?? "";
                          if (raw.length > MAX_QTY_DIGITS) return false;
                          if (values.floatValue === undefined) return true;
                          return values.floatValue <= MAX_QTY_VALUE;
                        }}
                        onValueChange={(values) => {
                          field.onChange(values.floatValue ?? "");
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cost"
                render={({ field }) => (
                  <CurrencyField
                    label={t("stockIn.fields.unitCost")}
                    value={typeof field.value === "number" ? field.value : null}
                    config={currencyConfig}
                    onChange={(value) => field.onChange(value ?? "")}
                    placeholder="0"
                    required
                    showSymbol={true}
                  />
                )}
              />
            </div>

            {product?.has_expiration && (
              <FormField
                control={form.control}
                name="expirationDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="mb-2">
                      {t("stockIn.fields.expirationDate")}{" "}
                      <span className="text-destructive">*</span>
                    </FormLabel>
                    <div
                      className={cn(
                        "rounded-md border",
                        form.formState.errors.expirationDate &&
                          "border-destructive",
                      )}
                    >
                      <div className="flex max-sm:flex-col">
                        <div className="relative py-2 max-sm:order-1 max-sm:border-t sm:w-32 bg-muted/20">
                          <div className="h-full sm:border-e">
                            <div className="flex flex-col px-2 gap-0.5">
                              {[
                                {
                                  label: t("stockIn.presets.today"),
                                  date: today,
                                },
                                {
                                  label: t("stockIn.presets.nextMonth"),
                                  date: startOfMonth(addMonths(today, 1)),
                                },
                                {
                                  label: t("stockIn.presets.threeMonths"),
                                  date: startOfMonth(addMonths(today, 3)),
                                },
                                {
                                  label: t("stockIn.presets.sixMonths"),
                                  date: startOfMonth(addMonths(today, 6)),
                                },
                                {
                                  label: t("stockIn.presets.eightMonths"),
                                  date: startOfMonth(addMonths(today, 8)),
                                },
                                {
                                  label: t("stockIn.presets.nextYear"),
                                  date: startOfYear(addYears(today, 1)),
                                },
                              ].map((preset) => (
                                <Button
                                  key={preset.label}
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start font-normal text-xs h-8"
                                  onClick={() => {
                                    field.onChange(preset.date);
                                    setMonth(preset.date);
                                  }}
                                >
                                  {preset.label}
                                </Button>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 flex justify-center p-2">
                          <Calendar
                            mode="single"
                            selected={field.value || undefined}
                            onSelect={field.onChange}
                            month={month}
                            onMonthChange={setMonth}
                            disabled={(date) =>
                              date < new Date(new Date().setHours(0, 0, 0, 0))
                            }
                            className="p-0"
                          />
                        </div>
                      </div>
                    </div>
                    {field.value && (
                      <p className="text-xs text-blue-600 mt-2 text-center">
                        {t("stockIn.expiresAt")}:{" "}
                        {formatDateOnly(normalizeCalendarDate(field.value), {
                          dateStyle: "long",
                        })}
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <SheetFooter className="flex-row gap-2 px-0 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={isPending}
              >
                {t("actions.cancel")}
              </Button>
              <Button type="submit" disabled={isPending} className="flex-1">
                {isPending ? t("actions.processing") : t("actions.confirm")}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
