"use client";

import { ImageCropModal } from "@/components/common/image-crop-modal";
import { ImageUploader } from "@/components/common/image-uploader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  SheetTrigger,
} from "@/components/ui/sheet";
import { CurrencyField } from "@features/pos";
import {
  ProductTaxFields,
  useCreateProduct,
  useMeasureUnits,
} from "@features/inventory";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import { usePlanLimit } from "@features/billing";
import { useBillingUsageStore } from "@features/billing";
import {
  getDefaultProductTaxUiState,
  mapProductTaxUiStateToPayload,
  validateProductTaxUiState,
} from "@/lib/product-tax/product-tax";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconPlus, IconX } from "@tabler/icons-react";
import {
  Box, Package, Package2, Database, Wine, ShoppingBag, Pill,
  Puzzle, Scroll, FlaskConical, Mail, Layers, LayoutGrid,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import {
  applyOptimisticProductToStoreBusinessOverview,
  rollbackOptimisticProductToStoreBusinessOverview,
  useActiveStoreEnvironment,
} from "@features/stores";
import { useStore } from "@features/stores";
import {
  getSandboxProductLimitByStatus,
  useSandboxProductQuota,
} from "@features/inventory";
import {
  hasOptionalPriceValue,
  OptionalPriceSection,
} from "./optional-price-section";
import { DESCRIPTION_MAX_LENGTH } from "./product-form-constants";
import { useFocusFirstFormError } from "@/lib/forms/use-focus-first-form-error";
import {
  createEmptyPresentationDraft,
  type PresentationDraft,
  PresentationDraftSheet,
} from "./presentation-draft-sheet";
import { PresentationDraftCard } from "./presentation-draft-card";

export type ProductCreateFormKind =
  | "simple"
  | "packaged"
  | "bulk"
  | "variant";

const PRODUCT_KIND_COPY: Record<
  ProductCreateFormKind,
  { title: string; description: string }
> = {
  simple: {
    title: "Producto simple",
    description: "Ideal si vendes una sola unidad por cada producto, como una botella, un paquete o una pieza.",
  },
  packaged: {
    title: "Producto con presentaciones",
    description:
      "Úsalo cuando un mismo producto se vende en formatos como unidad, caja, paquete o blister.",
  },
  bulk: {
    title: "Producto a granel",
    description:
      "Para productos que vendes por peso, volumen o medida, como kilos, libras, litros o metros.",
  },
  variant: {
    title: "Producto con variantes",
    description:
      "Para productos con opciones como talla, color, sabor u otras combinaciones que se venden por separado.",
  },
};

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



function toNumberOrNull(value: unknown) {
  if (value === "" || value === undefined || value === null) return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

const requiredCostSchema = z.preprocess(
  (value) => toNumberOrNull(value),
  z.number({
    required_error: "El costo es obligatorio",
    invalid_type_error: "El costo es obligatorio",
  }),
);

function extractRpcCode(value: unknown) {
  const message =
    typeof value === "string"
      ? value
      : value && typeof value === "object" && "message" in value
        ? String((value as { message?: unknown }).message ?? "")
        : "";

  const matches = message.match(/[A-Z_]{3,}/g);
  return matches?.[0] ?? null;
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

function parseVariantAttributes(
  raw:
    | Array<{
        key?: string;
        value?: string;
      }>
    | undefined,
) {
  return Object.fromEntries(
    (raw ?? []).flatMap((entry) => {
      const normalizedKey = entry.key?.trim();
      const normalizedValue = entry.value?.trim();
      if (!normalizedKey || !normalizedValue) return [];
      return [[normalizedKey, normalizedValue]];
    }),
  );
}

function mapPresentationDraftToFormValue(presentation: PresentationDraft) {
  return {
    name: presentation.name,
    sku: presentation.sku,
    barcode: presentation.barcode,
    price: presentation.price,
    secondary_price: presentation.secondary_price ?? "",
    tertiary_price: presentation.tertiary_price ?? "",
    unit_factor: presentation.unit_factor,
  };
}

function mapPresentationFormValueToDraft(
  presentation:
    | {
        name?: string;
        sku?: string;
        barcode?: string;
        price?: number | string;
        secondary_price?: number | string;
        tertiary_price?: number | string;
        unit_factor?: number | string;
      }
    | undefined,
): PresentationDraft {
  return {
    id: createEmptyPresentationDraft().id,
    name: presentation?.name ?? "",
    sku: presentation?.sku ?? "",
    barcode: presentation?.barcode ?? "",
    price: presentation?.price ?? "",
    secondary_price: presentation?.secondary_price ?? null,
    tertiary_price: presentation?.tertiary_price ?? null,
    unit_factor: presentation?.unit_factor ?? "",
  };
}

function getPresentationDraftErrorMessage(error: unknown) {
  if (!error || typeof error !== "object") return undefined;

  const typedError = error as {
    message?: unknown;
    name?: { message?: unknown };
    price?: { message?: unknown };
    unit_factor?: { message?: unknown };
  };

  const candidates = [
    typedError.message,
    typedError.name?.message,
    typedError.price?.message,
    typedError.unit_factor?.message,
  ];

  return candidates.find(
    (candidate): candidate is string => typeof candidate === "string",
  );
}

function buildSchema(
  kind: ProductCreateFormKind,
  country: string,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  const requiredPriceSchema = z.preprocess(
    (value) => toNumberOrNull(value),
    z.number({
      required_error: t("form.errors.priceRequired"),
      invalid_type_error: t("form.errors.priceRequired"),
    }),
  );

  return z
    .object({
      name: z.string().min(2, t("form.errors.nameRequired")),
      description: z
        .string()
        .max(
          DESCRIPTION_MAX_LENGTH,
          t("form.errors.descriptionTooLong", { max: DESCRIPTION_MAX_LENGTH }),
        )
        .optional(),
      sku: z.string().optional(),
      barcode: z.string().optional(),
      has_expiration: z.boolean().optional(),
      is_visible_public: z.boolean().optional(),
      price: requiredPriceSchema,
      price_2: z.union([z.number(), z.string()]).optional(),
      price_3: z.union([z.number(), z.string()]).optional(),
      cost_price: requiredCostSchema,
      inventory_unit_label: z.string().optional(),
      tax_option_id: z.string().trim().min(1, t("form.taxUi.errors.selectionRequired")),
      tax_rate_manual: z.string().optional(),
      quantity_step: z.union([z.number(), z.string()]).optional(),
      min_quantity: z.union([z.number(), z.string()]).optional(),
      stock_unit_factor: z.union([z.number(), z.string()]).optional(),
      measure_unit_code: z.string().optional(),
      allows_fraction: z.boolean().optional(),
      presentations: z
        .array(
          z.object({
            name: z.string().optional(),
            sku: z.string().optional(),
            barcode: z.string().optional(),
            price: z.union([z.number(), z.string()]).optional(),
            secondary_price: z.union([z.number(), z.string()]).optional(),
            tertiary_price: z.union([z.number(), z.string()]).optional(),
            unit_factor: z.union([z.number(), z.string()]).optional(),
          }),
        )
        .default([]),
      variants: z
        .array(
          z.object({
            name: z.string().optional(),
            sku: z.string().optional(),
            barcode: z.string().optional(),
            price: z.union([z.number(), z.string()]).optional(),
            cost_price: requiredCostSchema,
            attributes: z
              .array(
                z.object({
                  key: z.string().optional(),
                  value: z.string().optional(),
                }),
              )
              .default([]),
          }),
        )
        .default([]),
    })
    .superRefine((values, ctx) => {
      const taxValidation = validateProductTaxUiState(
        country,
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

      if (kind === "packaged") {
        (values.presentations ?? []).forEach((item, index) => {
          const hasAnyPresentationValue = Boolean(
            item.name?.trim() ||
              item.sku?.trim() ||
              item.barcode?.trim() ||
              toNumberOrNull(item.price) !== null ||
              toNumberOrNull(item.secondary_price) !== null ||
              toNumberOrNull(item.tertiary_price) !== null ||
              toNumberOrNull(item.unit_factor) !== null,
          );

          if (!hasAnyPresentationValue) return;

          if (!item.name?.trim()) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["presentations", index, "name"],
              message: t("form.errors.nameRequired"),
            });
          }

          if (toNumberOrNull(item.price) === null) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["presentations", index, "price"],
              message: t("form.errors.priceRequired"),
            });
          }

          if (toNumberOrNull(item.unit_factor) === null) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["presentations", index, "unit_factor"],
              message: "La cantidad es obligatoria",
            });
          }
        });

        const validPresentations = values.presentations.filter(
          (item) =>
            item.name?.trim() &&
            toNumberOrNull(item.price) !== null &&
            toNumberOrNull(item.unit_factor) !== null,
        );

        if (!values.inventory_unit_label?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["inventory_unit_label"],
            message: "La unidad inventariable es obligatoria",
          });
        }

        if (validPresentations.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["presentations"],
            message: "Agrega al menos una presentación válida",
          });
        }
      }

      if (kind === "bulk") {
        if (!values.inventory_unit_label?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["inventory_unit_label"],
            message: "La unidad de venta es obligatoria",
          });
        }

        if (toNumberOrNull(values.quantity_step) === null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["quantity_step"],
            message: "El paso mínimo es obligatorio",
          });
        }

        if (toNumberOrNull(values.min_quantity) === null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["min_quantity"],
            message: "La cantidad mínima es obligatoria",
          });
        }
      }

      if (kind === "variant") {
        (values.variants ?? []).forEach((item, index) => {
          const hasAnyVariantValue = Boolean(
            item.name?.trim() ||
              item.sku?.trim() ||
              item.barcode?.trim() ||
              toNumberOrNull(item.price) !== null ||
              toNumberOrNull(item.cost_price) !== null ||
              item.attributes.some(
                (attribute) => attribute.key?.trim() || attribute.value?.trim(),
              ),
          );

          if (!hasAnyVariantValue) return;

          if (!item.name?.trim()) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["variants", index, "name"],
              message: t("form.errors.nameRequired"),
            });
          }

          if (toNumberOrNull(item.price) === null) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["variants", index, "price"],
              message: t("form.errors.priceRequired"),
            });
          }

          item.attributes.forEach((attribute, attributeIndex) => {
            const hasKey = Boolean(attribute.key?.trim());
            const hasValue = Boolean(attribute.value?.trim());

            if (hasKey && !hasValue) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["variants", index, "attributes", attributeIndex, "value"],
                message: "Completa el valor",
              });
            }

            if (!hasKey && hasValue) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["variants", index, "attributes", attributeIndex, "key"],
                message: "Completa el atributo",
              });
            }
          });

        });

        const validVariants = values.variants.filter(
          (item) =>
            item.name?.trim() &&
            toNumberOrNull(item.price) !== null &&
            toNumberOrNull(item.cost_price) !== null,
        );

        if (validVariants.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["variants"],
            message: "Agrega al menos una variante vendible",
          });
        }
      }
    });
}

