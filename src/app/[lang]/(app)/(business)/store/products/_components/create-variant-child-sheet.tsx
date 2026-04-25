"use client";

import { ImageCropModal } from "@/components/common/image-crop-modal";
import { ImageUploader } from "@/components/common/image-uploader";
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
import { type Product, useUpdateVariantProduct } from "@features/inventory";
import { uploadProductImageFile } from "@features/inventory/lib/product-image-storage";
import { CurrencyField, getRolePermissionPolicy, usePOSSession } from "@features/pos";
import { useStore } from "@features/stores";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconX } from "@tabler/icons-react";
import { Barcode, Package2, Tag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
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

function parseAttributeEntries(
  raw: Array<{ key?: string; value?: string }> | undefined,
) {
  return Object.fromEntries(
    (raw ?? []).flatMap((entry) => {
      const key = entry.key?.trim();
      const value = entry.value?.trim();
      if (!key || !value) return [];
      return [[key, value]];
    }),
  );
}

const attributeSchema = z.object({
  key: z.string().optional(),
  value: z.string().optional(),
});

const requiredCostSchema = z.preprocess(
  (value) => toNumberOrNull(value),
  z.number({
    required_error: "El costo es obligatorio",
    invalid_type_error: "El costo es obligatorio",
  }),
);

const schema = z
  .object({
    name: z.string().min(2, "Nombre requerido"),
    description: z.string().max(DESCRIPTION_MAX_LENGTH, "Máximo 240 caracteres").optional(),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    price: z
      .union([z.number(), z.string()])
      .refine((value) => toNumberOrNull(value) !== null, {
        message: "El precio es obligatorio",
      }),
    secondary_price: z.union([z.number(), z.string()]).nullable(),
    tertiary_price: z.union([z.number(), z.string()]).nullable(),
    cost_price: requiredCostSchema,
    variant_attributes: z.array(attributeSchema).default([{ key: "", value: "" }]),
  })
  .superRefine((values, ctx) => {
    values.variant_attributes.forEach((attribute, index) => {
      const hasKey = Boolean(attribute.key?.trim());
      const hasValue = Boolean(attribute.value?.trim());

      if (hasKey && !hasValue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["variant_attributes", index, "value"],
          message: "Completa el valor",
        });
      }

      if (!hasKey && hasValue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["variant_attributes", index, "key"],
          message: "Completa el atributo",
        });
      }
    });

  });

type FormValues = z.infer<typeof schema>;

export function CreateVariantChildSheet({
  product,
  isOpen,
  onClose,
}: {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation("app-store-products");
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const resolvedStoreCountry = activeStoreCountry ?? "CO";
  const countryConfig =
    POS_COUNTRY_CONFIG[resolvedStoreCountry] ?? POS_COUNTRY_CONFIG.US;
  const { updateVariantProduct, isUpdating } = useUpdateVariantProduct();
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [showSecondaryPrice, setShowSecondaryPrice] = useState(false);
  const [showTertiaryPrice, setShowTertiaryPrice] = useState(false);
  const skuManualOverrideRef = useRef(false);

  const form = useForm<any>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: "",
      description: "",
      sku: "",
      barcode: "",
      price: "",
      secondary_price: null,
      tertiary_price: null,
      cost_price: "",
      variant_attributes: [{ key: "", value: "" }],
    },
  });
  const { formRef, focusFirstError } = useFocusFirstFormError(form);

  const {
    fields: variantAttributeFields,
    append: appendVariantAttribute,
    remove: removeVariantAttribute,
  } = useFieldArray({
    control: form.control as any,
    name: "variant_attributes",
  });

  useEffect(() => {
    if (!isOpen) return;

    skuManualOverrideRef.current = false;
    setImageFile(null);
    setImagePreview(null);
    form.reset({
      name: "",
      description: "",
      sku: "",
      barcode: "",
      price: "",
      secondary_price: null,
      tertiary_price: null,
      cost_price: "",
      variant_attributes: [{ key: "", value: "" }],
    });
    setShowSecondaryPrice(false);
    setShowTertiaryPrice(false);
  }, [form, isOpen]);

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

  async function onSubmit(values: FormValues) {
    if (!product) return;

    if (!productPermissions.create) {
      toast.error(t("form.errors.noCreatePermission"));
      return;
    }

    const normalizedSku = normalizeSkuInput(String(values.sku || ""));
    const fallbackSku = toSkuFromName(values.name);
    const finalSku =
      normalizedSku || fallbackSku || `SKU-${Date.now().toString().slice(-6)}`;

    let imageUrl: string | null = null;

    try {
      if (imageFile) {
        imageUrl = await uploadProductImageFile({
          storeId: product.store_id,
          targetId: `variant-${Date.now()}`,
          imageFile,
        });
      }
    } catch (error: any) {
      toast.error(`${t("form.messages.errorPrefix")}: ${error?.message || "Error"}`);
      return;
    }

    onClose();

    const result = await updateVariantProduct(product.id, {
      children: [
        {
          name: values.name.trim(),
          description: values.description?.trim() || null,
          sku: finalSku,
          barcode: values.barcode?.trim() || null,
          image_url: imageUrl,
          price: toNumberOrNull(values.price) ?? 0,
          secondary_price: toNumberOrNull(values.secondary_price),
          tertiary_price: toNumberOrNull(values.tertiary_price),
          cost_price: toNumberOrNull(values.cost_price),
          variant_attributes: parseAttributeEntries(values.variant_attributes),
        },
      ],
    });

    if (result.success) {
      toast.success(t("form.variantCreate.created"));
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
        }}
      />

      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent
          side="right"
          className="flex h-dvh max-w-125! flex-col gap-0 p-0"
        >
          <SheetHeader>
            <SheetTitle>{t("form.variantCreate.title")}</SheetTitle>
            <SheetDescription>
              {product
                ? t("form.variantCreate.description", { product: product.name })
                : "—"}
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
                      <FieldDescription>Define los datos clave de la variante.</FieldDescription>
                    </FieldContent>
                  </Field>

                  <FormItem>
                    <FormControl>
                      <div className="flex items-center gap-4">
                        <ImageUploader
                          previewUrl={imagePreview}
                          maxSizeMB={3}
                          onRemove={() => {
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                          onFileSelect={(file) => {
                            if (!file) return;
                            setRawImage(URL.createObjectURL(file));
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
                      <FieldDescription>Configura precios y costos antes de guardar.</FieldDescription>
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
                              value={typeof field.value === "number" ? field.value : null}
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
                              value={typeof field.value === "number" ? field.value : null}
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
                      onClick={() => appendVariantAttribute({ key: "", value: "" })}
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
                              <FormLabel>{t("form.variantCreate.attributeLabel")}</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder={t("form.variantCreate.attributePlaceholder")}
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
                              <FormLabel>{t("form.variantCreate.valueLabel")}</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder={t("form.variantCreate.valuePlaceholder")}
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
                                form.setValue("variant_attributes", [
                                  { key: "", value: "" },
                                ]);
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

                  <FormMessage>
                    {form.formState.errors.variant_attributes?.message as string}
                  </FormMessage>
                </section>

                <div className="flex w-full justify-between gap-5">
                  <Button type="button" variant="secondary" onClick={onClose}>
                    {t("actions.close")}
                  </Button>
                  <Button type="submit" disabled={isUpdating}>
                    {t("actions.saveProduct")}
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
