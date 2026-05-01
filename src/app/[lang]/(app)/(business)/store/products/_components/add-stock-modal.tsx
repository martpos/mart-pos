"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { addMonths, addYears, startOfMonth, startOfYear } from "date-fns";
import { IconAlertCircle, IconInfoCircle } from "@tabler/icons-react";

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
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CurrencyField, normalizePOSRole, usePOSSession } from "@features/pos";
import {
  CASHIER_STOCK_IN_LIMIT,
  MAX_STOCK_QTY_DECIMALS,
  Product,
  ProductPresentation,
  formatStockQuantity,
  formatStockQuantityInput,
  getStockQuantityInputExample,
  getMaxStockInQtyForRole,
  normalizeStockQuantity,
  parseStockQuantityInput,
  resolveStockMovementTarget,
  useProductStock,
} from "@features/inventory";
import { useStore, useStoreDateFormatter } from "@features/stores";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";

const formSchema = z.object({
  qty: z.coerce.number().positive(),
  cost: z.coerce.number().min(0).nullable().optional(),
  expirationDate: z.date().nullable().optional(),
});
const MAX_QTY_DIGITS = 12;
type StockEntryMode = "unit" | "calculated";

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
  const { currentEmployee } = usePOSSession();
  const actorRole = normalizePOSRole(currentEmployee?.role);
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const today = new Date();
  const [month, setMonth] = useState(today);
  const [rawQtyInput, setRawQtyInput] = useState("");
  const [hasExplicitDecimalInput, setHasExplicitDecimalInput] = useState(false);
  const [entryMode, setEntryMode] = useState<StockEntryMode>("unit");
  const [presentationId, setPresentationId] = useState("");
  const [packageQtyInput, setPackageQtyInput] = useState("");
  const currencyConfig =
    POS_COUNTRY_CONFIG[activeStoreCountry ?? "CO"] ?? POS_COUNTRY_CONFIG.CO;

  const stockTarget = useMemo(
    () => (product ? resolveStockMovementTarget(product) : null),
    [product],
  );
  const maxAllowedQty = useMemo(
    () => getMaxStockInQtyForRole(actorRole),
    [actorRole],
  );
  const currentStockLabel = useMemo(
    () =>
      product && stockTarget
        ? `${formatStockQuantity(product.on_hand)} ${stockTarget.unitLabel}`
        : null,
    [product, stockTarget],
  );
  const parsedQtyPreview = useMemo(
    () =>
      parseStockQuantityInput(rawQtyInput, {
        quantityStep: stockTarget?.quantityStep ?? 1,
        allowScaledIntegerShortcut: false,
        measureUnitCode: stockTarget?.measureUnitCode,
      }),
    [rawQtyInput, stockTarget?.measureUnitCode, stockTarget?.quantityStep],
  );
  const activePresentations = useMemo(
    () =>
      (product?.presentations ?? []).filter(
        (presentation) => presentation.is_active !== false,
      ),
    [product?.presentations],
  );
  const supportsCalculatedPresentationQty =
    stockTarget?.helperKind === "presentation" && activePresentations.length > 0;
  const selectedPresentation = useMemo<ProductPresentation | null>(
    () =>
      activePresentations.find((presentation) => presentation.id === presentationId) ??
      activePresentations[0] ??
      null,
    [activePresentations, presentationId],
  );
  const calculatedQtyPreview = useMemo(() => {
    if (!supportsCalculatedPresentationQty || !selectedPresentation) return null;

    const packageCount = Number(packageQtyInput.replace(/\D/g, ""));
    const unitsPerPackage = Number(selectedPresentation.unit_factor ?? 0);

    if (
      !Number.isFinite(packageCount) ||
      packageCount <= 0 ||
      !Number.isFinite(unitsPerPackage) ||
      unitsPerPackage <= 0
    ) {
      return null;
    }

    return normalizeStockQuantity(packageCount * unitsPerPackage);
  }, [
    packageQtyInput,
    selectedPresentation,
    supportsCalculatedPresentationQty,
  ]);
  const hideUnitLabelInDirectInput =
    supportsCalculatedPresentationQty && entryMode === "unit";

  const normalizeCalendarDate = (value: Date) =>
    new Date(
      Date.UTC(value.getFullYear(), value.getMonth(), value.getDate(), 12),
    );

  const dynamicSchema = formSchema.superRefine((data, ctx) => {
    const normalizedQty = Number(data.qty);

    if (!product?.tracks_inventory) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("stock.common.errors.noInventory"),
        path: ["qty"],
      });
    }

    if (!Number.isFinite(normalizedQty) || normalizedQty <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("stock.common.errors.invalidQty"),
        path: ["qty"],
      });
    }

    if (
      Number.isFinite(normalizedQty) &&
      normalizeStockQuantity(normalizedQty) !== normalizedQty
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("stock.common.errors.maxDecimals", {
          count: MAX_STOCK_QTY_DECIMALS,
        }),
        path: ["qty"],
      });
    }

    if (normalizedQty > maxAllowedQty) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("stock.common.errors.cashierMax", {
          limit: formatStockQuantity(maxAllowedQty),
          unit: stockTarget?.unitLabel ?? t("stock.common.labels.defaultUnit"),
        }),
        path: ["qty"],
      });
    }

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
      const nextPresentations = (product.presentations ?? []).filter(
        (presentation) => presentation.is_active !== false,
      );
      setRawQtyInput("");
      setHasExplicitDecimalInput(false);
      setEntryMode("unit");
      setPresentationId(nextPresentations[0]?.id ?? "");
      setPackageQtyInput("");
      setMonth(today);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, isOpen]);

  const helperMessages = useMemo(() => {
    if (!stockTarget) return [] as string[];

    const messages: string[] = [];

    switch (stockTarget.helperKind) {
      case "presentation":
        messages.push(
          t("stock.common.help.presentationBase", {
            unit: stockTarget.unitLabel,
          }),
        );
        break;
      case "variant_child":
        messages.push(t("stock.common.help.variantChildOnly"));
        break;
      case "variant_parent":
        messages.push(t("stock.common.help.variantParentOwn"));
        break;
      case "bulk":
        messages.push(
          t("stock.common.help.bulkExactUnit", {
            unit: stockTarget.unitLabel,
          }),
        );
        if (stockTarget.stockUnitFactor !== 1) {
          messages.push(
            t("stock.common.help.bulkFactor", {
              factor: formatStockQuantity(stockTarget.stockUnitFactor),
            }),
          );
        }
        break;
      default:
        messages.push(
          t("stock.common.help.directUnit", {
            unit: stockTarget.unitLabel,
          }),
        );
        break;
    }

    if (product?.has_expiration) {
      messages.push(t("stock.common.help.expirationRequired"));
    }

    if (actorRole === "cashier") {
      messages.push(
        t("stock.common.help.cashierMax", {
          limit: formatStockQuantity(CASHIER_STOCK_IN_LIMIT),
          unit: stockTarget.unitLabel,
        }),
      );
    }

    return messages;
  }, [actorRole, product?.has_expiration, stockTarget, t]);

  useEffect(() => {
    if (!isOpen) return;

    if (
      supportsCalculatedPresentationQty &&
      entryMode === "calculated" &&
      calculatedQtyPreview !== null
    ) {
      form.setValue("qty", calculatedQtyPreview, {
        shouldDirty: true,
        shouldValidate: form.formState.isSubmitted,
      });
      return;
    }

    if (supportsCalculatedPresentationQty && entryMode === "calculated") {
      form.setValue("qty", undefined as never, {
        shouldDirty: true,
        shouldValidate: form.formState.isSubmitted,
      });
    }
  }, [
    calculatedQtyPreview,
    entryMode,
    form,
    isOpen,
    supportsCalculatedPresentationQty,
  ]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!product) return;
    const result = await addStock({
      product,
      qty: values.qty,
      cost: values.cost ?? null,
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
            {stockTarget ? (
              <Alert>
                <IconInfoCircle />
                <AlertTitle>
                  {t("stock.common.labels.movementScope")}
                </AlertTitle>
                <AlertDescription>
                  <div className="space-y-2">
                    {helperMessages.map((message) => (
                      <p key={message}>{message}</p>
                    ))}
                    {currentStockLabel ? (
                      <div className="pt-1">
                        <Badge variant="outline">
                          {t("stock.common.labels.currentStock", {
                            value: currentStockLabel,
                          })}
                        </Badge>
                      </div>
                    ) : null}
                  </div>
                </AlertDescription>
              </Alert>
            ) : null}

            {product && !product.tracks_inventory ? (
              <Alert variant="destructive">
                <IconAlertCircle />
                <AlertTitle>{t("stock.common.errors.noInventory")}</AlertTitle>
                <AlertDescription>
                  {t("stock.common.help.noInventory")}
                </AlertDescription>
              </Alert>
            ) : null}

            <div className="flex flex-col gap-4">
              {supportsCalculatedPresentationQty ? (
                <div className="space-y-2">
                  <FormLabel>
                    {t("stock.common.presentationCalculator.entryModeLabel")}
                  </FormLabel>
                  <Select
                    value={entryMode}
                    onValueChange={(value) =>
                      setEntryMode(value as StockEntryMode)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unit">
                        {t("stock.common.presentationCalculator.modes.unit")}
                      </SelectItem>
                      <SelectItem value="calculated">
                        {t(
                          "stock.common.presentationCalculator.modes.calculated",
                        )}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {entryMode === "unit"
                      ? t("stock.common.help.presentationBase", {
                          unit:
                            stockTarget?.unitLabel ??
                            t("stock.common.labels.defaultUnit"),
                        })
                      : t(
                          "stock.common.presentationCalculator.calculatedHelp",
                        )}
                  </p>
                </div>
              ) : null}
              <FormField
                control={form.control}
                name="qty"
                render={({ field }) => (
                  <FormItem>
                    {!(supportsCalculatedPresentationQty &&
                    entryMode === "calculated") ? (
                      <FormLabel className="gap-1">
                        {hideUnitLabelInDirectInput
                          ? t("stockIn.fields.quantity")
                          : t("stockIn.fields.quantityWithUnit", {
                              unit:
                                stockTarget?.unitLabel ??
                                t("stock.common.labels.defaultUnit"),
                            })}
                        <span className="text-destructive">*</span>
                      </FormLabel>
                    ) : null}
                    <input
                      type="hidden"
                      name={field.name}
                      ref={field.ref}
                      value={
                        typeof field.value === "number" ? String(field.value) : ""
                      }
                      readOnly
                    />
                    {supportsCalculatedPresentationQty &&
                    entryMode === "calculated" ? (
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <FormLabel>
                            {t(
                              "stock.common.presentationCalculator.presentationLabel",
                            )}
                          </FormLabel>
                          <Select
                            value={selectedPresentation?.id ?? ""}
                            onValueChange={(value) => {
                              setPresentationId(value);
                              field.onBlur();
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue
                                placeholder={t(
                                  "stock.common.presentationCalculator.presentationPlaceholder",
                                )}
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {activePresentations.map((presentation) => (
                                <SelectItem
                                  key={presentation.id}
                                  value={presentation.id}
                                >
                                  {presentation.name} ·{" "}
                                  {formatStockQuantity(
                                    presentation.unit_factor,
                                    currencyConfig.locale,
                                  )}{" "}
                                  {stockTarget?.unitLabel ??
                                    t("stock.common.labels.defaultUnit")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <FormLabel>
                            {t(
                              "stock.common.presentationCalculator.packageCountLabel",
                            )}
                          </FormLabel>
                          <FormControl>
                            <Input
                              value={packageQtyInput}
                              inputMode="numeric"
                              placeholder={t(
                                "stock.common.presentationCalculator.packageCountPlaceholder",
                              )}
                              required
                              disabled={!product?.tracks_inventory}
                              aria-invalid={!!form.formState.errors.qty}
                              onChange={(event) => {
                                const nextValue = event.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, MAX_QTY_DIGITS);
                                setPackageQtyInput(nextValue);
                              }}
                              onBlur={field.onBlur}
                            />
                          </FormControl>
                        </div>

                        {selectedPresentation ? (
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline">
                              {t(
                                "stock.common.presentationCalculator.unitsPerPresentation",
                                {
                                  value: `${formatStockQuantity(
                                    selectedPresentation.unit_factor,
                                    currencyConfig.locale,
                                  )} ${
                                    stockTarget?.unitLabel ??
                                    t("stock.common.labels.defaultUnit")
                                  }`,
                                },
                              )}
                            </Badge>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <FormControl>
                        <InputGroup>
                          {!hideUnitLabelInDirectInput ? (
                            <InputGroupAddon>
                              <InputGroupText>
                                {stockTarget?.unitLabel ??
                                  t("stock.common.labels.defaultUnit")}
                              </InputGroupText>
                            </InputGroupAddon>
                          ) : null}
                          <InputGroupInput
                            value={rawQtyInput}
                            inputMode={
                              stockTarget?.measureUnitCode === "unit"
                                ? "numeric"
                                : "decimal"
                            }
                            placeholder="0"
                            required
                            disabled={!product?.tracks_inventory}
                            aria-invalid={!!form.formState.errors.qty}
                            onChange={(event) => {
                              const nextValue = event.target.value;
                              const compact = nextValue.replace(/\s+/g, "");
                              if (!/^[\d.,]*$/.test(compact)) return;

                              const digitCount = compact.replace(/\D/g, "").length;
                              if (digitCount > MAX_QTY_DIGITS) return;

                              const formattedValue = formatStockQuantityInput(
                                nextValue,
                                {
                                  decimalSeparator: currencyConfig.decimalSeparator,
                                  thousandSeparator:
                                    currencyConfig.thousandSeparator,
                                  maxDecimals: MAX_STOCK_QTY_DECIMALS,
                                  measureUnitCode: stockTarget?.measureUnitCode,
                                  explicitDecimal: hasExplicitDecimalInput,
                                },
                              );

                              const parsed = parseStockQuantityInput(
                                formattedValue,
                                {
                                  quantityStep: stockTarget?.quantityStep ?? 1,
                                  allowScaledIntegerShortcut: false,
                                  measureUnitCode: stockTarget?.measureUnitCode,
                                  decimalSeparator: currencyConfig.decimalSeparator,
                                  thousandSeparator:
                                    currencyConfig.thousandSeparator,
                                  explicitDecimal: hasExplicitDecimalInput,
                                },
                              );

                              setRawQtyInput(formattedValue);
                              if (
                                hasExplicitDecimalInput &&
                                !formattedValue.includes(
                                  currencyConfig.decimalSeparator,
                                )
                              ) {
                                setHasExplicitDecimalInput(false);
                              }
                              field.onChange(parsed ?? "");
                            }}
                            onKeyDown={(event) => {
                              if (
                                event.key === currencyConfig.decimalSeparator ||
                                event.key === "." ||
                                event.key === ","
                              ) {
                                setHasExplicitDecimalInput(true);
                              }
                            }}
                            onBlur={field.onBlur}
                          />
                        </InputGroup>
                      </FormControl>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {supportsCalculatedPresentationQty &&
                      entryMode === "calculated"
                        ? t(
                            "stock.common.presentationCalculator.packageCountHelp",
                          )
                        : stockTarget?.helperKind === "bulk"
                        ? t(
                            `stock.common.help.bulkExamples.${stockTarget.measureUnitCode}`,
                            {
                              example: formatStockQuantity(
                                Number(
                                  getStockQuantityInputExample(
                                    stockTarget.measureUnitCode,
                                  ),
                                ),
                                currencyConfig.locale,
                              ),
                            },
                          )
                        : stockTarget?.measureUnitCode === "unit"
                          ? t("stock.common.help.wholeUnits", {
                              unit:
                                stockTarget?.unitLabel ??
                                t("stock.common.labels.defaultUnit"),
                            })
                        : t("stock.common.help.precision", {
                            count: MAX_STOCK_QTY_DECIMALS,
                            unit:
                              stockTarget?.unitLabel ??
                              t("stock.common.labels.defaultUnit"),
                          })}
                    </p>
                    {(supportsCalculatedPresentationQty &&
                      entryMode === "calculated"
                      ? calculatedQtyPreview
                      : parsedQtyPreview) !== null ? (
                      <p className="text-xs font-medium text-primary">
                        {t("stock.common.labels.quantityPreview", {
                          value: `${formatStockQuantity(
                            (supportsCalculatedPresentationQty &&
                            entryMode === "calculated"
                              ? calculatedQtyPreview
                              : parsedQtyPreview) ?? 0,
                            currencyConfig.locale,
                          )} ${
                            stockTarget?.unitLabel ??
                            t("stock.common.labels.defaultUnit")
                          }`,
                        })}
                      </p>
                    ) : null}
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
                    onChange={(value) => field.onChange(value ?? null)}
                    placeholder="0"
                    required={false}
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
              <Button
                type="submit"
                disabled={isPending || !product?.tracks_inventory}
                className="flex-1"
              >
                {isPending ? t("actions.processing") : t("actions.confirm")}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
