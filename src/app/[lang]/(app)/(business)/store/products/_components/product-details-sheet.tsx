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
  SheetTrigger,
} from "@/components/ui/sheet";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { formatMoneyDisplay } from "@/lib/finance/money";
import { CurrencyField } from "@features/pos";
import {
  ProductTaxFields,
  useProductsStore,
  useUpdateVariantProduct,
} from "@features/inventory";
import {
  removeProductImageFile,
  uploadProductImageFile,
} from "@features/inventory/lib/product-image-storage";
import { Product } from "@features/inventory";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconX } from "@tabler/icons-react";
import { Barcode, Package2, Tag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { useUpdateProduct } from "@features/inventory";
import { toast } from "sonner";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import { useTranslation } from "react-i18next";
import { useStore } from "@features/stores";
import {
  getDefaultProductTaxUiState,
  getProductTaxPreviewRate,
  mapProductTaxRecordToUiState,
  mapProductTaxUiStateToPayload,
  validateProductTaxUiState,
} from "@/lib/product-tax/product-tax";
import {
  hasOptionalPriceValue,
  OptionalPriceSection,
} from "./optional-price-section";
import { useFocusFirstFormError } from "@/lib/forms/use-focus-first-form-error";

type EffectiveKind = "simple" | "packaged" | "bulk" | "variant_parent" | "variant_child";

function getEffectiveKind(p: Product | null): EffectiveKind {
  if (!p) return "simple";
  if (p.product_kind === "bulk") return "bulk";
  if (p.product_kind === "variant") return "variant_parent";
  if (p.product_kind === "variant_child") return "variant_child";
  if (p.product_kind === "presentation") return "packaged";
  return "simple";
}

function toNumberOrNull(value: unknown) {
  if (value === "" || value === undefined || value === null) return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

const SHEET_TITLES: Record<EffectiveKind, string> = {
  simple: "Editar producto",
  packaged: "Editar producto con presentaciones",
  bulk: "Editar producto a granel",
  variant_parent: "Editar producto con variantes",
  variant_child: "Editar variante",
};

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
  const unitSet = new Set(["ML", "L", "G", "KG", "MG", "OZ", "LB", "UND", "U"]);

  let quantityToken =
    parts.find((part) => /^\d+(ML|L|G|KG|MG|OZ|LB|UND|U)$/.test(part)) ?? "";

  if (!quantityToken) {
    for (let i = 0; i < parts.length - 1; i++) {
      if (/^\d+$/.test(parts[i]) && unitSet.has(parts[i + 1])) {
        quantityToken = `${parts[i]}${parts[i + 1]}`;
        break;
      }
    }
  }

  const words = parts.filter((part, index) => {
    if (/^\d+(ML|L|G|KG|MG|OZ|LB|UND|U)$/.test(part)) return false;
    if (/^\d+$/.test(part) && unitSet.has(parts[index + 1] || "")) return false;
    if (unitSet.has(part) && /^\d+$/.test(parts[index - 1] || "")) return false;
    if (/^\d+$/.test(part)) return false;
    return true;
  });

  let prefix = "";
  if (words.length >= 2) {
    prefix = words
      .slice(0, 3)
      .map((word) => word[0])
      .join("");
  } else if (words.length === 1) {
    prefix = words[0].slice(0, 2);
  } else {
    prefix = parts[0].slice(0, 2);
  }

  const rawSku = quantityToken ? `${prefix}-${quantityToken}` : prefix;
  return normalizeSkuInput(rawSku);
}

const attributeSchema = z.object({
  key: z.string().optional(),
  value: z.string().optional(),
});

function variantAttributesToEntries(
  attributes: Record<string, string> | undefined,
) {
  const entries = Object.entries(attributes ?? {});
  return entries.length > 0
    ? entries.map(([key, value]) => ({ key, value }))
    : [{ key: "", value: "" }];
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

const requiredCostSchema = z.preprocess(
  (value) => toNumberOrNull(value),
  z.number({
    required_error: "El costo es obligatorio",
    invalid_type_error: "El costo es obligatorio",
  }),
);

export function ProductDetailsSheet({
  children,
  storeCountry,
  isOpen,
  onClose,
  product,
}: {
  children: React.ReactNode;
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  storeCountry: string;
}) {
  const { t } = useTranslation("app-store-products");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showPrice2, setShowPrice2] = useState(false);
  const [showPrice3, setShowPrice3] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const skuManualOverrideRef = useRef(false);
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const resolvedStoreCountry = activeStoreCountry ?? storeCountry;
  const countryConfig = POS_COUNTRY_CONFIG[resolvedStoreCountry];
  const { updateProduct } = useUpdateProduct();
  const { updateVariantProduct } = useUpdateVariantProduct();
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const [loading, setLoading] = useState(false);
  const [imageWasRemoved, setImageWasRemoved] = useState(false);

  const effectiveKind = getEffectiveKind(product);
  const requiresTaxSelection =
    effectiveKind !== "variant_parent" && effectiveKind !== "variant_child";
  const isVariantChild = effectiveKind === "variant_child";

  const productSchema = z
    .object({
      name: z.string().min(2, t("form.errors.nameRequired")),
      description: z.string().optional(),
      sku: z.string().optional(),
      barcode: z.string().optional(),
      variant_attributes: z.array(attributeSchema).default([{ key: "", value: "" }]),
      has_expiration: z.boolean().optional(),
      price: z
        .union([z.number(), z.string()])
        .refine((value) => toNumberOrNull(value) !== null, {
          message: t("form.errors.priceRequired"),
        }),
      price_2: z.union([z.number(), z.string()]).nullable(),
      price_3: z.union([z.number(), z.string()]).nullable(),
      cost_price: requiredCostSchema,
      tax_option_id: requiresTaxSelection
        ? z.string().trim().min(1, t("form.taxUi.errors.selectionRequired"))
        : z.string().optional(),
      tax_rate_manual: z.string().optional(),
      image: z.any().optional(),
    })
    .superRefine((values, ctx) => {
      if (requiresTaxSelection) {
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
      }

      if (!isVariantChild) return;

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

  type ProductFormValues = z.infer<typeof productSchema>;

  const form = useForm<any>({
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      price_2: null,
      price_3: null,
      sku: "",
      barcode: "",
      cost_price: 0,
      tax_option_id: getDefaultProductTaxUiState().taxOptionId,
      tax_rate_manual: getDefaultProductTaxUiState().taxRateManual,
      has_expiration: false,
    },
  });
  const { formRef, focusField, focusFirstError } = useFocusFirstFormError(form);

  const {
    fields: variantAttributeFields,
    append: appendVariantAttribute,
    remove: removeVariantAttribute,
  } = useFieldArray({
    control: form.control as any,
    name: "variant_attributes",
  });

  const price = form.watch("price");
  const price2Raw = form.watch("price_2");
  const price3Raw = form.watch("price_3");
  const taxOptionId = form.watch("tax_option_id");
  const taxRateManual = form.watch("tax_rate_manual");

  const tax = getProductTaxPreviewRate(
    resolvedStoreCountry,
    {
      taxOptionId: taxOptionId ?? "",
      taxRateManual: taxRateManual ?? "",
    },
    t,
  );

  const withTax = (v: unknown) => {
    const base = toNumberOrNull(v);
    if (base === null) return null;

    const taxAmount = base * (tax / 100);

    return base + taxAmount;
  };

  function formatSummary(value: number | null) {
    if (value === null) return "";
    return formatMoneyDisplay(value, resolvedStoreCountry);
  }

  const price2 = toNumberOrNull(price2Raw);
  const price3 = toNumberOrNull(price3Raw);
  const showTaxFields = effectiveKind !== "variant_parent" && !isVariantChild;
  const showPriceSummary = effectiveKind !== "variant_parent" && !isVariantChild;
  const price2Visible = showPrice2 || hasOptionalPriceValue(price2Raw);
  const price3Visible = showPrice3 || hasOptionalPriceValue(price3Raw);

  function removePrice2() {
    form.setValue("price_2", null);
    form.setValue("price_3", null);
    setShowPrice3(false);
    setShowPrice2(false);
  }

  function removePrice3() {
    form.setValue("price_3", null);
    setShowPrice3(false);
  }

  async function onSubmit(values: ProductFormValues) {
    if (!product) return;
    if (!productPermissions.update) {
      toast.error(t("form.errors.noUpdatePermission"));
      return;
    }

    const normalizedSku = normalizeSkuInput(String(values.sku || ""));
    const fallbackSku = toSkuFromName(values.name);
    const finalSku =
      normalizedSku || fallbackSku || `SKU-${Date.now().toString().slice(-6)}`;

    setLoading(true);
    onClose();

    let result:
      | { success: boolean; error?: string; warning?: string }
      | undefined;

    try {
      if (effectiveKind === "variant_child") {
      const parentProductId =
        typeof product.parent_product_id === "string" &&
        product.parent_product_id.trim().length > 0
          ? product.parent_product_id
          : null;

      if (!parentProductId) {
        toast.error("No se encontró el producto padre de la variante");
        setLoading(false);
        return;
      }

      let childImageUrl = product.image_url || null;

      if (imageWasRemoved && !imageFile && product.image_url) {
        await removeProductImageFile(product.image_url);
        childImageUrl = null;
      }

      if (imageFile) {
        childImageUrl = await uploadProductImageFile({
          storeId: product.store_id,
          targetId: product.id,
          imageFile,
        });
      }

        result = await updateVariantProduct(parentProductId, {
        children: [
          {
            id: product.id,
            name: values.name,
            description: values.description?.trim() || null,
            sku: finalSku,
            barcode: values.barcode?.trim() || null,
            image_url: childImageUrl,
            price: toNumberOrNull(values.price) ?? 0,
            secondary_price: toNumberOrNull(values.price_2),
            tertiary_price: toNumberOrNull(values.price_3),
            cost_price: toNumberOrNull(values.cost_price),
            variant_attributes: parseAttributeEntries(values.variant_attributes),
            has_expiration: values.has_expiration ?? product.has_expiration ?? false,
            is_visible_public: product.is_visible_public ?? false,
          },
        ],
        });
      } else {
        const fiscalPayload = mapProductTaxUiStateToPayload(
          resolvedStoreCountry,
          {
            taxOptionId: values.tax_option_id ?? "",
            taxRateManual: values.tax_rate_manual ?? "",
          },
          t,
        );

        if (!fiscalPayload.success) {
          form.setError(fiscalPayload.field, {
            message: t(`form.taxUi.errors.${fiscalPayload.errorKey}`),
          });
          focusField(fiscalPayload.field);
          setLoading(false);
          return;
        }

        result = await updateProduct(
          product.id,
          {
            ...values,
            sku: finalSku,
            description: values.description?.trim() || null,
            ...fiscalPayload.payload,
          },
          imageFile,
          imageWasRemoved,
        );
      }
    } catch (error: any) {
      toast.error(`${t("form.messages.errorPrefix")}: ${error?.message || "Error"}`);
      setLoading(false);
      return;
    }

    if (result.success) {
      toast.success(t("form.messages.updated"));
      if (result.warning) {
        toast.error(result.warning);
      }
    } else {
      console.log(result.error);
      toast.error(`${t("form.messages.errorPrefix")}: ${result.error}`);
    }

    form.reset();
    skuManualOverrideRef.current = false;
    setLoading(false);
  }

  useEffect(() => {
    if (product && isOpen) {
      const initialImageUrl = product.image_url || null;

      form.reset({
        image: initialImageUrl,
      });

      setImagePreview(initialImageUrl);
    }
  }, [product, isOpen, form]);

  useEffect(() => {
    if (product && isOpen) {
      const incomingSku = normalizeSkuInput(product.sku || "");
      const suggestedSku = toSkuFromName(product.name || "");
      const taxUiState = mapProductTaxRecordToUiState(
        resolvedStoreCountry,
        product,
      );
      skuManualOverrideRef.current =
        incomingSku !== "" && incomingSku !== suggestedSku;

      form.reset({
        name: product.name,
        description: product.description || "",
        sku: product.sku || "",
        barcode: product.barcode || "",
        variant_attributes: variantAttributesToEntries(product.variant_attributes),
        price: product.price,
        price_2: product.secondary_price,
        price_3: product.tertiary_price,
        cost_price: product.cost_price ?? 0,
        tax_option_id: taxUiState.taxOptionId,
        tax_rate_manual: taxUiState.taxRateManual,
        has_expiration: product.has_expiration,
        image: product.image_url,
      });
    }

    setShowPrice2(hasOptionalPriceValue(product?.secondary_price));
    setShowPrice3(hasOptionalPriceValue(product?.tertiary_price));
  }, [product, isOpen, form, resolvedStoreCountry]);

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
          form.setValue("image", file);
          setCropOpen(false);
          setRawImage(null);
        }}
      />
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetTrigger asChild>{children}</SheetTrigger>

        <SheetContent
          side="right"
          className="flex flex-col gap-0 p-0 h-dvh max-w-125!"
        >
          <SheetHeader>
            <SheetTitle>{SHEET_TITLES[effectiveKind]}</SheetTitle>
            <SheetDescription>
              {product?.name || t("form.update.noName")}
            </SheetDescription>
          </SheetHeader>
          <div className="grid flex-1 overflow-y-auto auto-rows-min gap-6 px-4 pb-4">
            <Form {...form}>
              <form
                ref={formRef}
                onSubmit={form.handleSubmit(onSubmit, focusFirstError)}
                noValidate
                className="mt-6 space-y-8"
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

                  {isVariantChild ? (
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descripción</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Descripción de la variante"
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
                  ) : null}
                </section>

                {/* ───────────────────────
               Precios (oculto para variant_parent)
            ─────────────────────── */}
                {isVariantChild && product?.parent_product_name && (
                  <div className="rounded-md border bg-muted/30 px-3 py-2 text-sm">
                    <span className="text-muted-foreground">Producto padre: </span>
                    <span className="font-medium">{product.parent_product_name}</span>
                  </div>
                )}

                {isVariantChild ? (
                  <div className="space-y-3" data-error-anchor="variant_attributes">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Atributos</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => appendVariantAttribute({ key: "", value: "" })}
                      >
                        Agregar atributo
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
                            <FormLabel>Atributo</FormLabel>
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
                            <FormLabel>Valor</FormLabel>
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
                                  form.setValue("variant_attributes", [{ key: "", value: "" }]);
                                  return;
                                }
                                removeVariantAttribute(index);
                              }}
                            >
                              <IconX className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <FormMessage>
                      {form.formState.errors.variant_attributes?.message as string}
                    </FormMessage>
                  </div>
                ) : null}

                {effectiveKind !== "variant_parent" && (
                <><section className="space-y-4">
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

                  <OptionalPriceSection
                    visible={price2Visible}
                    addLabel={t("form.actions.addSecondPrice")}
                    onAdd={() => {
                      setShowPrice2(true);
                      form.setValue("price_2", 0);
                    }}
                    onRemove={removePrice2}
                  >
                      <FormField
                        control={form.control}
                        name="price_2"
                        render={({ field }) => (
                          <FormItem>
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <OptionalPriceSection
                        visible={price3Visible}
                        addLabel={t("form.actions.addThirdPrice")}
                        onAdd={() => {
                          setShowPrice3(true);
                          form.setValue("price_3", 0);
                        }}
                        onRemove={removePrice3}
                      >
                        <FormField
                          control={form.control}
                          name="price_3"
                          render={({ field }) => (
                            <FormItem>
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
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </OptionalPriceSection>
                  </OptionalPriceSection>

                  {/* Cost & Tax */}
                  {productPermissions.viewCost ? (
                    <div className="w-full">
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
                    </div>
                  ) : null}

                  {showTaxFields ? (
                    <div className="max-w-xl">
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
                    </div>
                  ) : null}
                </section>

                {showPriceSummary ? (
                <section className="space-y-3 rounded-md border bg-muted/30 p-4">
                  <h5 className="text-sm font-medium">
                    {t("form.summary.title")}
                  </h5>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {t("form.fields.price")}
                      </span>
                      <span className="font-medium">
                        {formatSummary(Number(price))} →{" "}
                        {formatSummary(withTax(price))}
                      </span>
                    </div>

                    {price2 !== null && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          {t("form.fields.price2")}
                        </span>
                        <span className="font-medium">
                          {formatSummary(price2)} →{" "}
                          {formatSummary(withTax(price2))}
                        </span>
                      </div>
                    )}

                    {price3 !== null && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          {t("form.fields.price3")}
                        </span>
                        <span className="font-medium">
                          {formatSummary(price3)} →{" "}
                          {formatSummary(withTax(price3))}
                        </span>
                      </div>
                    )}
                  </div>

                  {tax > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {t("form.summary.includesTax")}
                    </p>
                  )}
                </section>
                ) : null}
                </>) /* end effectiveKind !== variant_parent */}


                <div className="flex w-full justify-between gap-5">
                  <Button
                    onClick={onClose}
                    type="button"
                    variant="secondary"
                    disabled={loading}
                  >
                    {t("actions.close")}
                  </Button>
                  <Button type="submit" disabled={loading}>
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
