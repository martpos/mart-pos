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
import { formatMoneyDisplay } from "@/lib/finance/money";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getSandboxProductLimitByStatus,
  ProductTaxFields,
  uploadProductImageFile,
  useCreateProduct,
  useSandboxProductQuota,
} from "@features/inventory";
import { usePlanLimit, useBillingUsageStore } from "@features/billing";
import {
  CurrencyField,
  getRolePermissionPolicy,
  usePOSSession,
} from "@features/pos";
import {
  applyOptimisticProductToStoreBusinessOverview,
  rollbackOptimisticProductToStoreBusinessOverview,
  useActiveStoreEnvironment,
  useStore,
} from "@features/stores";
import {
  getDefaultProductTaxUiState,
  mapProductTaxUiStateToPayload,
  validateProductTaxUiState,
} from "@/lib/product-tax/product-tax";
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";
import {
  createEmptyVariantDraft,
  type VariantDraft,
  VariantDraftSheet,
} from "./variant-draft-sheet";
import {
  hasOptionalPriceValue,
  OptionalPriceSection,
} from "./optional-price-section";
import { ProductDescriptionField } from "./product-description-field";
import { DESCRIPTION_MAX_LENGTH } from "./product-form-constants";
import { useFocusFirstFormError } from "@/lib/forms/use-focus-first-form-error";

const MAX_VARIANTS = 3;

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

function revokeBlobUrl(url: string | null | undefined) {
  if (!url?.startsWith("blob:")) return;
  URL.revokeObjectURL(url);
}

const attributeSchema = z.object({
  key: z.string().optional(),
  value: z.string().optional(),
});

function buildVariantSchema(t: (key: string, options?: Record<string, unknown>) => string) {
  const requiredCostSchema = z.preprocess(
    (value) => toNumberOrNull(value),
    z.number({
      required_error: t("form.errors.costRequired"),
      invalid_type_error: t("form.errors.costRequired"),
    }),
  );

  return z.object({
    name: z.string().optional(),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    description: z.string().max(DESCRIPTION_MAX_LENGTH, t("form.errors.descriptionTooLong", { max: DESCRIPTION_MAX_LENGTH })).optional(),
    price: z.union([z.number(), z.string()]).optional(),
    secondary_price: z.union([z.number(), z.string()]).nullable().optional(),
    tertiary_price: z.union([z.number(), z.string()]).nullable().optional(),
    cost_price: requiredCostSchema,
    has_expiration: z.boolean().optional(),
    is_visible_public: z.boolean().optional(),
    attributes: z.array(attributeSchema).default([]),
  });
}

function buildSchema(
  country: string,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  const requiredCostSchema = z.preprocess(
    (value) => toNumberOrNull(value),
    z.number({
      required_error: t("form.errors.costRequired"),
      invalid_type_error: t("form.errors.costRequired"),
    }),
  );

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
      sku: z.string().optional(),
      barcode: z.string().optional(),
      description: z
        .string()
        .max(
          DESCRIPTION_MAX_LENGTH,
          t("form.errors.descriptionTooLong", { max: DESCRIPTION_MAX_LENGTH }),
        )
        .optional(),
      has_expiration: z.boolean().optional(),
      is_visible_public: z.boolean().optional(),
      price: requiredPriceSchema,
      price_2: z.union([z.number(), z.string()]).optional(),
      price_3: z.union([z.number(), z.string()]).optional(),
      cost_price: requiredCostSchema,
      tax_option_id: z.string().trim().min(1, t("form.taxUi.errors.selectionRequired")),
      tax_rate_manual: z.string().optional(),
      parent_attributes: z.array(attributeSchema).default([]),
      variants: z
        .array(buildVariantSchema(t))
        .max(MAX_VARIANTS, t("form.errors.maxVariants", { max: MAX_VARIANTS }))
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

      values.parent_attributes.forEach((attribute, index) => {
        const hasKey = Boolean(attribute.key?.trim());
        const hasValue = Boolean(attribute.value?.trim());

        if (hasKey && !hasValue) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["parent_attributes", index, "value"],
            message: t("form.errors.attributeValueRequired"),
          });
        }

        if (!hasKey && hasValue) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["parent_attributes", index, "key"],
            message: t("form.errors.attributeRequired"),
          });
        }
      });

      if ((values.variants ?? []).length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["variants"],
          message: t("form.errors.atLeastOneVariant"),
        });
      }

      (values.variants ?? []).forEach((variant, index) => {
        const hasName = Boolean(variant.name?.trim());
        const hasPrice = toNumberOrNull(variant.price) !== null;

        if (hasName && !hasPrice) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["variants", index, "price"],
            message: t("form.errors.priceRequired"),
          });
        }

      });
    });
}

