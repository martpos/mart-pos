"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import {
  MAX_STOCK_QTY_DECIMALS,
  type BatchWithStock,
  Product,
  ProductPresentation,
  formatStockQuantity,
  formatStockQuantityInput,
  getStockQuantityInputExample,
  normalizeStockQuantity,
  parseStockQuantityInput,
  resolveStockMovementTarget,
  useRemoveStock,
} from "@features/inventory";
import { useStore, useStoreDateFormatter } from "@features/stores";
import { useTranslation } from "react-i18next";
import { IconAlertCircle, IconInfoCircle } from "@tabler/icons-react";

const formSchema = z.object({
  qty: z.coerce.number().positive(),
  reason: z.string().trim().max(120).optional().or(z.literal("")),
  batchId: z.string().optional(),
});
const MAX_QTY_DIGITS = 12;
type StockEntryMode = "unit" | "calculated";

type BatchOption = BatchWithStock;

interface RemoveStockSheetProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function RemoveStockSheet({
  product,
  isOpen,
  onClose,
}: RemoveStockSheetProps) {
  const { t } = useTranslation("app-store-products");
  const { formatDateOnly } = useStoreDateFormatter();
  const { removeStock, fetchBatches, isPending } = useRemoveStock();
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const activeStoreTimezone = useStore((state) => state.activeStore?.timezone);
  const currencyConfig =
    POS_COUNTRY_CONFIG[activeStoreCountry ?? "CO"] ?? POS_COUNTRY_CONFIG.CO;
  const [batches, setBatches] = useState<BatchOption[]>([]);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [rawQtyInput, setRawQtyInput] = useState("");
  const [hasExplicitDecimalInput, setHasExplicitDecimalInput] = useState(false);
  const [entryMode, setEntryMode] = useState<StockEntryMode>("unit");
  const [presentationId, setPresentationId] = useState("");
  const [packageQtyInput, setPackageQtyInput] = useState("");

  const stockTarget = useMemo(
    () => (product ? resolveStockMovementTarget(product) : null),
    [product],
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

  const normalizeDateOnlyInput = (value: string | null | undefined) => {
    const text = String(value ?? "").trim();
    if (!text) return null;

    const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const [, year, month, day] = match;
      return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), 12));
    }

    return value;
  };

  const formatBatchDate = (value: string | null | undefined) =>
    formatDateOnly(normalizeDateOnlyInput(value), {
      month: "long",
      day: "2-digit",
      year: "numeric",
    });

  const formatBatchDateShort = (value: string | null | undefined) =>
    formatDateOnly(normalizeDateOnlyInput(value), {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

  const getStoreDayKey = (value: string | Date) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat("en-CA", {
      timeZone: activeStoreTimezone ?? "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  const isBatchExpired = (value: string | null | undefined) => {
    const batchDay = getStoreDayKey(normalizeDateOnlyInput(value) ?? "");
    const today = getStoreDayKey(new Date());
    if (!batchDay || !today) return false;
    return batchDay < today;
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(
      formSchema.superRefine((data, ctx) => {
        const normalizedQty = Number(data.qty);
        const selectedBatch = batches.find((batch) => batch.batch_id === data.batchId);
        const maxAllowedQty = selectedBatch
          ? normalizeStockQuantity(Number(selectedBatch.quantity ?? 0))
          : normalizeStockQuantity(Number(product?.on_hand ?? 0));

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

        if (product?.has_expiration && !data.batchId) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("stockOut.errors.selectBatch"),
            path: ["batchId"],
          });
        }

        if (Number.isFinite(normalizedQty) && normalizedQty > maxAllowedQty) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: selectedBatch
              ? t("stockOut.errors.qtyExceedsBatch", {
                  value: formatStockQuantity(maxAllowedQty),
                  unit:
                    stockTarget?.unitLabel ?? t("stock.common.labels.defaultUnit"),
                })
              : t("stockOut.errors.qtyExceedsStock", {
                  value: formatStockQuantity(maxAllowedQty),
                  unit:
                    stockTarget?.unitLabel ?? t("stock.common.labels.defaultUnit"),
                }),
            path: ["qty"],
          });
        }
      }),
    ),
    defaultValues: { qty: undefined, reason: "", batchId: "" },
  });

  const selectedBatchId = form.watch("batchId");
  const selectedBatch = useMemo(
    () => batches.find((batch) => batch.batch_id === selectedBatchId),
    [batches, selectedBatchId],
  );
  const maxRemovableQty = useMemo(() => {
    if (selectedBatch) return normalizeStockQuantity(Number(selectedBatch.quantity ?? 0));
    return normalizeStockQuantity(Number(product?.on_hand ?? 0));
  }, [product?.on_hand, selectedBatch]);
  const parsedQtyPreview = useMemo(
    () =>
      parseStockQuantityInput(rawQtyInput, {
        quantityStep: stockTarget?.quantityStep ?? 1,
        allowScaledIntegerShortcut: false,
        measureUnitCode: stockTarget?.measureUnitCode,
      }),
    [rawQtyInput, stockTarget?.measureUnitCode, stockTarget?.quantityStep],
  );

  useEffect(() => {
    if (product && isOpen) {
      form.reset({ qty: undefined, reason: "", batchId: "" });
      const nextPresentations = (product.presentations ?? []).filter(
        (presentation) => presentation.is_active !== false,
      );
      setRawQtyInput("");
      setHasExplicitDecimalInput(false);
      setEntryMode("unit");
      setPresentationId(nextPresentations[0]?.id ?? "");
      setPackageQtyInput("");
      if (product.has_expiration) {
        void (async () => {
          setLoadingBatches(true);

          try {
            const data = await fetchBatches(product);
            setBatches(data);
          } catch (error) {
            console.error(
              "[RemoveStockSheet] Unexpected error while loading batches",
              {
                productId: product.id,
                storeId: product.store_id,
                error,
              },
            );
            setBatches([]);
          } finally {
            setLoadingBatches(false);
          }
        })();
      } else {
        setBatches([]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, isOpen]);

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
      messages.push(t("stockOut.help.batchRequired"));
    }

    return messages;
  }, [product?.has_expiration, stockTarget, t]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!product) return;

    const result = await removeStock({
      product,
      qty: values.qty,
      reason: values.reason?.trim() || undefined,
      batchId: values.batchId,
    });

    if (result.success) onClose();
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {t("stockOut.title")}
          </SheetTitle>
          <SheetDescription>
            {t("stockOut.description")} <b>{product?.name}</b>
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5 mt-6 px-4"
          >
            {stockTarget ? (
              <Alert>
                <IconInfoCircle />
                <AlertTitle>{t("stock.common.labels.movementScope")}</AlertTitle>
                <AlertDescription>
                  <div className="space-y-2">
                    {helperMessages.map((message) => (
                      <p key={message}>{message}</p>
                    ))}
                    <div className="pt-1 flex flex-wrap gap-2">
                      <Badge variant="outline">
                        {t("stock.common.labels.currentStock", {
                          value: `${formatStockQuantity(product?.on_hand ?? 0)} ${stockTarget.unitLabel}`,
                        })}
                      </Badge>
                      {selectedBatch ? (
                        <Badge variant="outline">
                          {t("stockOut.labels.selectedBatchStock", {
                            value: `${formatStockQuantity(selectedBatch.quantity)} ${stockTarget.unitLabel}`,
                          })}
                        </Badge>
                      ) : null}
                    </div>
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

            {product?.has_expiration && (
              <FormField
                control={form.control}
                name="batchId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("stockOut.fields.selectBatch")}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full h-12 cursor-pointer transition-all hover:bg-muted/50">
                          <SelectValue
                            placeholder={t(
                              "stockOut.fields.selectBatchPlaceholder",
                            )}
                          >
                            {field.value ? (
                              (() => {
                                const selected = batches.find(
                                  (b) => b.batch_id === field.value,
                                );
                                if (!selected)
                                  return t(
                                    "stockOut.fields.selectBatchPlaceholder",
                                  );
                                return (
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm">
                                      {t("stockOut.labels.expires")} {" "}
                                      {formatBatchDate(selected.expiration_date)}
                                    </span>
                                    <span className="text-muted-foreground text-xs">
                                      •
                                    </span>
                                    <span className="text-xs text-muted-foreground">
{`${formatStockQuantity(selected.quantity)} ${stockTarget?.unitLabel ?? ""}`}
                                    </span>
                                  </div>
                                );
                              })()
                            ) : (
                              <span className="text-muted-foreground">
                                {loadingBatches
                                  ? t("stockOut.labels.loadingBatches")
                                  : t("stockOut.fields.selectBatch")}
                              </span>
                            )}
                          </SelectValue>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {batches.map((b) => (
                          <SelectItem
                            key={b.batch_id}
                            value={b.batch_id}
                            className="py-3 cursor-pointer"
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={cn(
                                  "mt-1 size-2 shrink-0 rounded-full",
                                  isBatchExpired(b.expiration_date)
                                    ? "bg-destructive animate-pulse"
                                    : "bg-blue-500",
                                )}
                              />

                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold leading-none">
                                    {formatBatchDate(b.expiration_date)}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] h-4.5 border-muted-foreground/20"
                                  >
{`${formatStockQuantity(b.quantity)} ${stockTarget?.unitLabel ?? ""} DISP.`}
                                  </Badge>
                                </div>

                                <div className="flex items-center gap-1.5 text-[11px]">
                                  <span
                                    className={cn(
                                      isBatchExpired(b.expiration_date)
                                        ? "text-destructive"
                                        : "text-muted-foreground",
                                    )}
                                  >
                                    {isBatchExpired(b.expiration_date)
                                      ? t("stockOut.labels.expiredBatch")
                                      : `${t("stockOut.labels.expiresIn")} ${formatBatchDateShort(b.expiration_date)}`}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="grid w-full gap-4">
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
                  <FormItem className="w-full">
                    {!(supportsCalculatedPresentationQty &&
                    entryMode === "calculated") ? (
                      <FormLabel className="flex justify-between w-full gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1">
                          {hideUnitLabelInDirectInput
                            ? t("stockOut.fields.quantityToRemove")
                            : t("stockOut.fields.quantityWithUnit", {
                                unit:
                                  stockTarget?.unitLabel ??
                                  t("stock.common.labels.defaultUnit"),
                              })}
                          <span className="text-destructive">*</span>
                        </span>
                        <Badge variant="outline">
                          {selectedBatch
                            ? t("stockOut.labels.batchAvailable", {
                                value: `${formatStockQuantity(selectedBatch.quantity)} ${stockTarget?.unitLabel ?? t("stock.common.labels.defaultUnit")}`,
                              })
                            : t("stockOut.labels.current", {
                                value: `${formatStockQuantity(product?.on_hand ?? 0)} ${stockTarget?.unitLabel ?? t("stock.common.labels.defaultUnit")}`,
                              })}
                        </Badge>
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
                          <FormControl className="w-full">
                            <Input
                              value={packageQtyInput}
                              className="w-full"
                              placeholder={t(
                                "stock.common.presentationCalculator.packageCountPlaceholder",
                              )}
                              inputMode="numeric"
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
                      <FormControl className="w-full">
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
                            className="w-full!"
                            placeholder="0"
                            inputMode={
                              stockTarget?.measureUnitCode === "unit"
                                ? "numeric"
                                : "decimal"
                            }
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
            </div>

            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("stockOut.fields.reason")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("stockOut.fields.reasonPlaceholder")}
                      {...field}
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    {t("stockOut.help.reasonOptional")}
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <SheetFooter className="pt-4 px-0! flex-row gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                className="flex-1 cursor-pointer"
              >
                {t("actions.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isPending || !product?.tracks_inventory}
                className="flex-1 cursor-pointer"
              >
                {isPending
                  ? t("actions.processing")
                  : t("stockOut.actions.confirm")}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
