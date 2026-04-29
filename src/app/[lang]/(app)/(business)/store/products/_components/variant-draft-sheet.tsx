"use client";

import { ImageCropModal } from "@/components/common/image-crop-modal";
import { ImageUploader } from "@/components/common/image-uploader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { CurrencyField } from "@features/pos";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconX } from "@tabler/icons-react";
import { Barcode, Package2, Tag } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import {
  hasOptionalPriceValue,
  OptionalPriceSection,
} from "./optional-price-section";
import { ProductDescriptionField } from "./product-description-field";
import { DESCRIPTION_MAX_LENGTH } from "./product-form-constants";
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

function buildVariantDraftId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `variant-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeAttributes(
  raw: Array<{ key?: string; value?: string }> | undefined,
) {
  const attributes = (raw ?? []).map((entry) => ({
    key: entry.key?.trim() ?? "",
    value: entry.value?.trim() ?? "",
  }));

  return attributes.length > 0 ? attributes : [{ key: "", value: "" }];
}

const attributeSchema = z.object({
  key: z.string().optional(),
  value: z.string().optional(),
});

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

  const requiredCostSchema = z.preprocess(
    (value) => toNumberOrNull(value),
    z.number({
      required_error: t("form.errors.costRequired"),
      invalid_type_error: t("form.errors.costRequired"),
    }),
  );

  return z
    .object({
      name: z.string().min(2, t("form.errors.nameRequired")),
      description: z
        .string()
        .max(DESCRIPTION_MAX_LENGTH, t("form.errors.descriptionTooLong", { max: DESCRIPTION_MAX_LENGTH }))
        .optional(),
      sku: z.string().optional(),
      barcode: z.string().optional(),
      price: requiredCurrencySchema,
      secondary_price: optionalCurrencySchema,
      tertiary_price: optionalCurrencySchema,
      cost_price: requiredCostSchema,
      has_expiration: z.boolean().optional(),
      is_visible_public: z.boolean().optional(),
      variant_attributes: z
        .array(attributeSchema)
        .default([{ key: "", value: "" }]),
    })
    .superRefine((values, ctx) => {
      values.variant_attributes.forEach((attribute, index) => {
        const hasKey = Boolean(attribute.key?.trim());
        const hasValue = Boolean(attribute.value?.trim());

        if (hasKey && !hasValue) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["variant_attributes", index, "value"],
            message: t("form.errors.attributeValueRequired"),
          });
        }

        if (!hasKey && hasValue) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["variant_attributes", index, "key"],
            message: t("form.errors.attributeRequired"),
          });
        }
      });
    });
}

type Schema = ReturnType<typeof buildSchema>;
type FormValues = z.input<Schema>;
type SubmitValues = z.output<Schema>;

export interface VariantDraft {
  id: string;
  name: string;
  description: string;
  sku: string;
  barcode: string;
  price: number | string;
  secondary_price: number | string | null;
  tertiary_price: number | string | null;
  cost_price: number | string | null;
  has_expiration: boolean;
  is_visible_public: boolean;
  attributes: Array<{ key: string; value: string }>;
  imageFile: File | null;
  imagePreview: string | null;
}

export function createEmptyVariantDraft(
  defaults?: Partial<
    Pick<VariantDraft, "has_expiration" | "is_visible_public">
  >,
): VariantDraft {
  return {
    id: buildVariantDraftId(),
    name: "",
    description: "",
    sku: "",
    barcode: "",
    price: "",
    secondary_price: null,
    tertiary_price: null,
    cost_price: null,
    has_expiration: defaults?.has_expiration ?? false,
    is_visible_public: defaults?.is_visible_public ?? false,
    attributes: [{ key: "", value: "" }],
    imageFile: null,
    imagePreview: null,
  };
}

function toFormValues(variant: VariantDraft): FormValues {
  return {
    name: variant.name,
    description: variant.description,
    sku: variant.sku,
    barcode: variant.barcode,
    price: variant.price,
    secondary_price: variant.secondary_price,
    tertiary_price: variant.tertiary_price,
    cost_price: variant.cost_price,
    has_expiration: variant.has_expiration,
    is_visible_public: variant.is_visible_public,
    variant_attributes: normalizeAttributes(variant.attributes),
  };
}

export function VariantDraftSheet({
  isOpen,
  onClose,
  onSave,
  initialVariant,
  storeCountry,
  environment,
  parentProductName,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (variant: VariantDraft) => void;
  initialVariant: VariantDraft | null;
  storeCountry: string;
  environment: "sandbox" | "production";
  parentProductName: string;
}) {
  const { t } = useTranslation("app-store-products");
  const schema = buildSchema(t);
  const countryConfig =
    POS_COUNTRY_CONFIG[storeCountry] ?? POS_COUNTRY_CONFIG.US;
  const isSandboxEnvironment = environment === "sandbox";
  const skuManualOverrideRef = useRef(false);
  const rawImageUrlRef = useRef<string | null>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [initialPreviewUrl, setInitialPreviewUrl] = useState<string | null>(
    null,
  );
  const [showSecondaryPrice, setShowSecondaryPrice] = useState(false);
  const [showTertiaryPrice, setShowTertiaryPrice] = useState(false);

  const form = useForm<FormValues, any, SubmitValues>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: toFormValues(initialVariant ?? createEmptyVariantDraft()),
  });
  const { formRef, focusFirstError } = useFocusFirstFormError(form);

  const {
    fields: variantAttributeFields,
    append: appendVariantAttribute,
    remove: removeVariantAttribute,
  } = useFieldArray({
    control: form.control,
    name: "variant_attributes",
  });

  const cleanupRawImage = useCallback(() => {
    if (!rawImageUrlRef.current) return;
    URL.revokeObjectURL(rawImageUrlRef.current);
    rawImageUrlRef.current = null;
  }, []);

  const cleanupUnsavedPreview = useCallback(() => {
    if (
      imagePreview &&
      imagePreview.startsWith("blob:") &&
      imagePreview !== initialPreviewUrl
    ) {
      URL.revokeObjectURL(imagePreview);
    }
  }, [imagePreview, initialPreviewUrl]);

  const handleClose = useCallback(() => {
    cleanupRawImage();
    cleanupUnsavedPreview();
    setCropOpen(false);
    setRawImage(null);
    onClose();
  }, [cleanupRawImage, cleanupUnsavedPreview, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const nextVariant = initialVariant ?? createEmptyVariantDraft();
    skuManualOverrideRef.current = Boolean(nextVariant.sku?.trim());
    setInitialPreviewUrl(nextVariant.imagePreview ?? null);
    setImageFile(nextVariant.imageFile ?? null);
    setImagePreview(nextVariant.imagePreview ?? null);
    setCropOpen(false);
    setRawImage(null);
    cleanupRawImage();
    form.reset(toFormValues(nextVariant));
    setShowSecondaryPrice(hasOptionalPriceValue(nextVariant.secondary_price));
    setShowTertiaryPrice(hasOptionalPriceValue(nextVariant.tertiary_price));
  }, [cleanupRawImage, form, initialVariant, isOpen]);

  useEffect(() => {
    return () => {
      cleanupRawImage();
    };
  }, [cleanupRawImage]);

  useEffect(() => {
    if (!isSandboxEnvironment) return;
    form.setValue("is_visible_public", false, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [form, isSandboxEnvironment]);

  function onSubmit(values: SubmitValues) {
    const baseVariant = initialVariant ?? createEmptyVariantDraft();

    onSave({
      ...baseVariant,
      name: values.name.trim(),
      description: values.description?.trim() ?? "",
      sku: normalizeSkuInput(String(values.sku || "")),
      barcode: values.barcode?.trim() ?? "",
      price: toNumberOrNull(values.price) ?? "",
      secondary_price: toNumberOrNull(values.secondary_price),
      tertiary_price: toNumberOrNull(values.tertiary_price),
      cost_price: toNumberOrNull(values.cost_price),
      has_expiration: values.has_expiration ?? false,
      is_visible_public: isSandboxEnvironment
        ? false
        : (values.is_visible_public ?? false),
      attributes: normalizeAttributes(values.variant_attributes),
      imageFile,
      imagePreview: imagePreview ?? null,
    });

    onClose();
  }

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

  return (
    <>
      <ImageCropModal
        open={cropOpen}
        imageSrc={rawImage}
        size={512}
        onClose={() => {
          setCropOpen(false);
          setRawImage(null);
          cleanupRawImage();
        }}
        onConfirm={(file) => {
          const nextPreview = URL.createObjectURL(file);
          cleanupRawImage();
          cleanupUnsavedPreview();
          setImageFile(file);
          setImagePreview(nextPreview);
          setCropOpen(false);
          setRawImage(null);
        }}
      />

      <Sheet open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <SheetContent
          side="right"
          className="flex h-dvh max-w-100! flex-col gap-0 p-0"
        >
          <SheetHeader>
            <SheetTitle>
              {initialVariant
                ? t("form.variantCreate.editTitle")
                : t("form.variantCreate.title")}
            </SheetTitle>
            <SheetDescription>
              {t("form.variantCreate.description", {
                product: parentProductName.trim() || "—",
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
                        {t("form.variantDraft.basicDataDescription")}
                      </FieldDescription>
                    </FieldContent>
                  </Field>

                  <FormItem>
                    <FormControl>
                      <div className="flex items-center gap-4">
                        <ImageUploader
                          previewUrl={imagePreview}
                          maxSizeMB={3}
                          onRemove={() => {
                            cleanupUnsavedPreview();
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                          onFileSelect={(file) => {
                            if (!file) return;
                            cleanupRawImage();
                            const url = URL.createObjectURL(file);
                            rawImageUrlRef.current = url;
                            setRawImage(url);
                            setCropOpen(true);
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
                                  form.setValue(
                                    "sku",
                                    toSkuFromName(nextName),
                                    {
                                      shouldDirty: true,
                                      shouldTouch: true,
                                    },
                                  );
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

                  <ProductDescriptionField
                    control={form.control}
                    name="description"
                    label={t("form.variantCreate.descriptionLabel")}
                    placeholder={t("form.variantCreate.descriptionPlaceholder")}
                    helperText={t("form.fields.descriptionHelp")}
                    maxLength={DESCRIPTION_MAX_LENGTH}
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
                </FieldSet>

                <FieldSet className="gap-4 rounded-xl border p-4">
                  <Field>
                    <FieldContent>
                      <FieldTitle>{t("form.sections.prices")}</FieldTitle>
                      <FieldDescription>
                        {t("form.variantDraft.pricesDescription")}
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
                          <CurrencyField
                            label={t("form.fields.price2")}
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

                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="has_expiration"
                      render={({ field }) => (
                        <FormItem className="rounded-lg border p-4">
                          <Field
                            orientation="horizontal"
                            className="items-start gap-3"
                          >
                            <FormControl>
                              <Checkbox
                                checked={Boolean(field.value)}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <FieldContent>
                              <FormLabel>
                                {t("form.fields.trackExpiration")}
                              </FormLabel>
                            </FieldContent>
                          </Field>
                        </FormItem>
                      )}
                    />

                    {!isSandboxEnvironment ? (
                      <FormField
                        control={form.control}
                        name="is_visible_public"
                        render={({ field }) => (
                          <FormItem className="rounded-lg border p-4">
                            <Field
                              orientation="horizontal"
                              className="items-start gap-3"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={Boolean(field.value)}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <FieldContent>
                                <FormLabel>
                                  {t("form.fields.visiblePublic")}
                                </FormLabel>
                              </FieldContent>
                            </Field>
                          </FormItem>
                        )}
                      />
                    ) : null}
                  </div>
                </FieldSet>

                <section
                  className="space-y-3 rounded-xl border p-4"
                  data-error-anchor="variant_attributes"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">
                      {t("form.variantCreate.attributesTitle")}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        appendVariantAttribute({ key: "", value: "" })
                      }
                    >
                      {t("form.variantCreate.addAttribute")}
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {variantAttributeFields.map((field, index) => (
                      <div
                        key={field.id}
                        className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]"
                      >
                        <FormField
                          control={form.control}
                          name={`variant_attributes.${index}.key`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                {t("form.variantCreate.attributeLabel")}
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder={t(
                                    "form.variantCreate.attributePlaceholder",
                                  )}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`variant_attributes.${index}.value`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                {t("form.variantCreate.valueLabel")}
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder={t(
                                    "form.variantCreate.valuePlaceholder",
                                  )}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="flex items-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (variantAttributeFields.length === 1) {
                                form.setValue(
                                  "variant_attributes",
                                  [{ key: "", value: "" }],
                                  {
                                    shouldDirty: true,
                                    shouldTouch: true,
                                    shouldValidate: true,
                                  },
                                );
                                return;
                              }
                              removeVariantAttribute(index);
                            }}
                          >
                            <IconX className="size-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <FormField
                    control={form.control}
                    name="variant_attributes"
                    render={() => (
                      <FormItem>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </section>

                <div className="flex w-full justify-between gap-5">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleClose}
                  >
                    {t("actions.cancel")}
                  </Button>
                  <Button type="submit">
                    {initialVariant
                      ? t("actions.saveChanges")
                      : t("actions.saveProduct")}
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
