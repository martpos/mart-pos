"use client";

import { ImageCropModal } from "@/components/common/image-crop-modal";
import { ImageUploader } from "@/components/common/image-uploader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldSet,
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CurrencyField } from "@features/pos";
import {
  ProductTaxFields,
  useUpdateBulkProduct,
  useMeasureUnits,
} from "@features/inventory";
import { type Product } from "@features/inventory";
import { usePOSSession, getRolePermissionPolicy } from "@features/pos";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import {
  getDefaultProductTaxUiState,
  mapProductTaxRecordToUiState,
  mapProductTaxUiStateToPayload,
  validateProductTaxUiState,
} from "@/lib/product-tax/product-tax";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useStore } from "@features/stores";
import {
  hasOptionalPriceValue,
  OptionalPriceSection,
} from "./optional-price-section";
import { useFocusFirstFormError } from "@/lib/forms/use-focus-first-form-error";


function toNum(v: unknown) {
  if (v === "" || v === undefined || v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function buildRequiredCostSchema(t: (key: string, options?: Record<string, unknown>) => string) {
  return z.preprocess(
    (value) => toNum(value),
    z.number({
      required_error: t("form.errors.costRequired"),
      invalid_type_error: t("form.errors.costRequired"),
    }),
  );
}

export function EditBulkProductSheet({
  product,
  isOpen,
  onClose,
}: {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation("app-store-products");
  const { updateBulkProduct, isUpdating } = useUpdateBulkProduct();
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const activeStoreCountry = useStore((s) => s.activeStore?.country);
  const countryConfig = POS_COUNTRY_CONFIG[activeStoreCountry ?? "CO"] ?? POS_COUNTRY_CONFIG.US;
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [imageWasRemoved, setImageWasRemoved] = useState(false);
  const [showSecondaryPrice, setShowSecondaryPrice] = useState(false);
  const [showTertiaryPrice, setShowTertiaryPrice] = useState(false);

  const schema = z
    .object({
      name: z.string().min(2, t("form.errors.nameRequired")),
      description: z.string().optional(),
      sku: z.string().optional(),
      barcode: z.string().optional(),
      price: z.preprocess(
        (value) => toNum(value),
        z.number({
          required_error: t("form.errors.priceRequired"),
          invalid_type_error: t("form.errors.priceRequired"),
        }),
      ),
      secondary_price: z.union([z.number(), z.string()]).optional(),
      tertiary_price: z.union([z.number(), z.string()]).optional(),
      cost_price: buildRequiredCostSchema(t),
      tax_option_id: z.string().trim().min(1, t("form.taxUi.errors.selectionRequired")),
      tax_rate_manual: z.string().optional(),
      inventory_unit_label: z.string().trim().min(1, t("form.errors.inventoryUnitRequired")),
      quantity_step: z.union([z.number(), z.string()]).optional(),
      min_quantity: z.union([z.number(), z.string()]).optional(),
      stock_unit_factor: z.union([z.number(), z.string()]).optional(),
      allows_fraction: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const taxValidation = validateProductTaxUiState(
        activeStoreCountry ?? "CO",
        {
          taxOptionId: values.tax_option_id ?? "",
          taxRateManual: values.tax_rate_manual ?? "",
        },
        t,
      );

      if (!taxValidation.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [taxValidation.field],
          message: t(`form.taxUi.errors.${taxValidation.errorKey}`),
        });
      }

      if (toNum(values.quantity_step) === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["quantity_step"],
          message: t("form.errors.quantityStepRequired"),
        });
      }

      if (toNum(values.min_quantity) === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["min_quantity"],
          message: t("form.errors.minQuantityRequired"),
        });
      }
    });

  type FormValues = z.input<typeof schema>;
  type SubmitValues = z.output<typeof schema>;

  const form = useForm<FormValues, any, SubmitValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      sku: "",
      barcode: "",
      price: 0,
      secondary_price: "",
      tertiary_price: "",
      cost_price: 0,
      tax_option_id: getDefaultProductTaxUiState().taxOptionId,
      tax_rate_manual: getDefaultProductTaxUiState().taxRateManual,
      inventory_unit_label: "kg",
      quantity_step: 0.001,
      min_quantity: 0.001,
      stock_unit_factor: 1,
      allows_fraction: true,
    },
  });
  const { formRef, focusField, focusFirstError } = useFocusFirstFormError(form);

  const { units: bulkUnitOptions } = useMeasureUnits(activeStoreCountry ?? "CO");
  const selectedUnit = form.watch("inventory_unit_label");

  useEffect(() => {
    if (product && isOpen) {
      const taxUiState = mapProductTaxRecordToUiState(activeStoreCountry, product);
      setImageFile(null);
      setImagePreview(product.image_url || null);
      setImageWasRemoved(false);
      form.reset({
        name: product.name,
        description: product.description ?? "",
        sku: product.sku ?? "",
        barcode: product.barcode ?? "",
        price: product.price,
        secondary_price: product.secondary_price ?? "",
        tertiary_price: product.tertiary_price ?? "",
        cost_price: product.cost_price ?? 0,
        tax_option_id: taxUiState.taxOptionId,
        tax_rate_manual: taxUiState.taxRateManual,
        inventory_unit_label:
          product.bulk_config?.measure_unit_code ||
          product.inventory_unit_label ||
          "kg",
        quantity_step: product.bulk_config?.quantity_step ?? 0.001,
        min_quantity: product.bulk_config?.min_quantity ?? 0.001,
        stock_unit_factor: product.bulk_config?.stock_unit_factor ?? 1,
        allows_fraction: product.bulk_config?.allows_fraction ?? true,
      });
      setShowSecondaryPrice(hasOptionalPriceValue(product.secondary_price));
      setShowTertiaryPrice(hasOptionalPriceValue(product.tertiary_price));
    }
  }, [product, isOpen, form, activeStoreCountry]);

  const secondaryPriceVisible =
    showSecondaryPrice || hasOptionalPriceValue(form.watch("secondary_price"));
  const tertiaryPriceVisible =
    showTertiaryPrice || hasOptionalPriceValue(form.watch("tertiary_price"));

  function removeSecondaryPrice() {
    form.setValue("secondary_price", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("tertiary_price", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setShowSecondaryPrice(false);
    setShowTertiaryPrice(false);
  }

  function removeTertiaryPrice() {
    form.setValue("tertiary_price", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setShowTertiaryPrice(false);
  }

  async function onSubmit(values: SubmitValues) {
    if (!product) return;

    const fiscalPayload = mapProductTaxUiStateToPayload(
      activeStoreCountry ?? "CO",
      { taxOptionId: values.tax_option_id ?? "", taxRateManual: values.tax_rate_manual ?? "" },
      t,
    );

    if (!fiscalPayload.success) {
      form.setError(fiscalPayload.field as any, {
        message: t(`form.taxUi.errors.${fiscalPayload.errorKey}`),
      });
      focusField(fiscalPayload.field);
      return;
    }

    const matched = bulkUnitOptions.find((o) => o.value === values.inventory_unit_label);

    onClose();
    const result = await updateBulkProduct(product.id, {
      name: values.name,
      description: values.description?.trim() || null,
      sku: values.sku || null,
      barcode: values.barcode || null,
      price: toNum(values.price) ?? 0,
      secondary_price: toNum(values.secondary_price),
      tertiary_price: toNum(values.tertiary_price),
      cost_price: toNum(values.cost_price),
      inventory_unit_label: values.inventory_unit_label ?? "",
      measure_unit_code: matched?.measureUnitCode ?? "unit",
      quantity_step: toNum(values.quantity_step) ?? 0.001,
      min_quantity: toNum(values.min_quantity) ?? 0.001,
      stock_unit_factor: toNum(values.stock_unit_factor) ?? 1,
      allows_fraction: values.allows_fraction,
      ...fiscalPayload.payload,
    }, imageFile, imageWasRemoved);

    if (result.success) toast.success(t("form.messages.updated"));
    else toast.error(`Error: ${result.error}`);
  }

  return (
    <>
      <ImageCropModal
        open={cropOpen}
        imageSrc={rawImage}
        size={512}
        onClose={() => {
          setCropOpen(false);
          setRawImage(null);
        }}
        onConfirm={(file) => {
          setImageFile(file);
          const url = URL.createObjectURL(file);
          setImagePreview(url);
          setCropOpen(false);
          setRawImage(null);
          setImageWasRemoved(false);
        }}
      />
      <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="flex h-dvh max-w-125! flex-col gap-0 p-0">
        <SheetHeader>
          <SheetTitle>{t("form.bulk.editTitle")}</SheetTitle>
          <SheetDescription>{product?.name ?? "—"}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 pb-6">
          <Form {...form}>
            <form
              ref={formRef}
              onSubmit={form.handleSubmit(onSubmit, focusFirstError)}
              noValidate
              className="space-y-8 pt-6"
            >
              <FieldSet>
                <h3 className="text-sm font-semibold">{t("form.sections.basicData")}</h3>
                <FieldGroup>
                  <FormItem>
                    <FormControl>
                      <div className="flex items-center gap-4">
                        <ImageUploader
                          previewUrl={imagePreview}
                          maxSizeMB={3}
                          onRemove={() => {
                            setImageFile(null);
                            setImagePreview(null);
                            setImageWasRemoved(true);
                          }}
                          onFileSelect={(file) => {
                            if (!file) return;
                            const url = URL.createObjectURL(file);
                            setRawImage(url);
                            setCropOpen(true);
                            setImageWasRemoved(false);
                          }}
                        />
                      </div>
                    </FormControl>
                  </FormItem>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="gap-1">
                          {t("form.fields.name")}
                          <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input {...field} placeholder={t("form.bulk.namePlaceholder")} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("form.fields.description")}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={t("form.bulk.descriptionPlaceholder")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="sku"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("form.fields.sku")}</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder={t("form.fields.skuAutoGenerated")} />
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
                            <Input {...field} placeholder={t("form.fields.scanOrType")} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="gap-1">
                          {t("form.fields.salePrice")}
                          <span className="text-destructive">*</span>
                        </FormLabel>
                        <CurrencyField
                          label={t("form.fields.salePrice")}
                          config={countryConfig}
                          hasForm={false}
                          value={toNum(field.value)}
                          onChange={(v) => field.onChange(v ?? "")}
                          name={field.name}
                          onBlur={field.onBlur}
                          inputRef={field.ref}
                          placeholder="0"
                        />
                        <FieldDescription>
                          {t("form.bulk.priceDescription", { unit: selectedUnit || t("stock.common.labels.defaultUnit") })}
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
                          <FormItem>
                            <FormLabel>{t("form.fields.price2")}</FormLabel>
                            <CurrencyField
                              label={t("form.fields.price2")}
                              config={countryConfig}
                              hasForm={false}
                              value={toNum(field.value)}
                              onChange={(v) => field.onChange(v ?? "")}
                              name={field.name}
                              onBlur={field.onBlur}
                              inputRef={field.ref}
                              placeholder="0"
                            />
                            <FormMessage />
                          </FormItem>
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
                            <FormItem>
                              <FormLabel>{t("form.fields.price3")}</FormLabel>
                              <CurrencyField
                                label={t("form.fields.price3")}
                                config={countryConfig}
                                hasForm={false}
                                value={toNum(field.value)}
                                onChange={(v) => field.onChange(v ?? "")}
                                name={field.name}
                                onBlur={field.onBlur}
                                inputRef={field.ref}
                                placeholder="0"
                              />
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </OptionalPriceSection>
                    ) : null}
                  </div>

                  {productPermissions.viewCost && (
                    <FormField
                      control={form.control}
                      name="cost_price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="gap-1">
                            {t("form.fields.cost")}
                            <span className="text-destructive">*</span>
                          </FormLabel>
                          <CurrencyField
                            label={t("form.fields.cost")}
                            config={countryConfig}
                            hasForm={false}
                            value={toNum(field.value)}
                            onChange={(v) => field.onChange(v ?? "")}
                            name={field.name}
                            onBlur={field.onBlur}
                            inputRef={field.ref}
                            placeholder="0"
                          />
                          <FieldDescription>{t("form.bulk.costDescription")}</FieldDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <ProductTaxFields
                    control={form.control}
                    setValue={form.setValue}
                    setFocus={form.setFocus}
                    clearErrors={form.clearErrors}
                    country={activeStoreCountry ?? "CO"}
                    t={t}
                    optionFieldName="tax_option_id"
                    manualRateFieldName="tax_rate_manual"
                  />
                </FieldGroup>
              </FieldSet>

              <FieldSet>
                <h3 className="text-sm font-semibold">{t("form.bulk.configTitle")}</h3>
                <FieldGroup>
                  <FormField
                    control={form.control}
                    name="inventory_unit_label"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="gap-1">
                          {t("form.bulk.saleUnit")}
                          <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger data-field-path={field.name}>
                              <SelectValue placeholder={t("form.bulk.saleUnitPlaceholder")} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {bulkUnitOptions.map((o) => (
                                  <SelectItem key={o.value} value={o.value}>
                                    {o.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FieldDescription>{t("form.bulk.inventoryUnitDescription")}</FieldDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="quantity_step"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="gap-1">
                            {t("form.bulk.minIncrement")}
                            <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <div className="flex">
                              <div className="flex shrink-0 items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">
                                {selectedUnit || "u"}
                              </div>
                              <Input
                                {...field}
                                type="number"
                                min="0.001"
                                step="0.001"
                                placeholder="0.125"
                                className="rounded-l-none"
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                            </div>
                          </FormControl>
                          <FieldDescription>
                            {t("form.bulk.minIncrementDescription")}
                          </FieldDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="min_quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="gap-1">
                            {t("form.bulk.minQuantity")}
                            <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <div className="flex">
                              <div className="flex shrink-0 items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">
                                {selectedUnit || "u"}
                              </div>
                              <Input
                                {...field}
                                type="number"
                                min="0.001"
                                step="0.001"
                                placeholder="0.5"
                                className="rounded-l-none"
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                            </div>
                          </FormControl>
                          <FieldDescription>{t("form.bulk.minQuantityDescription")}</FieldDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="stock_unit_factor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("form.bulk.stockFactor")}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            min="0.001"
                            step="0.001"
                            placeholder="1"
                            onChange={(e) => field.onChange(e.target.value)}
                          />
                        </FormControl>
                        <FieldDescription>
                          {t("form.bulk.stockFactorDescription")}
                        </FieldDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                    <FormField
                      control={form.control}
                      name="allows_fraction"
                      render={({ field }) => (
                        <FormItem className="rounded-lg border p-4">
                          <Field orientation="horizontal" className="items-start gap-3">
                            <FormControl>
                              <Checkbox
                                checked={Boolean(field.value)}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <FieldContent>
                              <FormLabel>{t("form.bulk.allowFractions")}</FormLabel>
                              <FieldDescription className="text-xs">
                                {t("form.bulk.allowFractionsDescription")}
                              </FieldDescription>
                            </FieldContent>
                          </Field>
                        </FormItem>
                      )}
                    />
                </FieldGroup>
              </FieldSet>

              <div className="flex items-center justify-end gap-2 pb-4">
                <Button type="button" variant="outline" onClick={onClose}>
                  {t("actions.cancel")}
                </Button>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? t("actions.saving") : t("actions.saveChanges")}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
    </>
  );
}
