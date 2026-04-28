"use client";

import { ImageCropModal } from "@/components/common/image-crop-modal";
import { ImageUploader } from "@/components/common/image-uploader";
import { Button } from "@/components/ui/button";
import {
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
import { ProductTaxFields, useUpdatePackagedProduct } from "@features/inventory";
import { type Product, type PresentationInput } from "@features/inventory";
import { usePOSSession, getRolePermissionPolicy } from "@features/pos";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import {
  getDefaultProductTaxUiState,
  mapProductTaxRecordToUiState,
  mapProductTaxUiStateToPayload,
  validateProductTaxUiState,
} from "@/lib/product-tax/product-tax";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconPlus, IconX } from "@tabler/icons-react";
import {
  Box, Package, Package2, Database, Wine, ShoppingBag, Pill,
  Puzzle, Scroll, FlaskConical, Mail, Layers, LayoutGrid,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useStore } from "@features/stores";
import {
  removeProductImageFile,
  uploadProductImageFile,
} from "@features/inventory/lib/product-image-storage";
import {
  hasOptionalPriceValue,
  OptionalPriceSection,
} from "./optional-price-section";
import { useFocusFirstFormError } from "@/lib/forms/use-focus-first-form-error";

const PACKAGED_BASE_UNIT_VALUES = [
  "unit", "box", "can", "bottle", "bag", "pack",
  "tablet", "capsule", "piece", "roll", "jar", "sachet", "bundle", "tray",
] as const;

const UNIT_ICONS: Record<string, LucideIcon> = {
  unit: Box,
  box: Package,
  can: Database,
  bottle: Wine,
  bag: ShoppingBag,
  pack: Package2,
  tablet: Pill,
  capsule: Pill,
  piece: Puzzle,
  roll: Scroll,
  jar: FlaskConical,
  sachet: Mail,
  bundle: Layers,
  tray: LayoutGrid,
};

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

function getPresentationImageKey(
  presentationId: string | undefined,
  fieldId: string,
) {
  return presentationId && presentationId.trim().length > 0
    ? `presentation:${presentationId}`
    : `field:${fieldId}`;
}

