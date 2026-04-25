"use client";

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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { CurrencyField } from "@features/pos";
import { ProductTaxFields, useCreateProduct } from "@features/inventory";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import { usePlanLimit, useBillingUsageStore } from "@features/billing";
import { useStore } from "@features/stores";
import {
  applyOptimisticProductToStoreBusinessOverview,
  rollbackOptimisticProductToStoreBusinessOverview,
  useActiveStoreEnvironment,
} from "@features/stores";
import {
  getDefaultProductTaxUiState,
  mapProductTaxUiStateToPayload,
  validateProductTaxUiState,
} from "@/lib/product-tax/product-tax";
import { zodResolver } from "@hookform/resolvers/zod";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";
import {
  getSandboxProductLimitByStatus,
  useSandboxProductQuota,
} from "@features/inventory";
import { useFocusFirstFormError } from "@/lib/forms/use-focus-first-form-error";

function toNumberOrNull(value: unknown) {
  if (value === "" || value === undefined || value === null) return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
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

export function CreateQuickProductSheet({
  isOpen,
  onClose,
  storeCountry,
}: {
  isOpen: boolean;
  onClose: () => void;
  storeCountry: string;
}) {
  const { t } = useTranslation("app-store-products");
  const [loading, setLoading] = useState(false);
  const { createProduct } = useCreateProduct();
  const { currentEmployee } = usePOSSession();
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const resolvedStoreCountry = activeStoreCountry ?? storeCountry;
  const { environment } = useActiveStoreEnvironment(activeStoreId);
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
  const countryConfig = POS_COUNTRY_CONFIG[resolvedStoreCountry];

  const schema = z
    .object({
      name: z.string().min(2, t("form.errors.nameRequired")),
      price: z
        .union([z.number(), z.string()])
        .refine((value) => toNumberOrNull(value) !== null, {
          message: t("form.errors.priceRequired"),
        }),
      tax_option_id: z.string().optional(),
      tax_rate_manual: z.string().optional(),
      has_expiration: z.boolean().optional(),
      is_visible_public: z.boolean().optional(),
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

  type QuickFormValues = z.infer<typeof schema>;

  const form = useForm<QuickFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      price: "",
      tax_option_id: getDefaultProductTaxUiState().taxOptionId,
      tax_rate_manual: getDefaultProductTaxUiState().taxRateManual,
      has_expiration: false,
      is_visible_public: true,
    },
  });
  const { formRef, focusFirstError } = useFocusFirstFormError(form);

  const resetForm = useCallback(() => {
    form.reset({
      name: "",
      price: "",
      tax_option_id: getDefaultProductTaxUiState().taxOptionId,
      tax_rate_manual: getDefaultProductTaxUiState().taxRateManual,
      has_expiration: false,
      is_visible_public: true,
    });
  }, [form]);

  const onSubmit = async (values: QuickFormValues) => {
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

    const fiscalPayload = mapProductTaxUiStateToPayload(
      resolvedStoreCountry,
      {
        taxOptionId: values.tax_option_id ?? "",
        taxRateManual: values.tax_rate_manual ?? "",
      },
      t,
    );

    if (!fiscalPayload.success) {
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

    setLoading(true);
    onClose();
    const storeIdForOverview = activeStoreId ?? null;
    if (storeIdForOverview) {
      applyOptimisticProductToStoreBusinessOverview(
        storeIdForOverview,
        environment,
      );
    }

    const result = await createProduct(
      {
        name: values.name,
        price: values.price,
        price_2: "",
        price_3: "",
        barcode: "",
        sku: undefined,
        cost_price: "",
        has_expiration: values.has_expiration ?? false,
        is_visible_public:
          environment === "sandbox"
            ? false
            : (values.is_visible_public ?? true),
        employee_id: currentEmployee?.id,
        ...fiscalPayload.payload,
      },
      null,
    );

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
      resetForm();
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
        toast.error(t("form.messages.createError"));
      }
    }

    setLoading(false);
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <SheetContent side="right" className="flex flex-col gap-0 p-0 h-dvh max-w-125!">
        <SheetHeader>
          <SheetTitle>{t("form.quickCreate.title")}</SheetTitle>
          <SheetDescription>{t("form.quickCreate.description")}</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 overflow-y-auto auto-rows-min gap-6 px-4 pb-4">
          <Form {...form}>
            <form
              ref={formRef}
              onSubmit={form.handleSubmit(onSubmit, focusFirstError)}
              noValidate
              className="mt-6 space-y-6"
            >
              <FieldSet className="rounded-xl border p-4">
                <Field>
                  <FieldContent>
                    <FieldTitle>{t("form.sections.basicData")}</FieldTitle>
                    <FieldDescription>Captura lo esencial para vender de inmediato.</FieldDescription>
                  </FieldContent>
                </Field>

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
                          placeholder={t("form.fields.name")}
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="price"
                    render={({ field }) => (
                      <CurrencyField
                        label={t("form.fields.price")}
                        value={typeof field.value === "number" ? field.value : null}
                        config={countryConfig}
                        onChange={field.onChange}
                        name={field.name}
                        onBlur={field.onBlur}
                        inputRef={field.ref}
                      />
                    )}
                />
              </FieldSet>

              <FieldSet className="rounded-xl border p-4">
                <Field>
                  <FieldContent>
                    <FieldTitle>{t("form.fields.tax")}</FieldTitle>
                    <FieldDescription>Elige la regla fiscal correcta para el producto.</FieldDescription>
                  </FieldContent>
                </Field>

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
              </FieldSet>

              <FieldSet className="rounded-xl border p-4">
                <Field>
                  <FieldContent>
                    <FieldTitle>{t("form.sections.configuration")}</FieldTitle>
                    <FieldDescription>Ajusta inventario y visibilidad.</FieldDescription>
                  </FieldContent>
                </Field>

                <FieldGroup className="gap-3">
                  <FormField
                    control={form.control}
                    name="has_expiration"
                    render={({ field }) => (
                      <FormItem className="rounded-lg border p-4">
                        <Field orientation="horizontal" className="items-start gap-3">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FieldContent>
                            <FormLabel>{t("form.fields.trackExpiration")}</FormLabel>
                            <FieldDescription className="text-xs">
                              {t("form.fields.trackExpirationDescription")}
                            </FieldDescription>
                          </FieldContent>
                        </Field>
                      </FormItem>
                    )}
                  />

                  {environment !== "sandbox" && (
                    <FormField
                      control={form.control}
                      name="is_visible_public"
                      render={({ field }) => (
                        <FormItem className="rounded-lg border p-4">
                          <Field orientation="horizontal" className="items-start gap-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value ?? true}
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
                  )}
                </FieldGroup>
              </FieldSet>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? t("actions.saving") : t("actions.saveProduct")}
              </Button>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