type ProductSheetProps = {
  children?: React.ReactNode;
  storeCountry: string;
  isOpen: boolean;
  onClose: () => void;
  productType?: ProductCreateFormKind;
};

export default function ProductSheet({
  children,
  storeCountry,
  isOpen,
  onClose,
  productType = "simple",
}: ProductSheetProps) {
  const { t } = useTranslation("app-store-products");
  const packedBaseUnitOptions = PACKAGED_BASE_UNIT_VALUES.map((v) => ({
    value: v,
    label: t(`form.packaged.baseUnitOptions.${v}`),
  }));
  const { createProduct } = useCreateProduct();
  const { currentEmployee } = usePOSSession();
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const resolvedStoreCountry = activeStoreCountry ?? storeCountry;
  const countryConfig =
    POS_COUNTRY_CONFIG[resolvedStoreCountry] ?? POS_COUNTRY_CONFIG.US;
  const { environment } = useActiveStoreEnvironment(activeStoreId);
  const isSandboxEnvironment = environment === "sandbox";
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const productLimit = usePlanLimit("products");
  const usageData = useBillingUsageStore((state) => state.usage);
  const setBillingUsage = useBillingUsageStore((state) => state.setUsage);
  const sandboxQuota = useSandboxProductQuota(
    currentEmployee?.id,
    activeStoreId,
  );

  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [showPrice2, setShowPrice2] = useState(false);
  const [showPrice3, setShowPrice3] = useState(false);
  const [isPresentationSheetOpen, setIsPresentationSheetOpen] = useState(false);
  const [editingPresentationIndex, setEditingPresentationIndex] = useState<number | null>(
    null,
  );
  const [presentationSheetDraft, setPresentationSheetDraft] =
    useState<PresentationDraft | null>(null);
  const tempPreviewUrlRef = useRef<string | null>(null);
  const rawImageUrlRef = useRef<string | null>(null);

  const schema = useMemo(
    () => buildSchema(productType, resolvedStoreCountry, t),
    [productType, resolvedStoreCountry, t],
  );

  type ProductFormValues = z.input<ReturnType<typeof buildSchema>>;

  const defaultValues = useMemo<ProductFormValues>(() => ({
    name: "",
    description: "",
    sku: "",
    barcode: "",
    has_expiration: false,
    is_visible_public: false,
    price: "",
    price_2: "",
    price_3: "",
    cost_price: "",
    inventory_unit_label: productType === "bulk" ? "kg" : "unit",
    tax_option_id: getDefaultProductTaxUiState().taxOptionId,
    tax_rate_manual: getDefaultProductTaxUiState().taxRateManual,
    quantity_step: "0.001",
    min_quantity: "0.001",
    stock_unit_factor: "1",
    measure_unit_code: "",
    allows_fraction: true,
    presentations: [],
    variants:
      productType === "variant"
        ? [
            {
              name: "",
              sku: "",
              barcode: "",
              price: "",
              cost_price: "",
              attributes: [{ key: "", value: "" }],
            },
          ]
        : [],
  }), [productType]);

  const form = useForm<any>({
    resolver: zodResolver(schema) as any,
    defaultValues: defaultValues as any,
  });
  const { formRef, focusField, focusFirstError } = useFocusFirstFormError(form);

  const presentationsFieldArray = useFieldArray({
    control: form.control as any,
    name: "presentations",
  });

  const variantsFieldArray = useFieldArray({
    control: form.control as any,
    name: "variants",
  });

  const { units: bulkUnitOptions } = useMeasureUnits(resolvedStoreCountry);
  const bulkCreateUnitOptions = useMemo(
    () => bulkUnitOptions.filter((option) => option.value !== "unit"),
    [bulkUnitOptions],
  );
  const selectedBulkUnit = bulkCreateUnitOptions.find(
    (option) => option.value === form.watch("inventory_unit_label"),
  );
  const watchedPresentations = form.watch("presentations") ?? [];
  const price2Visible = showPrice2 || hasOptionalPriceValue(form.watch("price_2"));
  const price3Visible = showPrice3 || hasOptionalPriceValue(form.watch("price_3"));

  function removePrice2() {
    form.setValue("price_2", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("price_3", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setShowPrice2(false);
    setShowPrice3(false);
  }

  function removePrice3() {
    form.setValue("price_3", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setShowPrice3(false);
  }

  const addVariantAttribute = useCallback(
    (variantIndex: number) => {
      const current =
        form.getValues(`variants.${variantIndex}.attributes`) ?? [];
      form.setValue(`variants.${variantIndex}.attributes`, [
        ...current,
        { key: "", value: "" },
      ]);
    },
    [form],
  );

  const removeVariantAttribute = useCallback(
    (variantIndex: number, attributeIndex: number) => {
      const current =
        form.getValues(`variants.${variantIndex}.attributes`) ?? [];
      form.setValue(
        `variants.${variantIndex}.attributes`,
        current.filter((_: unknown, index: number) => index !== attributeIndex),
      );
    },
    [form],
  );

  const cleanupTemporaryPreviewUrl = useCallback(() => {
    if (!tempPreviewUrlRef.current) return;
    URL.revokeObjectURL(tempPreviewUrlRef.current);
    tempPreviewUrlRef.current = null;
  }, []);

  const cleanupRawImageUrl = useCallback(() => {
    if (!rawImageUrlRef.current) return;
    URL.revokeObjectURL(rawImageUrlRef.current);
    rawImageUrlRef.current = null;
  }, []);

  const resetCreateForm = useCallback(() => {
    form.reset(defaultValues);
    setImageFile(null);
    cleanupTemporaryPreviewUrl();
    cleanupRawImageUrl();
    setImagePreview(null);
    setCropOpen(false);
    setRawImage(null);
    setShowPrice2(false);
    setShowPrice3(false);
    setIsPresentationSheetOpen(false);
    setEditingPresentationIndex(null);
    setPresentationSheetDraft(null);
  }, [cleanupRawImageUrl, cleanupTemporaryPreviewUrl, defaultValues, form]);

  const handleOpenCreatePresentation = useCallback(() => {
    setEditingPresentationIndex(null);
    setPresentationSheetDraft(createEmptyPresentationDraft());
    setIsPresentationSheetOpen(true);
  }, []);

  const handleEditPresentation = useCallback(
    (index: number) => {
      setEditingPresentationIndex(index);
      setPresentationSheetDraft(
        mapPresentationFormValueToDraft(form.getValues(`presentations.${index}`)),
      );
      setIsPresentationSheetOpen(true);
    },
    [form],
  );

  const handleClosePresentationSheet = useCallback(() => {
    setIsPresentationSheetOpen(false);
    setEditingPresentationIndex(null);
    setPresentationSheetDraft(null);
  }, []);

  const handleSavePresentationDraft = useCallback(
    (draft: PresentationDraft) => {
      const nextValue = mapPresentationDraftToFormValue(draft);

      if (editingPresentationIndex === null) {
        presentationsFieldArray.append(nextValue, {
          shouldFocus: false,
        });
      } else {
        presentationsFieldArray.update(editingPresentationIndex, nextValue);
      }

      form.clearErrors("presentations");
    },
    [editingPresentationIndex, form, presentationsFieldArray],
  );

  const handleRemovePresentation = useCallback(
    (index: number) => {
      presentationsFieldArray.remove(index);
      form.clearErrors("presentations");
    },
    [form, presentationsFieldArray],
  );

  useEffect(() => {
    if (isOpen) return;
    handleClosePresentationSheet();
  }, [handleClosePresentationSheet, isOpen]);

  const handleFileSelect = useCallback(
    (file: File | null) => {
      if (!file) return;
      cleanupRawImageUrl();
      const url = URL.createObjectURL(file);
      rawImageUrlRef.current = url;
      setRawImage(url);
      setCropOpen(true);
    },
    [cleanupRawImageUrl],
  );

  const handleCropConfirm = useCallback(
    (file: File) => {
      setImageFile(file);
      cleanupRawImageUrl();
      cleanupTemporaryPreviewUrl();
      const temporaryPreview = URL.createObjectURL(file);
      tempPreviewUrlRef.current = temporaryPreview;
      setImagePreview(temporaryPreview);
      setCropOpen(false);
      setRawImage(null);
    },
    [cleanupRawImageUrl, cleanupTemporaryPreviewUrl],
  );

  const copy = PRODUCT_KIND_COPY[productType];
  const canUseBasePricing = productType !== "variant";
  const canUseImage = productType !== "variant";
  const showExpiration = productType !== "variant";

  useEffect(() => {
    if (!isSandboxEnvironment) return;
    form.setValue("is_visible_public", false, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [form, isSandboxEnvironment]);

  async function onSubmit(values: ProductFormValues) {
    if (!productPermissions.create) {
      toast.error(t("form.errors.noCreatePermission"));
      return;
    }

    if (
      environment !== "sandbox" &&
      productLimit.hasLimit &&
      productLimit.reached
    ) {
      toast.error(
        t("form.errors.productsLimitReached", {
          used: productLimit.used,
          limit: productLimit.limit,
        }),
      );
      return;
    }

    if (
      environment === "sandbox" &&
      sandboxQuota.limit !== null &&
      sandboxQuota.used >= sandboxQuota.limit
    ) {
      toast.error(
        t("form.errors.productsLimitReached", {
          used: sandboxQuota.used,
          limit: sandboxQuota.limit,
        }),
      );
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
      form.setError(fiscalPayload.field, {
        message: t(`form.taxUi.errors.${fiscalPayload.errorKey}`),
      });
      focusField(fiscalPayload.field);
      return;
    }

    const normalizedSku = normalizeSkuInput(String(values.sku || ""));
    const finalSku =
      normalizedSku || toSkuFromName(values.name) || `SKU-${Date.now().toString().slice(-6)}`;

    const payload =
      productType === "packaged"
        ? {
            kind: "packaged" as const,
            name: values.name,
            description: values.description?.trim() || null,
            sku: finalSku || undefined,
            barcode: values.barcode || undefined,
            price: toNumberOrNull(values.price) ?? 0,
            price_2: toNumberOrNull(values.price_2) ?? undefined,
            price_3: toNumberOrNull(values.price_3) ?? undefined,
            cost_price: toNumberOrNull(values.cost_price) ?? undefined,
            has_expiration: values.has_expiration ?? false,
            inventory_unit_label: values.inventory_unit_label || "unit",
            presentations: (values.presentations ?? [])
              .filter(
                (item) =>
                  item.name?.trim() &&
                  toNumberOrNull(item.price) !== null &&
                  toNumberOrNull(item.unit_factor) !== null,
              )
              .map((item, index) => ({
                name: item.name!.trim(),
                sku: normalizeSkuInput(item.sku || "") || null,
                barcode: item.barcode?.trim() || null,
                price: toNumberOrNull(item.price) ?? 0,
                secondary_price: toNumberOrNull(item.secondary_price),
                tertiary_price: toNumberOrNull(item.tertiary_price),
                unit_factor: toNumberOrNull(item.unit_factor) ?? 1,
                is_default: index === 0 ? false : false,
                is_active: true,
              })),
            is_visible_public: isSandboxEnvironment
              ? false
              : (values.is_visible_public ?? false),
            employee_id: currentEmployee?.id,
            ...fiscalPayload.payload,
          }
        : productType === "bulk"
          ? {
              kind: "bulk" as const,
              name: values.name,
              description: values.description?.trim() || null,
              sku: finalSku || undefined,
              barcode: values.barcode || undefined,
              price: toNumberOrNull(values.price) ?? 0,
              price_2: toNumberOrNull(values.price_2) ?? undefined,
              price_3: toNumberOrNull(values.price_3) ?? undefined,
              cost_price: toNumberOrNull(values.cost_price) ?? undefined,
              has_expiration: values.has_expiration ?? false,
              inventory_unit_label: values.inventory_unit_label || "kg",
              measure_unit_code: selectedBulkUnit?.measureUnitCode ?? "kg",
              quantity_step: toNumberOrNull(values.quantity_step) ?? 0.001,
              min_quantity:
                toNumberOrNull(values.min_quantity) ??
                toNumberOrNull(values.quantity_step) ??
                0.001,
              stock_unit_factor: 1,
              allows_fraction: values.allows_fraction ?? true,
              is_visible_public: isSandboxEnvironment
                ? false
                : (values.is_visible_public ?? false),
              employee_id: currentEmployee?.id,
              ...fiscalPayload.payload,
            }
          : productType === "variant"
            ? {
                kind: "variant" as const,
                name: values.name,
                description: values.description?.trim() || null,
                is_visible_public: isSandboxEnvironment
                  ? false
                  : (values.is_visible_public ?? false),
                variant_attributes: {},
                children: (values.variants ?? [])
                  .filter(
                    (item) =>
                      item.name?.trim() &&
                      toNumberOrNull(item.price) !== null &&
                      toNumberOrNull(item.cost_price) !== null,
                  )
                  .map((item, index) => ({
                    name: item.name!.trim(),
                    sku:
                      normalizeSkuInput(item.sku || "") ||
                      `${toSkuFromName(values.name)}-${index + 1}`,
                    barcode: item.barcode?.trim() || null,
                    price: toNumberOrNull(item.price) ?? 0,
                    cost_price: toNumberOrNull(item.cost_price),
                    variant_attributes: parseVariantAttributes(item.attributes),
                  })),
                employee_id: currentEmployee?.id,
                ...fiscalPayload.payload,
              }
            : {
                kind: "simple" as const,
                name: values.name,
                description: values.description?.trim() || null,
                sku: finalSku || undefined,
                barcode: values.barcode || undefined,
                price: toNumberOrNull(values.price) ?? 0,
                price_2: toNumberOrNull(values.price_2) ?? undefined,
                price_3: toNumberOrNull(values.price_3) ?? undefined,
                cost_price: toNumberOrNull(values.cost_price) ?? undefined,
                has_expiration: values.has_expiration ?? false,
                is_visible_public: isSandboxEnvironment
                  ? false
                  : (values.is_visible_public ?? false),
                employee_id: currentEmployee?.id,
                ...fiscalPayload.payload,
              };

    setLoading(true);
    onClose();
    const storeIdForOverview = activeStoreId ?? null;
    if (storeIdForOverview) {
      applyOptimisticProductToStoreBusinessOverview(
        storeIdForOverview,
        environment,
      );
    }

    const result = await createProduct(payload as any, canUseImage ? imageFile : null);

    if (result?.success) {
      if (usageData) {
        setBillingUsage({
          ...usageData,
          usage: {
            ...usageData.usage,
            products: (usageData.usage.products ?? 0) + 1,
          },
        });
      }
      resetCreateForm();
      toast.success(t("form.messages.created"));
      if (result.warning) {
        toast.error(result.warning);
      }
    } else {
      if (storeIdForOverview) {
        rollbackOptimisticProductToStoreBusinessOverview(
          storeIdForOverview,
          environment,
        );
      }
      const rpcCode = extractRpcCode(result?.error);
      if (
        environment === "sandbox" &&
        rpcCode === "PLAN_LIMIT_REACHED_PRODUCTS"
      ) {
        const fallbackLimit =
          sandboxQuota.limit ??
          getSandboxProductLimitByStatus(sandboxQuota.status) ??
          100;
        toast.error(
          t("form.errors.productsLimitReached", {
            used: sandboxQuota.used,
            limit: fallbackLimit,
          }),
        );
      } else {
        toast.error(
          typeof result?.error === "string"
            ? result.error
            : t("form.messages.createError"),
        );
      }
    }

    setLoading(false);
  }

  return (
    <>
      <PresentationDraftSheet
        isOpen={isPresentationSheetOpen}
        onClose={handleClosePresentationSheet}
        onSave={handleSavePresentationDraft}
        initialPresentation={presentationSheetDraft}
        storeCountry={resolvedStoreCountry}
        inventoryUnitLabel={form.watch("inventory_unit_label") || "unit"}
        parentProductName={form.watch("name") || ""}
      />

      <ImageCropModal
        open={cropOpen}
        imageSrc={rawImage}
        onClose={() => {
          setCropOpen(false);
          setRawImage(null);
          cleanupRawImageUrl();
        }}
        onConfirm={handleCropConfirm}
      />

      <Sheet
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <SheetTrigger asChild>{children}</SheetTrigger>
        <SheetContent side="right" className="flex h-dvh max-w-125! flex-col gap-0 p-0">
          <SheetHeader>
            <SheetTitle>{copy.title}</SheetTitle>
            <SheetDescription>{copy.description}</SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-4 pb-6">
            <Form {...form}>
              <form
                ref={formRef}
                onSubmit={form.handleSubmit(onSubmit, focusFirstError)}
                noValidate
                className="space-y-8 pt-6"
              >
                {canUseImage ? (
                  <FieldGroup>
                    <Field>
                      <FieldContent>
                        <FieldTitle>Imagen del producto</FieldTitle>
                        <FieldDescription>
                          Agrega una foto para reconocerlo más rápido en inventario y POS.
                        </FieldDescription>
                      </FieldContent>
                      <div className="pt-2">
                    <ImageUploader
                      previewUrl={imagePreview}
                      maxSizeMB={3}
                      onRemove={() => {
                        setImageFile(null);
                        cleanupTemporaryPreviewUrl();
                        setImagePreview(null);
                      }}
                      onFileSelect={handleFileSelect}
                    />
                      </div>
                    </Field>
                  </FieldGroup>
                ) : null}

                <FieldSet className="rounded-xl border p-4">
                  <h3 className="text-sm font-semibold">
                    {t("form.sections.basicData")}
                  </h3>

                  <FieldGroup>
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
                            <Input
                              {...field}
                              placeholder={
                                productType === "bulk"
                                  ? t("form.bulk.namePlaceholder")
                                  : t("form.packaged.namePlaceholder")
                              }
                            />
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
                            <Textarea
                              rows={4}
                              maxLength={DESCRIPTION_MAX_LENGTH}
                              className="min-h-24 resize-y"
                              placeholder={t("form.fields.descriptionPlaceholder")}
                              value={field.value ?? ""}
                              onChange={(event) =>
                                field.onChange(
                                  event.target.value.slice(0, DESCRIPTION_MAX_LENGTH),
                                )
                              }
                              onBlur={field.onBlur}
                              name={field.name}
                              ref={field.ref}
                            />
                          </FormControl>
                          <div className="flex items-center justify-between gap-3">
                            <FieldDescription className="text-xs">
                              {t("form.fields.descriptionHelp")}
                            </FieldDescription>
                            <span className="text-xs tabular-nums text-muted-foreground">
                              {String(field.value ?? "").length}/{DESCRIPTION_MAX_LENGTH}
                            </span>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {canUseBasePricing ? (
                      <>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="sku"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t("form.fields.sku")}</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder={t("form.fields.skuAutoGenerated")}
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
                                  placeholder={t("form.fields.scanOrType")}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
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
                                config={countryConfig}
                                hasForm={false}
                                value={toNumberOrNull(field.value) ?? null}
                                onChange={(value) => field.onChange(value ?? "")}
                                name={field.name}
                                onBlur={field.onBlur}
                                inputRef={field.ref}
                                placeholder="0"
                              />
                              <FieldDescription>
                                Precio de venta base. Los impuestos se calculan al momento de vender.
                              </FieldDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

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
                                value={toNumberOrNull(field.value) ?? null}
                                onChange={(value) => field.onChange(value ?? "")}
                                name={field.name}
                                onBlur={field.onBlur}
                                inputRef={field.ref}
                                placeholder="0"
                              />
                              <FieldDescription>
                                Costo de compra o reposición.
                              </FieldDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="space-y-4">
                        <OptionalPriceSection
                          visible={price2Visible}
                          addLabel={t("form.actions.addSecondPrice")}
                          onAdd={() => setShowPrice2(true)}
                          onRemove={removePrice2}
                        >
                          <FormField
                            control={form.control}
                            name="price_2"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("form.fields.price2")}</FormLabel>
                                <CurrencyField
                                  label={t("form.fields.price2")}
                                  config={countryConfig}
                                  hasForm={false}
                                  value={toNumberOrNull(field.value) ?? null}
                                  onChange={(value) => field.onChange(value ?? "")}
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

                        {price2Visible ? (
                          <OptionalPriceSection
                            visible={price3Visible}
                            addLabel={t("form.actions.addThirdPrice")}
                            onAdd={() => setShowPrice3(true)}
                            onRemove={removePrice3}
                          >
                            <FormField
                              control={form.control}
                              name="price_3"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>{t("form.fields.price3")}</FormLabel>
                                  <CurrencyField
                                    label={t("form.fields.price3")}
                                    config={countryConfig}
                                    hasForm={false}
                                    value={toNumberOrNull(field.value) ?? null}
                                    onChange={(value) => field.onChange(value ?? "")}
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
                      </>
                    ) : null}
                  </FieldGroup>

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

                  <div className="space-y-3">
                    {showExpiration ? (
                      <FormField
                        control={form.control}
                        name="has_expiration"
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
                                <FormLabel>
                                  {t("form.fields.trackExpiration")}
                                </FormLabel>
                                <FieldDescription className="text-xs">
                                  {t("form.fields.trackExpirationDescription")}
                                </FieldDescription>
                              </FieldContent>
                            </Field>
                          </FormItem>
                        )}
                      />
                    ) : null}

                    {!isSandboxEnvironment ? (
                      <FormField
                        control={form.control}
                        name="is_visible_public"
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
                                <FormLabel>{t("form.fields.visiblePublic")}</FormLabel>
                                <FieldDescription className="text-xs">
                                  {t("form.fields.visiblePublicDescription")}
                                </FieldDescription>
                              </FieldContent>
                            </Field>
                          </FormItem>
                        )}
                      />
                    ) : null}
                  </div>
                </FieldSet>

                {productType === "packaged" ? (
                  <FieldSet
                    className="rounded-xl border p-4"
                    data-error-anchor="presentations"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">Presentaciones</h3>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleOpenCreatePresentation}
                      >
                        <IconPlus className="mr-1 size-4" />
                        Agregar
                      </Button>
                    </div>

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
                            <Select
                              value={field.value || ""}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger data-field-path={field.name}>
                                <SelectValue placeholder={t("form.packaged.inventoryUnitPlaceholder")} />
                              </SelectTrigger>
                              <SelectContent className="max-h-[300px] overflow-y-auto">
                                <SelectGroup>
                                  {packedBaseUnitOptions.map((option) => {
                                    const Icon = UNIT_ICONS[option.value];
                                    return (
                                      <SelectItem key={option.value} value={option.value}>
                                        <div className="flex items-center gap-2">
                                          {Icon && <Icon className="size-4 text-muted-foreground" />}
                                          {option.label}
                                        </div>
                                      </SelectItem>
                                    );
                                  })}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FieldDescription>
                            {t("form.packaged.inventoryUnitDescription")}
                          </FieldDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {presentationsFieldArray.fields.length > 0 ? (
                      <div className="space-y-3">
                        {presentationsFieldArray.fields.map((presentation, index) => {
                          const presentationValue = watchedPresentations[index];
                          const presentationRowError = Array.isArray(
                            form.formState.errors.presentations,
                          )
                            ? getPresentationDraftErrorMessage(
                                form.formState.errors.presentations[index],
                              )
                            : undefined;

                          if (!presentationValue) return null;

                          return (
                            <div
                              key={presentation.id}
                              data-error-anchor={`presentations.${index}`}
                            >
                              <PresentationDraftCard
                                draft={mapPresentationFormValueToDraft(presentationValue)}
                                index={index}
                                storeCountry={resolvedStoreCountry}
                                inventoryUnitLabel={
                                  form.watch("inventory_unit_label") || "unit"
                                }
                                errorMessage={presentationRowError}
                                onEdit={() => handleEditPresentation(index)}
                                onRemove={() => handleRemovePresentation(index)}
                              />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                        Agrega al menos una presentación para vender este producto en
                        diferentes formatos.
                      </div>
                    )}

                    <FormMessage>
                      {form.formState.errors.presentations?.message as string}
                    </FormMessage>
                  </FieldSet>
                ) : null}

                {productType === "bulk" ? (
                  <FieldSet className="rounded-xl border p-4">
                    <h3 className="text-sm font-semibold">Configuración a granel</h3>

                    <FieldGroup>
                      <FormField
                        control={form.control}
                        name="inventory_unit_label"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="gap-1">
                              Unidad de venta
                              <span className="text-destructive">*</span>
                            </FormLabel>
                            <FormControl>
                              <Select
                                value={field.value || ""}
                                onValueChange={(value) => {
                                  field.onChange(value);
                                  const matched = bulkCreateUnitOptions.find(
                                    (option) => option.value === value,
                                  );
                                  form.setValue(
                                    "measure_unit_code",
                                    matched?.measureUnitCode ?? "kg",
                                  );
                                }}
                              >
                                <SelectTrigger data-field-path={field.name}>
                                  <SelectValue placeholder="Selecciona cómo vendes este producto" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    {bulkCreateUnitOptions.map((option) => (
                                      <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FieldDescription>
                              Elegimos la unidad que verán tus empleados al vender.
                            </FieldDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="quantity_step"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="gap-1">
                              Incremento mínimo de venta
                              <span className="text-destructive">*</span>
                            </FormLabel>
                            <FormControl>
                              <div className="flex">
                                <div className="flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground shrink-0">
                                  {form.watch("inventory_unit_label") || "kg"}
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
                              Cuánto avanza cada incremento al vender. Ej: si vendes de 125 g en 125 g, escribe 0.125.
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
                              Cantidad mínima
                              <span className="text-destructive">*</span>
                            </FormLabel>
                            <FormControl>
                              <div className="flex">
                                <div className="flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground shrink-0">
                                  {form.watch("inventory_unit_label") || "kg"}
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
                            <FieldDescription>
                              La cantidad más pequeña que permites cobrar.
                            </FieldDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </FieldGroup>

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
                              <FormLabel>Permitir fracciones</FormLabel>
                              <FieldDescription className="text-xs">
                                Permite vender 0.125, 0.500, etc.
                              </FieldDescription>
                            </FieldContent>
                          </Field>
                        </FormItem>
                      )}
                    />
                  </FieldSet>
                ) : null}

                {productType === "variant" ? (
                  <section
                    className="space-y-4 rounded-xl border p-4"
                    data-error-anchor="variants"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">Variantes vendibles</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          variantsFieldArray.append({
                            name: "",
                            sku: "",
                            barcode: "",
                            price: "",
                            cost_price: "",
                            attributes: [{ key: "", value: "" }],
                          })
                        }
                      >
                        <IconPlus className="mr-1 size-4" />
                        Agregar
                      </Button>
                    </div>

                    {variantsFieldArray.fields.map((variant, index) => (
                      <div
                        key={variant.id}
                        className="space-y-3 rounded-lg border p-3"
                        data-error-anchor={`variants.${index}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">
                            Variante #{index + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => variantsFieldArray.remove(index)}
                          >
                            <IconX className="size-4" />
                          </Button>
                        </div>

                        <FormField
                          control={form.control}
                          name={`variants.${index}.name`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="gap-1">
                                Nombre vendible
                                <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder={t("form.packaged.namePlaceholder")}
                                />
                              </FormControl>
                              <FieldDescription>
                                Este es el nombre exacto que se verá al vender la variante.
                              </FieldDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
                          <FormField
                            control={form.control}
                            name={`variants.${index}.sku`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>SKU</FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    placeholder={t("form.fields.skuAutoGenerated")}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`variants.${index}.barcode`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Código de barras</FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    placeholder={t("form.fields.scanOrType")}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
                          <FormField
                            control={form.control}
                            name={`variants.${index}.price`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="gap-1">
                                  Precio de venta
                                  <span className="text-destructive">*</span>
                                </FormLabel>
                                <CurrencyField
                                  label="Precio de venta"
                                  config={countryConfig}
                                  hasForm={false}
                                  value={toNumberOrNull(field.value) ?? null}
                                  onChange={(value) => field.onChange(value ?? "")}
                                  name={field.name}
                                  onBlur={field.onBlur}
                                  inputRef={field.ref}
                                  placeholder="0"
                                />
                                <FieldDescription>
                                  Precio base antes de impuestos.
                                </FieldDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`variants.${index}.cost_price`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="gap-1">
                                  Costo
                                  <span className="text-destructive">*</span>
                                </FormLabel>
                                <CurrencyField
                                  label="Costo"
                                  config={countryConfig}
                                  hasForm={false}
                                  value={toNumberOrNull(field.value) ?? null}
                                  onChange={(value) => field.onChange(value ?? "")}
                                  name={field.name}
                                  onBlur={field.onBlur}
                                  inputRef={field.ref}
                                  placeholder="0"
                                />
                                <FieldDescription>
                                  Costo de compra o reposición.
                                </FieldDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium">Atributos</p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => addVariantAttribute(index)}
                            >
                              <IconPlus className="mr-1 size-4" />
                              Agregar atributo
                            </Button>
                          </div>

                          {(
                            form.watch(`variants.${index}.attributes`) ?? []
                          ).map(
                            (
                              _attribute: { key?: string; value?: string },
                              attributeIndex: number,
                            ) => (
                              <div
                                key={`${variant.id}-attr-${attributeIndex}`}
                                className="grid grid-cols-[1fr_1fr_auto] gap-2"
                              >
                                <FormField
                                  control={form.control}
                                  name={`variants.${index}.attributes.${attributeIndex}.key`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel className="gap-1">
                                        Nombre
                                        <span className="text-destructive">*</span>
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
                                  name={`variants.${index}.attributes.${attributeIndex}.value`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel className="gap-1">
                                        Valor
                                        <span className="text-destructive">*</span>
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
                                    onClick={() =>
                                      removeVariantAttribute(index, attributeIndex)
                                    }
                                  >
                                    <IconX className="size-4" />
                                  </Button>
                                </div>
                              </div>
                            ),
                          )}
                        </div>

                        <FormField
                          control={form.control}
                          name={`variants.${index}.attributes`}
                          render={() => (
                            <FormItem>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    ))}

                    <FormMessage>
                      {form.formState.errors.variants?.message as string}
                    </FormMessage>
                  </section>
                ) : null}

                <div className="flex items-center justify-end gap-2 pb-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      resetCreateForm();
                      onClose();
                    }}
                  >
                    {t("actions.cancel")}
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? t("actions.saving") : t("actions.saveProduct")}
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
