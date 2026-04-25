"use client";

import { ImageCropModal } from "@/components/common/image-crop-modal";
import { ImageUploader } from "@/components/common/image-uploader";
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
} from "@/components/ui/input-group";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { formatMoneyDisplay } from "@/lib/finance/money";
import {
  getDefaultProductTaxUiState,
  mapProductTaxRecordToUiState,
  mapProductTaxUiStateToPayload,
  validateProductTaxUiState,
} from "@/lib/product-tax/product-tax";
import {
  ProductTaxFields,
  type Product,
  useUpdateVariantProduct,
} from "@features/inventory";
import { CurrencyField, getRolePermissionPolicy, usePOSSession } from "@features/pos";
import { useStore } from "@features/stores";
import { zodResolver } from "@hookform/resolvers/zod";
import { Barcode, Package2, Tag } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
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

function normalizeSkuInput(value: string) {
  return String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, "")
    .replace(/-+/g, "-")
    .slice(0, 24);
}

function toSkuFromName(name: string) {
  const normalized = String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9\s]+/g, " ")
    .trim();

  if (!normalized) return "";

  const parts = normalized.split(/\s+/).filter(Boolean);
  return normalizeSkuInput(parts.slice(0, 3).join("-"));
}

const requiredCostSchema = z.preprocess(
  (value) => toNumberOrNull(value),
  z.number({
    required_error: "El costo es obligatorio",
    invalid_type_error: "El costo es obligatorio",
  }),
);