export function EditPackagedProductSheet({
  product,
  isOpen,
  onClose,
}: {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation("app-store-products");
  const packedBaseUnitOptions = PACKAGED_BASE_UNIT_VALUES.map((v) => ({
    value: v,
    label: t(`form.packaged.baseUnitOptions.${v}`),
  }));
  const { updatePackagedProduct, isUpdating } = useUpdatePackagedProduct();
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const activeStoreCountry = useStore((s) => s.activeStore?.country);
  const countryConfig = POS_COUNTRY_CONFIG[activeStoreCountry ?? "CO"] ?? POS_COUNTRY_CONFIG.US;
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [imageWasRemoved, setImageWasRemoved] = useState(false);
  const [presentationImageFiles, setPresentationImageFiles] = useState<
    Record<string, File | null>
  >({});
  const [presentationImagePreviews, setPresentationImagePreviews] = useState<
    Record<string, string | null>
  >({});
  const [presentationImagesRemoved, setPresentationImagesRemoved] = useState<
    Record<string, boolean>
  >({});
  const [cropTarget, setCropTarget] = useState<
    | { type: "product" }
    | { type: "presentation"; fieldId: string }
    | null
  >(null);
  const [showSecondaryPrice, setShowSecondaryPrice] = useState(false);
  const [showTertiaryPrice, setShowTertiaryPrice] = useState(false);
  const [presentationSecondaryPriceVisibility, setPresentationSecondaryPriceVisibility] =
    useState<Record<string, boolean>>({});
  const [presentationTertiaryPriceVisibility, setPresentationTertiaryPriceVisibility] =
    useState<Record<string, boolean>>({});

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
      presentations: z
        .array(
          z.object({
            id: z.string().optional(),
            name: z.string().optional(),
            description: z.string().optional(),
            image_url: z.string().nullable().optional(),
            sku: z.string().optional(),
            barcode: z.string().optional(),
            price: z.union([z.number(), z.string()]).optional(),
            secondary_price: z.union([z.number(), z.string()]).optional(),
            tertiary_price: z.union([z.number(), z.string()]).optional(),
            unit_factor: z.union([z.number(), z.string()]).optional(),
            is_active: z.boolean().default(true),
          }),
        )
        .default([]),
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

      values.presentations.forEach((item, index) => {
        const hasAnyPresentationValue = Boolean(
          item.name?.trim() ||
            item.sku?.trim() ||
            item.barcode?.trim() ||
            toNum(item.price) !== null ||
            toNum(item.secondary_price) !== null ||
            toNum(item.tertiary_price) !== null ||
            toNum(item.unit_factor) !== null,
        );

        if (!hasAnyPresentationValue) return;

        if (!item.name?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["presentations", index, "name"],
            message: t("form.errors.nameRequired"),
          });
        }

        if (toNum(item.price) === null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["presentations", index, "price"],
            message: t("form.errors.priceRequired"),
          });
        }

        if (toNum(item.unit_factor) === null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["presentations", index, "unit_factor"],
            message: t("form.errors.unitFactorRequired"),
          });
        }
      });

      const validPresentations = values.presentations.filter(
        (item) =>
          item.name?.trim() &&
          toNum(item.price) !== null &&
          toNum(item.unit_factor) !== null,
      );

      if (validPresentations.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["presentations"],
          message: t("form.errors.atLeastOnePresentation"),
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
      secondary_price: "",
      tertiary_price: "",
      cost_price: 0,
      tax_option_id: getDefaultProductTaxUiState().taxOptionId,
      tax_rate_manual: getDefaultProductTaxUiState().taxRateManual,
      inventory_unit_label: "unit",
      presentations: [],
    },
  });
  const { formRef, focusField, focusFirstError } = useFocusFirstFormError(form);

  const { fields, append, remove } = useFieldArray({
    control: form.control as any,
    name: "presentations",
  });

  const [presentationsToDelete, setPresentationsToDelete] = useState<string[]>(
    [],
  );

  useEffect(() => {
    if (product && isOpen) {
      const taxUiState = mapProductTaxRecordToUiState(activeStoreCountry, product);
      setPresentationsToDelete([]);
      setImageFile(null);
      setImagePreview(product.image_url || null);
      setImageWasRemoved(false);
      setPresentationImageFiles({});
      setPresentationImagesRemoved({});
      setPresentationSecondaryPriceVisibility({});
      setPresentationTertiaryPriceVisibility({});
      setPresentationImagePreviews(
        Object.fromEntries(
          product.presentations
            .filter((p) => p.is_active !== false)
            .map((p) => [`presentation:${p.id}`, p.image_url ?? null]),
        ) as Record<string, string | null>,
      );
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
        inventory_unit_label: product.inventory_unit_label || "unit",
        presentations: product.presentations
          .filter((p) => p.is_active !== false)
          .map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description ?? "",
            image_url: p.image_url ?? null,
            sku: p.sku ?? "",
            barcode: p.barcode ?? "",
            price: p.price,
            secondary_price: p.secondary_price ?? "",
            tertiary_price: p.tertiary_price ?? "",
            unit_factor: p.unit_factor,
            is_active: true,
          })),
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

  function removePresentationSecondaryPrice(index: number, fieldId: string) {
    form.setValue(`presentations.${index}.secondary_price`, "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue(`presentations.${index}.tertiary_price`, "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setPresentationSecondaryPriceVisibility((prev) => ({
      ...prev,
      [fieldId]: false,
    }));
    setPresentationTertiaryPriceVisibility((prev) => ({
      ...prev,
      [fieldId]: false,
    }));
  }

  function removePresentationTertiaryPrice(index: number, fieldId: string) {
    form.setValue(`presentations.${index}.tertiary_price`, "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setPresentationTertiaryPriceVisibility((prev) => ({
      ...prev,
      [fieldId]: false,
    }));
  }

  function removePresentation(index: number) {
    const current = form.getValues(`presentations.${index}`);
    const fieldId = fields[index]?.id;
    const imageKey =
      fieldId
        ? getPresentationImageKey(current?.id, fieldId)
        : null;
    if (current?.id) {
      setPresentationsToDelete((prev) =>
        prev.includes(current.id) ? prev : [...prev, current.id],
      );
    }
    if (imageKey) {
      setPresentationImageFiles((prev) => {
        const next = { ...prev };
        delete next[imageKey];
        return next;
      });
      setPresentationImagePreviews((prev) => {
        const next = { ...prev };
        delete next[imageKey];
        return next;
      });
      setPresentationImagesRemoved((prev) => {
        const next = { ...prev };
        delete next[imageKey];
        return next;
      });
    }
    remove(index);
  }

  async function onSubmit(values: FormValues) {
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

    const presentations: PresentationInput[] = [];

    for (let index = 0; index < values.presentations.length; index += 1) {
      const p = values.presentations[index];
      const presentationName = p.name?.trim() ?? "";

      if (
        !presentationName ||
        toNum(p.price) === null ||
        toNum(p.unit_factor) === null
      ) {
        continue;
      }

      const fieldId = fields[index]?.id;
      const existingImageUrl = p.image_url ?? null;
      let resolvedPresentationImageUrl = existingImageUrl;

      if (fieldId) {
        const imageKey = getPresentationImageKey(p.id, fieldId);
        const nextImageFile = presentationImageFiles[imageKey];
        const wasRemoved = presentationImagesRemoved[imageKey];

        if (wasRemoved && !nextImageFile && existingImageUrl) {
          await removeProductImageFile(existingImageUrl);
          resolvedPresentationImageUrl = null;
        }

        if (nextImageFile) {
          resolvedPresentationImageUrl = await uploadProductImageFile({
            storeId: product.store_id,
            targetId: p.id ?? `presentation-${product.id}-${Date.now()}-${index}`,
            imageFile: nextImageFile,
          });
        }
      }

      presentations.push({
        id: p.id,
        name: presentationName,
        description: p.description?.trim() || null,
        image_url: resolvedPresentationImageUrl,
        sku: p.sku || null,
        barcode: p.barcode || null,
        price: toNum(p.price) ?? 0,
        secondary_price: toNum(p.secondary_price),
        tertiary_price: toNum(p.tertiary_price),
        unit_factor: toNum(p.unit_factor) ?? 1,
        is_active: p.is_active ?? true,
      });
    }

    onClose();
    const result = await updatePackagedProduct(product.id, {
      name: values.name,
      description: values.description?.trim() || null,
      sku: values.sku || null,
      barcode: values.barcode || null,
      price: toNum(values.price) ?? 0,
      secondary_price: toNum(values.secondary_price),
      tertiary_price: toNum(values.tertiary_price),
      cost_price: toNum(values.cost_price),
      inventory_unit_label: values.inventory_unit_label,
      presentations,
      presentations_to_delete: presentationsToDelete,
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
          setCropTarget(null);
        }}
        onConfirm={(file) => {
          const url = URL.createObjectURL(file);
          if (cropTarget?.type === "presentation") {
            setPresentationImageFiles((prev) => ({
              ...prev,
              [cropTarget.fieldId]: file,
            }));
            setPresentationImagePreviews((prev) => ({
              ...prev,
              [cropTarget.fieldId]: url,
            }));
            setPresentationImagesRemoved((prev) => ({
              ...prev,
              [cropTarget.fieldId]: false,
            }));
          } else {
            setImageFile(file);
            setImagePreview(url);
            setImageWasRemoved(false);
          }
          setCropOpen(false);
          setRawImage(null);
          setCropTarget(null);
        }}
      />
      <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="flex h-dvh max-w-125! flex-col gap-0 p-0">
        <SheetHeader>
          <SheetTitle>{t("form.packaged.editTitle")}</SheetTitle>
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
                            setCropTarget({ type: "product" });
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
                          <Input {...field} placeholder={t("form.packaged.namePlaceholder")} />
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
                            placeholder={t("form.packaged.descriptionPlaceholder")}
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
                            {t("form.fields.basePrice")}
                            <span className="text-destructive">*</span>
                          </FormLabel>
                        <CurrencyField
                          label={t("form.fields.basePrice")}
                          config={countryConfig}
                          hasForm={false}
                          value={toNum(field.value)}
                          onChange={(v) => field.onChange(v ?? "")}
                          name={field.name}
                          onBlur={field.onBlur}
                          inputRef={field.ref}
                          placeholder="0"
                        />
                        <FieldDescription>{t("form.packaged.basePriceDescription")}</FieldDescription>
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
                          <FieldDescription>{t("form.packaged.costDescription")}</FieldDescription>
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

              <FieldSet data-error-anchor="presentations">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{t("form.packaged.presentationsTitle")}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      append({
                        name: "",
                        description: "",
                        image_url: null,
                        sku: "",
                        barcode: "",
                        price: 0,
                        secondary_price: "",
                        tertiary_price: "",
                        unit_factor: 1,
                        is_active: true,
                      })
                    }
                  >
                    <IconPlus className="mr-1 size-4" />
                    {t("form.packaged.addPresentation")}
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground">
                  {t("form.packaged.presentationsDescription")}
                </p>

                <FormField
                  control={form.control}
                  name="inventory_unit_label"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="gap-1">
                        {t("form.packaged.inventoryUnitLabel")}
                        <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger data-field-path={field.name}>
                            <SelectValue placeholder={t("form.packaged.inventoryUnitPlaceholder")} />
                          </SelectTrigger>
                          <SelectContent className="max-h-[300px] overflow-y-auto">
                            <SelectGroup>
                              {packedBaseUnitOptions.map((o) => {
                                const Icon = UNIT_ICONS[o.value];
                                return (
                                  <SelectItem key={o.value} value={o.value}>
                                    <div className="flex items-center gap-2">
                                      {Icon && <Icon className="size-4 text-muted-foreground" />}
                                      {o.label}
                                    </div>
                                  </SelectItem>
                                );
                              })}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FieldDescription>{t("form.packaged.inventoryUnitDescription")}</FieldDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {fields.map((field, index) => {
                  const presentationRowError = Array.isArray(
                    form.formState.errors.presentations,
                  )
                    ? form.formState.errors.presentations[index]?.message
                    : undefined;
                  const presentationId = form.watch(`presentations.${index}.id`);
                  const presentationImageKey = getPresentationImageKey(
                    presentationId,
                    field.id,
                  );

                  return (
                    <div
                      key={field.id}
                      className="space-y-3 rounded-lg border p-3"
                      data-error-anchor={`presentations.${index}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {t("form.packaged.presentationNumber", { number: index + 1 })}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removePresentation(index)}
                        >
                          <IconX className="size-4" />
                        </Button>
                      </div>

                      <FormItem>
                        <FormControl>
                          <div className="flex items-center gap-4">
                            <ImageUploader
                              previewUrl={
                                presentationImagePreviews[presentationImageKey] ??
                                form.watch(`presentations.${index}.image_url`) ??
                                null
                              }
                              maxSizeMB={3}
                              onRemove={() => {
                                setPresentationImageFiles((prev) => ({
                                  ...prev,
                                  [presentationImageKey]: null,
                                }));
                                setPresentationImagePreviews((prev) => ({
                                  ...prev,
                                  [presentationImageKey]: null,
                                }));
                                setPresentationImagesRemoved((prev) => ({
                                  ...prev,
                                  [presentationImageKey]: true,
                                }));
                                form.setValue(`presentations.${index}.image_url`, null);
                              }}
                              onFileSelect={(file) => {
                                if (!file) return;
                                const url = URL.createObjectURL(file);
                                setRawImage(url);
                                setCropTarget({
                                  type: "presentation",
                                  fieldId: presentationImageKey,
                                });
                                setCropOpen(true);
                              }}
                            />
                          </div>
                        </FormControl>
                      </FormItem>

                      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name={`presentations.${index}.name`}
                          render={({ field: f }) => (
                            <FormItem>
                              <FormLabel className="gap-1">
                                {t("form.fields.name")}
                                <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input {...f} placeholder={t("form.packaged.presentationNamePlaceholder")} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`presentations.${index}.description`}
                          render={({ field: f }) => (
                            <FormItem>
                              <FormLabel>{t("form.fields.description")}</FormLabel>
                              <FormControl>
                                <Input {...f} placeholder={t("form.fields.optional")} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`presentations.${index}.unit_factor`}
                          render={({ field: f }) => (
                            <FormItem>
                              <FormLabel className="gap-1">
                                {t("form.packaged.unitsContained")}
                                <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...f}
                                  type="number"
                                  min="1"
                                  step="1"
                                  placeholder={t("form.packaged.unitFactorPlaceholder")}
                                  onChange={(e) => f.onChange(e.target.value)}
                                />
                              </FormControl>
                              <FieldDescription>
                                {t("form.packaged.unitFactorDescription")}
                              </FieldDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`presentations.${index}.sku`}
                          render={({ field: f }) => (
                            <FormItem>
                              <FormLabel>{t("form.fields.sku")}</FormLabel>
                              <FormControl>
                                <Input {...f} placeholder={t("form.fields.optional")} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`presentations.${index}.barcode`}
                          render={({ field: f }) => (
                            <FormItem>
                              <FormLabel>{t("form.fields.barcode")}</FormLabel>
                              <FormControl>
                                <Input {...f} placeholder={t("form.fields.scanOrType")} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-3">
                        <FormField
                          control={form.control}
                          name={`presentations.${index}.price`}
                          render={({ field: f }) => (
                            <FormItem>
                              <FormLabel className="gap-1">
                                {t("form.fields.salePrice")}
                                <span className="text-destructive">*</span>
                              </FormLabel>
                              <CurrencyField
                                label={t("form.fields.salePrice")}
                                config={countryConfig}
                                hasForm={false}
                                value={toNum(f.value)}
                                onChange={(v) => f.onChange(v ?? "")}
                                name={f.name}
                                onBlur={f.onBlur}
                                inputRef={f.ref}
                                placeholder="0"
                              />
                              <FieldDescription>
                                {t("form.packaged.salePriceDescription")}
                              </FieldDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                        {(() => {
                          const presentationSecondaryPriceVisible =
                            presentationSecondaryPriceVisibility[field.id] ||
                            hasOptionalPriceValue(
                              form.watch(`presentations.${index}.secondary_price`),
                            );
                          const presentationTertiaryPriceVisible =
                            presentationTertiaryPriceVisibility[field.id] ||
                            hasOptionalPriceValue(
                              form.watch(`presentations.${index}.tertiary_price`),
                            );

                          return (
                            <>
                              <OptionalPriceSection
                                visible={presentationSecondaryPriceVisible}
                                addLabel={t("form.actions.addSecondPrice")}
                                onAdd={() =>
                                  setPresentationSecondaryPriceVisibility((prev) => ({
                                    ...prev,
                                    [field.id]: true,
                                  }))
                                }
                                onRemove={() =>
                                  removePresentationSecondaryPrice(index, field.id)
                                }
                              >
                                <FormField
                                  control={form.control}
                                  name={`presentations.${index}.secondary_price`}
                                  render={({ field: f }) => (
                                    <FormItem>
                                      <FormLabel>{t("form.fields.price2")}</FormLabel>
                                      <CurrencyField
                                        label={t("form.fields.price2")}
                                        config={countryConfig}
                                        hasForm={false}
                                        value={toNum(f.value)}
                                        onChange={(v) => f.onChange(v ?? "")}
                                        name={f.name}
                                        onBlur={f.onBlur}
                                        inputRef={f.ref}
                                        placeholder="0"
                                      />
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </OptionalPriceSection>

                              {presentationSecondaryPriceVisible ? (
                                <OptionalPriceSection
                                  visible={presentationTertiaryPriceVisible}
                                  addLabel={t("form.actions.addThirdPrice")}
                                  onAdd={() =>
                                    setPresentationTertiaryPriceVisibility((prev) => ({
                                      ...prev,
                                      [field.id]: true,
                                    }))
                                  }
                                  onRemove={() =>
                                    removePresentationTertiaryPrice(index, field.id)
                                  }
                                >
                                  <FormField
                                    control={form.control}
                                    name={`presentations.${index}.tertiary_price`}
                                    render={({ field: f }) => (
                                      <FormItem>
                                        <FormLabel>{t("form.fields.price3")}</FormLabel>
                                        <CurrencyField
                                          label={t("form.fields.price3")}
                                          config={countryConfig}
                                          hasForm={false}
                                          value={toNum(f.value)}
                                          onChange={(v) => f.onChange(v ?? "")}
                                          name={f.name}
                                          onBlur={f.onBlur}
                                          inputRef={f.ref}
                                          placeholder="0"
                                        />
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </OptionalPriceSection>
                              ) : (
                                <div className="hidden sm:block" />
                              )}
                            </>
                          );
                        })()}
                      </div>

                      {typeof presentationRowError === "string" ? (
                        <p className="text-sm text-destructive">
                          {presentationRowError}
                        </p>
                      ) : null}
                    </div>
                  );
                })}

                <FormField
                  control={form.control}
                  name="presentations"
                  render={() => (
                    <FormItem>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