type FormValues = z.input<ReturnType<typeof buildSchema>>;

function mapDraftToVariantFormValue(variant: VariantDraft) {
  return {
    name: variant.name,
    sku: variant.sku,
    barcode: variant.barcode,
    description: variant.description,
    price: variant.price,
    secondary_price: variant.secondary_price,
    tertiary_price: variant.tertiary_price,
    cost_price: variant.cost_price,
    has_expiration: variant.has_expiration,
    is_visible_public: variant.is_visible_public,
    attributes: variant.attributes,
  };
}

function VariantDraftCard({
  draft,
  index,
  storeCountry,
  onEdit,
  onRemove,
}: {
  draft: VariantDraft;
  index: number;
  storeCountry: string;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation("app-store-products");

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-background p-3">
      <div className="size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
        {draft.imagePreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={draft.imagePreview}
            alt={draft.name || `${t("actions.createVariant")} ${index + 1}`}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
            IMG
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-sm font-medium">{draft.name}</p>
        <p className="text-sm text-muted-foreground">
          {formatMoneyDisplay(toNumberOrNull(draft.price) ?? 0, storeCountry)}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {t("form.fields.barcode")}: {draft.barcode?.trim() || "—"}
        </p>
      </div>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onEdit}
          aria-label={t("actions.edit")}
        >
          <IconPencil className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onRemove}
          aria-label={t("actions.delete")}
        >
          <IconTrash className="size-4 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}

interface CreateVariantProductSheetProps {
  isOpen: boolean;
  onClose: () => void;
  storeCountry: string;
}

export function CreateVariantProductSheet({
  isOpen,
  onClose,
  storeCountry,
}: CreateVariantProductSheetProps) {
  const { t } = useTranslation("app-store-products");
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
  const [showParentSecondaryPrice, setShowParentSecondaryPrice] =
    useState(false);
  const [showParentTertiaryPrice, setShowParentTertiaryPrice] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>([]);
  const [isVariantSheetOpen, setIsVariantSheetOpen] = useState(false);
  const [editingVariantIndex, setEditingVariantIndex] = useState<number | null>(
    null,
  );
  const [variantSheetDraft, setVariantSheetDraft] =
    useState<VariantDraft | null>(null);
  const tempPreviewUrlRef = useRef<string | null>(null);
  const rawImageUrlRef = useRef<string | null>(null);
  const variantDraftsRef = useRef<VariantDraft[]>([]);

  const schema = useMemo(
    () => buildSchema(resolvedStoreCountry, t),
    [resolvedStoreCountry, t],
  );

  const defaultValues = useMemo<FormValues>(
    () => ({
      name: "",
      sku: "",
      barcode: "",
      description: "",
      has_expiration: false,
      is_visible_public: false,
      price: "",
      price_2: "",
      price_3: "",
      cost_price: "",
      tax_option_id: getDefaultProductTaxUiState().taxOptionId,
      tax_rate_manual: getDefaultProductTaxUiState().taxRateManual,
      parent_attributes: [{ key: "", value: "" }],
      variants: [],
    }),
    [],
  );

  const form = useForm<any>({
    resolver: zodResolver(schema) as any,
    defaultValues: defaultValues as any,
  });
  const { formRef, focusFirstError } = useFocusFirstFormError(form);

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

  const cleanupVariantDraftPreviews = useCallback((drafts: VariantDraft[]) => {
    drafts.forEach((draft) => revokeBlobUrl(draft.imagePreview));
  }, []);

  useEffect(() => {
    variantDraftsRef.current = variantDrafts;
  }, [variantDrafts]);

  useEffect(() => {
    if (!isSandboxEnvironment) return;
    form.setValue("is_visible_public", false, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [form, isSandboxEnvironment]);

  useEffect(() => {
    return () => {
      cleanupTemporaryPreviewUrl();
      cleanupRawImageUrl();
      cleanupVariantDraftPreviews(variantDraftsRef.current);
    };
  }, [
    cleanupRawImageUrl,
    cleanupTemporaryPreviewUrl,
    cleanupVariantDraftPreviews,
  ]);

  const syncVariantFormValue = useCallback(
    (drafts: VariantDraft[]) => {
      form.setValue("variants", drafts.map(mapDraftToVariantFormValue), {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [form],
  );

  const addAttribute = useCallback(
    (path: "parent_attributes") => {
      const current = form.getValues(path) ?? [];
      form.setValue(path, [...current, { key: "", value: "" }], {
        shouldDirty: true,
      });
    },
    [form],
  );

  const removeAttribute = useCallback(
    (path: "parent_attributes", attributeIndex: number) => {
      const current = form.getValues(path) ?? [];
      const next = current.filter(
        (_: unknown, index: number) => index !== attributeIndex,
      );
      form.setValue(path, next.length > 0 ? next : [{ key: "", value: "" }], {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [form],
  );

  const resetFormState = useCallback(() => {
    form.reset(defaultValues);
    setShowParentSecondaryPrice(false);
    setShowParentTertiaryPrice(false);
    setImageFile(null);
    cleanupTemporaryPreviewUrl();
    cleanupRawImageUrl();
    setImagePreview(null);
    setCropOpen(false);
    setRawImage(null);
    setEditingVariantIndex(null);
    setIsVariantSheetOpen(false);
    setVariantSheetDraft(null);
    setVariantDrafts((current) => {
      cleanupVariantDraftPreviews(current);
      return [];
    });
  }, [
    cleanupRawImageUrl,
    cleanupTemporaryPreviewUrl,
    cleanupVariantDraftPreviews,
    defaultValues,
    form,
  ]);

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

  const parentAttributes = form.watch("parent_attributes") ?? [];
  const parentSecondaryVisible =
    showParentSecondaryPrice || hasOptionalPriceValue(form.watch("price_2"));
  const parentTertiaryVisible =
    showParentTertiaryPrice || hasOptionalPriceValue(form.watch("price_3"));
  const parentTertiaryUnlocked = parentSecondaryVisible;
  const removeParentSecondaryPrice = useCallback(() => {
    form.setValue("price_2", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("price_3", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setShowParentSecondaryPrice(false);
    setShowParentTertiaryPrice(false);
  }, [form]);

  const removeParentTertiaryPrice = useCallback(() => {
    form.setValue("price_3", "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setShowParentTertiaryPrice(false);
  }, [form]);

  const editingVariant =
    editingVariantIndex !== null
      ? (variantDrafts[editingVariantIndex] ?? null)
      : null;

  const openCreateVariantSheet = useCallback(() => {
    if (variantDrafts.length >= MAX_VARIANTS) {
      form.setError("variants", {
        type: "manual",
        message: t("form.variantParent.createSheet.maxVariantsReached", {
          max: MAX_VARIANTS,
        }),
      });
      return;
    }

    setEditingVariantIndex(null);
    setVariantSheetDraft(
      createEmptyVariantDraft({
        has_expiration: Boolean(form.getValues("has_expiration")),
        is_visible_public: isSandboxEnvironment
          ? false
          : Boolean(form.getValues("is_visible_public")),
      }),
    );
    setIsVariantSheetOpen(true);
  }, [form, isSandboxEnvironment, t, variantDrafts.length]);

  const handleSaveVariantDraft = useCallback(
    (variantDraft: VariantDraft) => {
      setVariantDrafts((current) => {
        const next = [...current];

        if (editingVariantIndex === null) {
          next.push(variantDraft);
        } else {
          const previousDraft = next[editingVariantIndex];
          if (
            previousDraft &&
            previousDraft.imagePreview !== variantDraft.imagePreview
          ) {
            revokeBlobUrl(previousDraft.imagePreview);
          }
          next[editingVariantIndex] = variantDraft;
        }

        syncVariantFormValue(next);
        return next;
      });

      form.clearErrors("variants");
      setEditingVariantIndex(null);
      setVariantSheetDraft(null);
      setIsVariantSheetOpen(false);
    },
    [editingVariantIndex, form, syncVariantFormValue],
  );

  const handleRemoveVariantDraft = useCallback(
    (index: number) => {
      setVariantDrafts((current) => {
        const next = current.filter(
          (_, currentIndex) => currentIndex !== index,
        );
        const removed = current[index];
        revokeBlobUrl(removed?.imagePreview);
        syncVariantFormValue(next);
        return next;
      });
    },
    [syncVariantFormValue],
  );

  async function onSubmit(values: FormValues) {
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
      return;
    }

    const normalizedSku = normalizeSkuInput(values.sku || "");
    const parentSku =
      normalizedSku ||
      toSkuFromName(values.name) ||
      `SKU-${Date.now().toString().slice(-6)}`;

    setLoading(true);

    let childPayloads: Array<Record<string, unknown>> = [];

    try {
      childPayloads = await Promise.all(
        variantDrafts.map(async (variant, index) => {
          let imageUrl: string | null = null;

          if (variant.imageFile) {
            if (!activeStoreId) {
              throw new Error("No active store");
            }

            imageUrl = await uploadProductImageFile({
              storeId: activeStoreId,
              targetId: `variant-draft-${variant.id}-${index + 1}`,
              imageFile: variant.imageFile,
            });
          }

          return {
            name: variant.name.trim(),
            sku:
              normalizeSkuInput(variant.sku || "") ||
              `${toSkuFromName(values.name)}-${index + 1}`,
            barcode: variant.barcode?.trim() || null,
            description: variant.description?.trim() || null,
            image_url: imageUrl,
            price: toNumberOrNull(variant.price) ?? 0,
            secondary_price: toNumberOrNull(variant.secondary_price),
            tertiary_price: toNumberOrNull(variant.tertiary_price),
            cost_price: toNumberOrNull(variant.cost_price),
            has_expiration:
              variant.has_expiration ?? values.has_expiration ?? false,
            is_visible_public: isSandboxEnvironment
              ? false
              : (variant.is_visible_public ??
                values.is_visible_public ??
                false),
            variant_attributes: parseAttributeEntries(variant.attributes),
          };
        }),
      );
    } catch (error: any) {
      toast.error(
        `${t("form.messages.errorPrefix")}: ${error?.message || "Error"}`,
      );
      setLoading(false);
      return;
    }

    const payload = {
      kind: "variant" as const,
      name: values.name.trim(),
      sku: parentSku || undefined,
      barcode: values.barcode?.trim() || undefined,
      description: values.description?.trim() || null,
      price: toNumberOrNull(values.price) ?? 0,
      price_2: toNumberOrNull(values.price_2) ?? undefined,
      price_3: toNumberOrNull(values.price_3) ?? undefined,
      cost_price: toNumberOrNull(values.cost_price) ?? undefined,
      has_expiration: values.has_expiration ?? false,
      is_visible_public: isSandboxEnvironment
        ? false
        : (values.is_visible_public ?? false),
      variant_attributes: parseAttributeEntries(values.parent_attributes),
      children: childPayloads,
      employee_id: currentEmployee?.id,
      ...fiscalPayload.payload,
    };

    onClose();
    const storeIdForOverview = activeStoreId ?? null;

    if (storeIdForOverview) {
      applyOptimisticProductToStoreBusinessOverview(
        storeIdForOverview,
        environment,
      );
    }

    const result = await createProduct(payload as any, imageFile);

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
      resetFormState();
      toast.success(t("form.messages.created"));
      if (result.warning) toast.error(result.warning);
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

      <VariantDraftSheet
        isOpen={isVariantSheetOpen}
        onClose={() => {
          setIsVariantSheetOpen(false);
          setEditingVariantIndex(null);
          setVariantSheetDraft(null);
        }}
        onSave={handleSaveVariantDraft}
        initialVariant={variantSheetDraft ?? editingVariant}
        storeCountry={resolvedStoreCountry}
        environment={environment}
        parentProductName={String(form.watch("name") || "")}
      />

      <Sheet
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <SheetContent
          side="right"
          className="flex max-w-125! h-dvh flex-col gap-0 p-0"
        >
          <SheetHeader>
            <SheetTitle>{t("form.variantParent.createSheet.title")}</SheetTitle>
            <SheetDescription>
              {t("form.variantParent.createSheet.description")}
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
                <FieldGroup>
                  <Field>
                    <FieldContent>
                      <FieldTitle>
                        {t("form.variantParent.createSheet.imageTitle")}
                      </FieldTitle>
                      <FieldDescription>
                        {t("form.variantParent.createSheet.imageDescription")}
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

                <FieldSet className="rounded-xl border p-4">
                  <h3 className="text-sm font-semibold">
                    {t("form.variantParent.createSheet.detailsTitle")}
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
                              placeholder={t("form.packaged.namePlaceholder")}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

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
                                placeholder={t(
                                  "form.variantParent.createSheet.parentSkuPlaceholder",
                                )}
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
                                placeholder={t(
                                  "form.variantParent.createSheet.parentBarcodePlaceholder",
                                )}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <ProductDescriptionField
                      control={form.control}
                      name="description"
                      label={t("form.variantParent.descriptionLabel")}
                      placeholder={t("form.variantParent.descriptionPlaceholder")}
                      helperText={t("form.fields.descriptionHelp")}
                      maxLength={DESCRIPTION_MAX_LENGTH}
                    />

                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="gap-1">
                              {t(
                                "form.variantParent.createSheet.basePriceLabel",
                              )}
                              <span className="text-destructive">*</span>
                            </FormLabel>
                            <CurrencyField
                              label={t(
                                "form.variantParent.createSheet.basePriceLabel",
                              )}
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
                              {t(
                                "form.variantParent.createSheet.basePriceDescription",
                              )}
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                      <OptionalPriceSection
                        visible={parentSecondaryVisible}
                        addLabel={t("form.variantParent.createSheet.addPrice2")}
                        onAdd={() => setShowParentSecondaryPrice(true)}
                        onRemove={removeParentSecondaryPrice}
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

                      {parentTertiaryUnlocked ? (
                        <OptionalPriceSection
                          visible={parentTertiaryVisible}
                          addLabel={t("form.variantParent.createSheet.addPrice3")}
                          onAdd={() => setShowParentTertiaryPrice(true)}
                          onRemove={removeParentTertiaryPrice}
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
                                {t("form.variantParent.createSheet.expirationHelp")}
                              </FieldDescription>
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
                            <Field orientation="horizontal" className="items-start gap-3">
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
                                <FieldDescription className="text-xs">
                                  {t("form.variantParent.createSheet.publicHelp")}
                                </FieldDescription>
                              </FieldContent>
                            </Field>
                          </FormItem>
                        )}
                      />
                    ) : null}
                  </div>
                </FieldSet>

                <FormField
                  control={form.control}
                  name="parent_attributes"
                  render={() => (
                    <FormItem
                      className="gap-3"
                      data-error-anchor="parent_attributes"
                    >
                      <FieldSet className="rounded-xl border p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold">
                            {t("form.variantParent.createSheet.attributesTitle")}
                          </h3>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => addAttribute("parent_attributes")}
                          >
                            <IconPlus className="mr-1 size-4" />
                            {t("form.variantParent.createSheet.addAttribute")}
                          </Button>
                        </div>

                        {parentAttributes.map((_: unknown, index: number) => (
                          <div
                            key={`parent-attribute-${index}`}
                            className="grid grid-cols-[1fr_1fr_auto] gap-2"
                          >
                            <FormField
                              control={form.control}
                              name={`parent_attributes.${index}.key`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    {t("form.variantCreate.attributeLabel")}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      {...field}
                                      placeholder={t(
                                        "form.variantParent.createSheet.attributeNamePlaceholder",
                                      )}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`parent_attributes.${index}.value`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    {t("form.variantCreate.valueLabel")}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      {...field}
                                      placeholder={t(
                                        "form.variantParent.createSheet.attributeValuePlaceholder",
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
                                  removeAttribute("parent_attributes", index)
                                }
                              >
                                <IconTrash className="size-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </FieldSet>

                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FieldSet className="rounded-xl border p-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold">
                          {t("form.variantParent.variantCardsTitle")}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {t(
                            "form.variantParent.createSheet.variantsDescription",
                          )}
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={openCreateVariantSheet}
                        disabled={variantDrafts.length >= MAX_VARIANTS}
                      >
                        <IconPlus className="mr-1 size-4" />
                        {t("actions.createVariant")}
                      </Button>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {variantDrafts.length}/{MAX_VARIANTS}
                    </p>
                  </div>

                  {variantDrafts.length > 0 ? (
                    <div className="space-y-3">
                      {variantDrafts.map((draft, index) => (
                        <div key={draft.id} data-error-anchor={`variants.${index}`}>
                          <VariantDraftCard
                            draft={draft}
                            index={index}
                            storeCountry={resolvedStoreCountry}
                            onEdit={() => {
                              setEditingVariantIndex(index);
                              setVariantSheetDraft(draft);
                              setIsVariantSheetOpen(true);
                            }}
                            onRemove={() => handleRemoveVariantDraft(index)}
                          />
                          <FormMessage>
                            {
                              (form.formState.errors.variants as any)?.[index]
                                ?.attributes?.message as string
                            }
                          </FormMessage>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {t("form.variantParent.createSheet.noDraftVariants")}
                    </p>
                  )}

                  <FormMessage>
                    {form.formState.errors.variants?.message as string}
                  </FormMessage>
                </FieldSet>

                <div className="flex items-center justify-end gap-2 pb-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      resetFormState();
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
