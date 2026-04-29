"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { zodResolver } from "@hookform/resolvers/zod";
import { CurrencyField } from "@features/pos";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import {
  hasOptionalPriceValue,
  OptionalPriceSection,
} from "./optional-price-section";
import { useFocusFirstFormError } from "@/lib/forms/use-focus-first-form-error";

function toNumberOrNull(value: unknown) {
  if (value === "" || value === undefined || value === null) return null;
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function buildPresentationDraftId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `presentation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const optionalCurrencySchema = z.preprocess(
  (value) => toNumberOrNull(value),
  z.number().nullable(),
);

function buildSchema(t: (key: string, options?: Record<string, unknown>) => string) {
  const requiredCurrencySchema = z.preprocess(
    (value) => toNumberOrNull(value),
    z.number({
      required_error: t("form.errors.priceRequired"),
      invalid_type_error: t("form.errors.priceRequired"),
    }),
  );

  const requiredUnitFactorSchema = z.preprocess(
    (value) => toNumberOrNull(value),
    z.number({
      required_error: t("form.errors.unitFactorRequired"),
      invalid_type_error: t("form.errors.unitFactorRequired"),
    }),
  );

  return z.object({
    name: z.string().min(2, t("form.errors.nameRequired")),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    price: requiredCurrencySchema,
    secondary_price: optionalCurrencySchema,
    tertiary_price: optionalCurrencySchema,
    unit_factor: requiredUnitFactorSchema,
  });
}

type Schema = ReturnType<typeof buildSchema>;
type FormValues = z.input<Schema>;
type SubmitValues = z.output<Schema>;

export interface PresentationDraft {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  price: number | string;
  secondary_price: number | string | null;
  tertiary_price: number | string | null;
  unit_factor: number | string;
}

export function createEmptyPresentationDraft(): PresentationDraft {
  return {
    id: buildPresentationDraftId(),
    name: "",
    sku: "",
    barcode: "",
    price: "",
    secondary_price: null,
    tertiary_price: null,
    unit_factor: "",
  };
}

function toFormValues(presentation: PresentationDraft): FormValues {
  return {
    name: presentation.name,
    sku: presentation.sku,
    barcode: presentation.barcode,
    price: presentation.price,
    secondary_price: presentation.secondary_price,
    tertiary_price: presentation.tertiary_price,
    unit_factor: presentation.unit_factor,
  };
}

export function PresentationDraftSheet({
  isOpen,
  onClose,
  onSave,
  initialPresentation,
  storeCountry,
  inventoryUnitLabel,
  parentProductName,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (presentation: PresentationDraft) => void;
  initialPresentation: PresentationDraft | null;
  storeCountry: string;
  inventoryUnitLabel: string;
  parentProductName: string;
}) {
  const { t } = useTranslation("app-store-products");
  const schema = buildSchema(t);
  const countryConfig =
    POS_COUNTRY_CONFIG[storeCountry] ?? POS_COUNTRY_CONFIG.US;
  const [showSecondaryPrice, setShowSecondaryPrice] = useState(false);
  const [showTertiaryPrice, setShowTertiaryPrice] = useState(false);

  const form = useForm<FormValues, any, SubmitValues>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: toFormValues(
      initialPresentation ?? createEmptyPresentationDraft(),
    ),
  });
  const { formRef, focusFirstError } = useFocusFirstFormError(form);

  useEffect(() => {
    if (!isOpen) return;

    const nextPresentation =
      initialPresentation ?? createEmptyPresentationDraft();
    form.reset(toFormValues(nextPresentation));
    setShowSecondaryPrice(
      hasOptionalPriceValue(nextPresentation.secondary_price),
    );
    setShowTertiaryPrice(hasOptionalPriceValue(nextPresentation.tertiary_price));
  }, [form, initialPresentation, isOpen]);

  function removeSecondaryPrice() {
    form.setValue("secondary_price", null, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("tertiary_price", null, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setShowSecondaryPrice(false);
    setShowTertiaryPrice(false);
  }

  function removeTertiaryPrice() {
    form.setValue("tertiary_price", null, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setShowTertiaryPrice(false);
  }

  function onSubmit(values: SubmitValues) {
    const basePresentation =
      initialPresentation ?? createEmptyPresentationDraft();

    onSave({
      ...basePresentation,
      name: values.name.trim(),
      sku: values.sku?.trim() ?? "",
      barcode: values.barcode?.trim() ?? "",
      price: toNumberOrNull(values.price) ?? "",
      secondary_price: toNumberOrNull(values.secondary_price),
      tertiary_price: toNumberOrNull(values.tertiary_price),
      unit_factor: toNumberOrNull(values.unit_factor) ?? "",
    });

    onClose();
  }

  const secondaryPriceVisible =
    showSecondaryPrice || hasOptionalPriceValue(form.watch("secondary_price"));
  const tertiaryPriceVisible =
    showTertiaryPrice || hasOptionalPriceValue(form.watch("tertiary_price"));

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="flex h-dvh max-w-100! flex-col gap-0 p-0"
      >
        <SheetHeader>
          <SheetTitle>
            {initialPresentation ? t("form.presentation.editTitle") : t("form.presentation.newTitle")}
          </SheetTitle>
          <SheetDescription>
            {inventoryUnitLabel.trim()
              ? t("form.presentation.description", {
                  product: parentProductName.trim() || t("form.presentation.thisProduct"),
                  unit: inventoryUnitLabel.trim(),
                })
              : t("form.presentation.descriptionNoUnit", {
                  product: parentProductName.trim() || t("form.presentation.thisProduct"),
                })}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 pb-6">
          <Form {...form}>
            <form
              ref={formRef}
              onSubmit={form.handleSubmit(onSubmit, focusFirstError)}
              noValidate
              className="space-y-8 pt-6"
            >
              <FieldSet className="gap-4 rounded-xl border p-4">
                <Field>
                  <FieldContent>
                    <FieldTitle>{t("form.sections.basicData")}</FieldTitle>
                    <FieldDescription>
                      {t("form.presentation.basicDataDescription")}
                    </FieldDescription>
                  </FieldContent>
                </Field>

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="gap-1">
                        {t("form.presentation.nameLabel")}
                        <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder={t("form.presentation.namePlaceholder")} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="unit_factor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="gap-1">
                        {t("form.presentation.unitsContained")}
                        <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          value={typeof field.value === "string" || typeof field.value === "number" ? field.value : ""}
                          type="number"
                          min="1"
                          step="1"
                          placeholder={t("form.packaged.unitFactorPlaceholder")}
                          onChange={(event) => field.onChange(event.target.value)}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FieldDescription>
                        {t("form.presentation.unitFactorDescription")}
                      </FieldDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("form.fields.sku")}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value ?? ""}
                            placeholder={t("form.fields.optional")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="barcode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("form.fields.barcode")}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value ?? ""}
                            placeholder={t("form.fields.scanOrType")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </FieldSet>

              <FieldSet className="gap-4 rounded-xl border p-4">
                <Field>
                  <FieldContent>
                    <FieldTitle>{t("form.sections.prices")}</FieldTitle>
                    <FieldDescription>
                      {t("form.presentation.pricesDescription")}
                    </FieldDescription>
                  </FieldContent>
                </Field>

                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="gap-1">
                        {t("form.fields.price")}
                        <span className="text-destructive">*</span>
                      </FormLabel>
                      <CurrencyField
                        label={t("form.fields.price")}
                        hasForm={false}
                        value={
                          typeof field.value === "number" ? field.value : null
                        }
                        config={countryConfig}
                        onChange={field.onChange}
                        name={field.name}
                        onBlur={field.onBlur}
                        inputRef={field.ref}
                      />
                      <FieldDescription>
                        {t("form.presentation.salePriceDescription")}
                      </FieldDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <OptionalPriceSection
                    visible={secondaryPriceVisible}
                    addLabel={t("form.actions.addSecondPrice")}
                    onAdd={() => setShowSecondaryPrice(true)}
                    onRemove={removeSecondaryPrice}
                  >
                    <FormField
                      control={form.control}
                      name="secondary_price"
                      render={({ field }) => (
                        <CurrencyField
                          label={t("form.fields.price2")}
                          hasForm={false}
                          value={
                            typeof field.value === "number" ? field.value : null
                          }
                          config={countryConfig}
                          onChange={field.onChange}
                          name={field.name}
                          onBlur={field.onBlur}
                          inputRef={field.ref}
                        />
                      )}
                    />
                  </OptionalPriceSection>

                  {secondaryPriceVisible ? (
                    <OptionalPriceSection
                      visible={tertiaryPriceVisible}
                      addLabel={t("form.actions.addThirdPrice")}
                      onAdd={() => setShowTertiaryPrice(true)}
                      onRemove={removeTertiaryPrice}
                    >
                      <FormField
                        control={form.control}
                        name="tertiary_price"
                        render={({ field }) => (
                          <CurrencyField
                            label={t("form.fields.price3")}
                            hasForm={false}
                            value={
                              typeof field.value === "number"
                                ? field.value
                                : null
                            }
                            config={countryConfig}
                            onChange={field.onChange}
                            name={field.name}
                            onBlur={field.onBlur}
                            inputRef={field.ref}
                          />
                        )}
                      />
                    </OptionalPriceSection>
                  ) : null}
                </div>
              </FieldSet>

              <div className="flex w-full justify-between gap-5">
                <Button type="button" variant="secondary" onClick={onClose}>
                  {t("actions.cancel")}
                </Button>
                <Button type="submit">
                  {initialPresentation ? t("actions.saveChanges") : t("form.presentation.save")}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