function VariantCard({
  child,
  country,
}: {
  child: Product;
  country: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-background p-3">
      <div className="size-14 shrink-0 overflow-hidden rounded-md border bg-muted">
        {child.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={child.image_url}
            alt={child.name}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
            IMG
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{child.name}</p>
        <p className="text-sm text-muted-foreground">
          {formatMoneyDisplay(child.price ?? 0, country)}
        </p>
      </div>
    </div>
  );
}

export function EditVariantParentSheet({
  product,
  isOpen,
  onClose,
}: {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation("app-store-products");
  const { updateVariantProduct, isUpdating } = useUpdateVariantProduct();
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const resolvedStoreCountry = activeStoreCountry ?? "CO";
  const countryConfig =
    POS_COUNTRY_CONFIG[resolvedStoreCountry] ?? POS_COUNTRY_CONFIG.US;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [imageWasRemoved, setImageWasRemoved] = useState(false);
  const [showSecondaryPrice, setShowSecondaryPrice] = useState(false);
  const [showTertiaryPrice, setShowTertiaryPrice] = useState(false);
  const skuManualOverrideRef = useRef(false);

  const schema = z
    .object({
      name: z.string().min(2, t("form.errors.nameRequired")),
      description: z.string().optional(),
      sku: z.string().optional(),
      barcode: z.string().optional(),
      price: z.preprocess(
        (value) => toNumberOrNull(value),
        z.number({
          required_error: t("form.errors.priceRequired"),
          invalid_type_error: t("form.errors.priceRequired"),
        }),
      ),
      secondary_price: z.union([z.number(), z.string()]).nullable(),
      tertiary_price: z.union([z.number(), z.string()]).nullable(),
      cost_price: requiredCostSchema,
      inventory_unit_label: z
        .string()
        .trim()
        .min(1, t("form.errors.inventoryUnitRequired")),
      tax_option_id: z.string().trim().min(1, t("form.taxUi.errors.selectionRequired")),
      tax_rate_manual: z.string().optional(),
    })
    .superRefine((values, ctx) => {
      const taxValidation = validateProductTaxUiState(
        resolvedStoreCountry,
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
    });

  type FormValues = z.infer<typeof schema>;

  const form = useForm<any>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: "",
      description: "",
      sku: "",
      barcode: "",
      price: 0,
      secondary_price: null,
      tertiary_price: null,
      cost_price: 0,
      inventory_unit_label: "unit",
      tax_option_id: getDefaultProductTaxUiState().taxOptionId,
      tax_rate_manual: getDefaultProductTaxUiState().taxRateManual,
    },
  });
  const { formRef, focusField, focusFirstError } = useFocusFirstFormError(form);

  useEffect(() => {
    if (!product || !isOpen) return;

    const incomingSku = normalizeSkuInput(product.sku || "");
    const suggestedSku = toSkuFromName(product.name || "");
    const taxUiState = mapProductTaxRecordToUiState(resolvedStoreCountry, product);

    skuManualOverrideRef.current =
      incomingSku !== "" && incomingSku !== suggestedSku;

    setImageFile(null);
    setImagePreview(product.image_url || null);
    setImageWasRemoved(false);

    form.reset({
      name: product.name,
      description: product.description ?? "",
      sku: product.sku ?? "",
      barcode: product.barcode ?? "",
      price: product.price,
      secondary_price: product.secondary_price,
      tertiary_price: product.tertiary_price,
      cost_price: product.cost_price ?? 0,
      inventory_unit_label: product.inventory_unit_label || "unit",
      tax_option_id: taxUiState.taxOptionId,
      tax_rate_manual: taxUiState.taxRateManual,
    });
    setShowSecondaryPrice(hasOptionalPriceValue(product.secondary_price));
    setShowTertiaryPrice(hasOptionalPriceValue(product.tertiary_price));
  }, [form, isOpen, product, resolvedStoreCountry]);

  const secondaryPriceVisible =
    showSecondaryPrice || hasOptionalPriceValue(form.watch("secondary_price"));
  const tertiaryPriceVisible =
    showTertiaryPrice || hasOptionalPriceValue(form.watch("tertiary_price"));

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

  const variantChildren = useMemo(
    () => (product?.variant_children ?? []).filter((child) => !child.is_deleted),
    [product],
  );

  async function onSubmit(values: FormValues) {
    if (!product) return;

    if (!productPermissions.update) {
      toast.error(t("form.errors.noUpdatePermission"));
      return;
    }

    const fiscalPayload = mapProductTaxUiStateToPayload(
      resolvedStoreCountry,
      {
        taxOptionId: values.tax_option_id ?? "",
        taxRateManual: values.tax_rate_manual ?? "",
      },
      t,
    );

    if (!fiscalPayload.success) {
      form.setError(fiscalPayload.field as any, {
        message: t(`form.taxUi.errors.${fiscalPayload.errorKey}`),
      });
      focusField(fiscalPayload.field);
      return;
    }

    const normalizedSku = normalizeSkuInput(String(values.sku || ""));
    const fallbackSku = toSkuFromName(values.name);
    const finalSku =
      normalizedSku || fallbackSku || `SKU-${Date.now().toString().slice(-6)}`;

    onClose();

    const result = await updateVariantProduct(
      product.id,
      {
        name: values.name.trim(),
        description: values.description?.trim() || null,
        sku: finalSku,
        barcode: values.barcode?.trim() || null,
        price: toNumberOrNull(values.price) ?? 0,
        secondary_price: toNumberOrNull(values.secondary_price),
        tertiary_price: toNumberOrNull(values.tertiary_price),
        cost_price: toNumberOrNull(values.cost_price),
        inventory_unit_label: values.inventory_unit_label?.trim() ?? "",
        children: [],
        ...fiscalPayload.payload,
      },
      imageFile,
      imageWasRemoved,
    );

    if (result.success) {
      toast.success(t("form.messages.updated"));
      if (result.warning) {
        toast.error(result.warning);
      }
      return;
    }

    toast.error(`${t("form.messages.errorPrefix")}: ${result.error}`);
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
          setImagePreview(URL.createObjectURL(file));
          setCropOpen(false);
          setRawImage(null);
          setImageWasRemoved(false);
        }}
      />

      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent
          side="right"
          className="flex h-dvh max-w-125! flex-col gap-0 p-0"
        >
          <SheetHeader>
            <SheetTitle>{t("form.variantParent.editTitle")}</SheetTitle>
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
                <section className="space-y-4">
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
                            setRawImage(URL.createObjectURL(file));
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
                          <InputGroup>
                            <InputGroupAddon>
                              <Package2 className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                              placeholder={t("form.fields.name")}
                              value={field.value}
                              onChange={(event) => {
                                const nextName = event.target.value;
                                field.onChange(nextName);

                                if (!skuManualOverrideRef.current) {
                                  form.setValue("sku", toSkuFromName(nextName), {
                                    shouldDirty: true,
                                    shouldTouch: true,
                                  });
                                }
                              }}
                              onBlur={field.onBlur}
                              name={field.name}
                              ref={field.ref}
                            />
                          </InputGroup>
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
                        <FormLabel>{t("form.variantParent.descriptionLabel")}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t("form.variantParent.descriptionPlaceholder")}
                            value={field.value ?? ""}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="sku"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("form.fields.sku")}</FormLabel>
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <Tag className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                placeholder={t("form.fields.sku")}
                                value={field.value ?? ""}
                                onChange={(event) => {
                                  const nextSku = normalizeSkuInput(
                                    event.target.value,
                                  );
                                  skuManualOverrideRef.current =
                                    nextSku.trim().length > 0;
                                  field.onChange(nextSku);
                                }}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </InputGroup>
                          </FormControl>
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
                            <InputGroup>
                              <InputGroupAddon>
                                <Barcode className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                placeholder={t("form.fields.barcode")}
                                value={field.value ?? ""}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </InputGroup>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </section>

                <section className="space-y-4">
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
                          value={toNumberOrNull(field.value)}
                          config={countryConfig}
                          onChange={(value) => field.onChange(value ?? "")}
                          name={field.name}
                          onBlur={field.onBlur}
                          inputRef={field.ref}
                        />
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
                            <CurrencyField
                              label={t("form.fields.price2")}
                              value={typeof field.value === "number" ? field.value : null}
                              config={countryConfig}
                              onChange={field.onChange}
                              name={field.name}
                              onBlur={field.onBlur}
                              inputRef={field.ref}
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
                              <CurrencyField
                                label={t("form.fields.price3")}
                                value={typeof field.value === "number" ? field.value : null}
                                config={countryConfig}
                                onChange={field.onChange}
                                name={field.name}
                                onBlur={field.onBlur}
                                inputRef={field.ref}
                              />
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </OptionalPriceSection>
                    ) : null}
                  </div>

                  {productPermissions.viewCost ? (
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
                            hasForm={false}
                            value={toNumberOrNull(field.value)}
                            config={countryConfig}
                            onChange={(value) => field.onChange(value ?? "")}
                            name={field.name}
                            onBlur={field.onBlur}
                            inputRef={field.ref}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : null}

                  <FormField
                    control={form.control}
                    name="inventory_unit_label"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="gap-1">
                          {t("form.variantParent.unitLabel")}
                          <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={t("form.variantParent.unitPlaceholder")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <ProductTaxFields
                    control={form.control}
                    setValue={form.setValue}
                    setFocus={form.setFocus}
                    clearErrors={form.clearErrors}
                    country={resolvedStoreCountry}
                    t={t}
                    optionFieldName="tax_option_id"
                    manualRateFieldName="tax_rate_manual"
                  />
                </section>

                <section className="space-y-3 rounded-md border bg-muted/30 p-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium">
                      {t("form.variantParent.variantCardsTitle")}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {t("form.variantParent.variantCardsDescription")}
                    </p>
                  </div>

                  {variantChildren.length > 0 ? (
                    <div className="space-y-3">
                      {variantChildren.map((child) => (
                        <VariantCard
                          key={child.id}
                          child={child}
                          country={resolvedStoreCountry}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {t("form.variantParent.noVariants")}
                    </p>
                  )}
                </section>

                <div className="flex w-full justify-between gap-5">
                  <Button type="button" variant="secondary" onClick={onClose}>
                    {t("actions.close")}
                  </Button>
                  <Button type="submit" disabled={isUpdating}>
                    {t("actions.saveChanges")}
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
