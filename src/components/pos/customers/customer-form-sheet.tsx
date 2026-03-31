"use client";

import { getCustomerByIdAction } from "@/actions/customers";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { MunicipalitySearchSelect } from "@/components/pos/municipality-search-select";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import {
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
} from "@/hooks/pos/use-customers";
import { useFactusAcquirerSuggestion } from "@/hooks/use-factus-acquirer-suggestion";
import {
  useFeMunicipalities,
  useFeMunicipalityLabel,
} from "@/hooks/pos/use-fe-municipalities";
import { mapCustomerRpcError } from "@/lib/pos/customer-errors";
import { Customer } from "@/types/customer";
import { useQuery } from "@tanstack/react-query";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePlanLimit } from "@/hooks/use-plan-limits";
import { useBillingUsageStore } from "@/hooks/use-billing-usage-store";
import { useTranslation } from "react-i18next";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  buildFiscalCountryPayload,
  getDefaultFiscalCountryFormValues,
  getFiscalCountryConfig,
  type FiscalCountryFormValues,
} from "@/lib/fiscal/country-config";
import { IDENTIFICATION_DOCUMENT_OPTIONS } from "@/lib/fiscal/catalogs";
import {
  Building2,
  IdCardIcon,
  MailIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UserIcon,
} from "lucide-react";

const CUSTOMER_NOTES_MAX_LENGTH = 240;

type CustomerFormValues = {
  fullName: string;
  phone: string;
  email: string;
  requiresElectronicInvoice: boolean;
  countryCode: string;
  taxId: string;
  legalName: string;
  tradeName: string;
  billingEmail: string;
  billingPhone: string;
  address: string;
  notes: string;
  identificationDocumentId: string;
  municipalityId: string;
  contributorType: FiscalCountryFormValues["contributorType"];
  vatResponsibility: FiscalCountryFormValues["vatResponsibility"];
};

interface CustomerFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeId: string;
  actorEmployeeId: string;
  customer?: Customer | null;
  onCompleted?: () => void;
  allowFiscalFields?: boolean;
  defaultCountryCode?: string;
}

function buildDefaults(
  base?: Customer | null,
  allowFiscalFields = true,
  defaultCountryCode = "CO",
): CustomerFormValues {
  const countryCode = String(base?.country_code ?? defaultCountryCode)
    .trim()
    .toUpperCase();
  const countryFiscalDefaults = getDefaultFiscalCountryFormValues(
    countryCode,
    base?.country_fiscal_data ?? null,
  );

  return {
    fullName: base?.full_name ?? "",
    phone: base?.phone ?? "",
    email: base?.email ?? "",
    requiresElectronicInvoice: allowFiscalFields
      ? Boolean(base?.tax_id || base?.is_fiscal_complete)
      : false,
    countryCode,
    taxId: base?.tax_id ?? "",
    legalName: base?.legal_name ?? "",
    tradeName: base?.trade_name ?? "",
    billingEmail: base?.billing_email ?? base?.email ?? "",
    billingPhone: base?.billing_phone ?? base?.phone ?? "",
    address: base?.address ?? "",
    notes: base?.notes ?? "",
    identificationDocumentId: countryFiscalDefaults.identificationDocumentId,
    municipalityId: countryFiscalDefaults.municipalityId,
    contributorType: countryFiscalDefaults.contributorType,
    vatResponsibility: countryFiscalDefaults.vatResponsibility,
  };
}

export function CustomerFormSheet({
  open,
  onOpenChange,
  storeId,
  actorEmployeeId,
  customer,
  onCompleted,
  allowFiscalFields = true,
  defaultCountryCode = "CO",
}: CustomerFormSheetProps) {
  const { t } = useTranslation("app-store-customers");
  const { environment } = useActiveStoreEnvironment(storeId);
  const normalizedStoreCountryCode = String(defaultCountryCode || "CO")
    .trim()
    .toUpperCase();
  const isEdit = Boolean(customer);
  const createCustomerMutation = useCreateCustomerMutation(
    storeId,
    actorEmployeeId,
  );
  const updateCustomerMutation = useUpdateCustomerMutation(
    storeId,
    actorEmployeeId,
  );
  const customerLimit = usePlanLimit("customers");
  const usageData = useBillingUsageStore((state) => state.usage);
  const setBillingUsage = useBillingUsageStore((state) => state.setUsage);

  const extractRpcCode = (value: unknown) => {
    const message =
      typeof value === "string"
        ? value
        : value && typeof value === "object" && "message" in value
          ? String((value as { message?: unknown }).message ?? "")
          : "";

    const matches = message.match(/[A-Z_]{3,}/g);
    return matches?.[0] ?? null;
  };

  const form = useForm<CustomerFormValues>({
    defaultValues: buildDefaults(customer, allowFiscalFields, defaultCountryCode),
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const {
    register,
    watch,
    setValue,
    reset,
    trigger,
    clearErrors,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = form;

  const values = watch();
  const deferredTaxId = useDeferredValue(values.taxId.trim());
  const deferredIdentificationDocumentId = useDeferredValue(
    values.identificationDocumentId.trim(),
  );
  const fiscalCountryConfig = useMemo(
    () => getFiscalCountryConfig(values.countryCode),
    [values.countryCode],
  );
  const hasIdentificationDocumentField = Boolean(
    fiscalCountryConfig?.fields.some(
      (field) => field.key === "identificationDocumentId",
    ),
  );
  const selectedIdentificationDocument = useMemo(
    () =>
      IDENTIFICATION_DOCUMENT_OPTIONS.find(
        (option) => option.value === values.identificationDocumentId,
      ) ?? null,
    [values.identificationDocumentId],
  );
  const fiscalTaxIdLabel = useMemo(() => {
    if (!selectedIdentificationDocument) return t("form.fields.taxId");
    return selectedIdentificationDocument.label.replace(/^\d+\s*-\s*/, "");
  }, [selectedIdentificationDocument, t]);
  const fiscalTaxIdMaxLength = useMemo(
    () => (values.identificationDocumentId === "6" ? 10 : 20),
    [values.identificationDocumentId],
  );
  const legalNameLabel = useMemo(
    () =>
      values.contributorType === "person"
        ? t("form.fields.fiscalName")
        : t("form.fields.legalName"),
    [t, values.contributorType],
  );
  const legalNamePlaceholder = useMemo(
    () =>
      values.contributorType === "person"
        ? t("form.placeholders.fiscalName")
        : t("form.placeholders.legalName"),
    [t, values.contributorType],
  );
  const hasMunicipalityField = Boolean(
    fiscalCountryConfig?.fields.some((field) => field.key === "municipalityId"),
  );
  const hasContributorTypeField = Boolean(
    fiscalCountryConfig?.fields.some((field) => field.key === "contributorType"),
  );
  const hasVatResponsibilityField = Boolean(
    fiscalCountryConfig?.fields.some(
      (field) => field.key === "vatResponsibility",
    ),
  );
  const [municipalityQuery, setMunicipalityQuery] = useState("");
  const municipalitiesQuery = useFeMunicipalities(
    municipalityQuery,
    values.countryCode,
  );
  const municipalityLabelQuery = useFeMunicipalityLabel(
    values.municipalityId,
    values.countryCode,
  );
  const factusAcquirerSuggestionQuery = useFactusAcquirerSuggestion({
    environment,
    identificationDocumentId: deferredIdentificationDocumentId,
    identificationNumber: deferredTaxId,
    enabled:
      open &&
      allowFiscalFields &&
      values.requiresElectronicInvoice &&
      normalizedStoreCountryCode === "CO" &&
      deferredIdentificationDocumentId.length > 0,
  });

  const customerDetailQuery = useQuery({
    queryKey: ["customer-detail-sheet", customer?.id, actorEmployeeId, environment],
    queryFn: async () => {
      if (!customer?.id || !actorEmployeeId) return null;
      const { data, error } = await getCustomerByIdAction(
        customer.id,
        environment,
        actorEmployeeId,
      );
      if (error) throw error;
      return data;
    },
    enabled: open && isEdit && !!customer?.id && !!actorEmployeeId,
    staleTime: 15_000,
  });

  const fiscalReady = useMemo(() => {
    if (!allowFiscalFields || !values.requiresElectronicInvoice) return false;
    return Boolean(
      values.taxId.trim() &&
        values.legalName.trim() &&
        values.billingEmail.trim() &&
        values.address.trim() &&
        (!hasIdentificationDocumentField ||
          values.identificationDocumentId.trim()) &&
        (!hasMunicipalityField || values.municipalityId.trim()),
    );
  }, [
    allowFiscalFields,
    hasIdentificationDocumentField,
    hasMunicipalityField,
    values,
  ]);
  const customerAutofillSuggestion = useMemo(() => {
    const suggestion = factusAcquirerSuggestionQuery.data;
    if (!suggestion) return null;

    const suggestedName = String(suggestion.name || "").trim();
    const suggestedEmail = String(suggestion.email || "").trim();
    const currentName = String(values.legalName || "").trim();
    const currentEmail = String(values.billingEmail || "").trim();

    if (!suggestedName && !suggestedEmail) return null;
    if (
      suggestedName === currentName &&
      (!suggestedEmail || suggestedEmail === currentEmail)
    ) {
      return null;
    }

    return {
      name: suggestedName,
      email: suggestedEmail,
    };
  }, [
    factusAcquirerSuggestionQuery.data,
    values.billingEmail,
    values.legalName,
  ]);

  useEffect(() => {
    if (!open) return;
    reset(buildDefaults(customer, allowFiscalFields, defaultCountryCode));
  }, [open, customer, reset, allowFiscalFields, defaultCountryCode]);

  useEffect(() => {
    if (!open || !isEdit || !customerDetailQuery.data) return;
    reset(
      buildDefaults(
        customerDetailQuery.data,
        allowFiscalFields,
        defaultCountryCode,
      ),
    );
  }, [
    open,
    isEdit,
    customerDetailQuery.data,
    reset,
    allowFiscalFields,
    defaultCountryCode,
  ]);

  useEffect(() => {
    if (allowFiscalFields) return;
    setValue("requiresElectronicInvoice", false);
    setValue("countryCode", defaultCountryCode);
    setValue("taxId", "");
    setValue("legalName", "");
    setValue("tradeName", "");
    setValue("billingEmail", "");
    setValue("billingPhone", "");
    setValue("address", "");
    setValue("notes", "");
    setValue("identificationDocumentId", "6");
    setValue("municipalityId", "");
    setValue("contributorType", "company");
    setValue("vatResponsibility", "iva_responsible");
    clearErrors([
      "taxId",
      "legalName",
      "billingEmail",
      "address",
      "identificationDocumentId",
      "municipalityId",
    ]);
  }, [allowFiscalFields, clearErrors, defaultCountryCode, setValue]);

  useEffect(() => {
    if (!values.requiresElectronicInvoice) {
      clearErrors([
        "taxId",
        "legalName",
        "billingEmail",
        "address",
        "identificationDocumentId",
        "municipalityId",
      ]);
      return;
    }

    if (!values.billingEmail.trim() && values.email.trim()) {
      setValue("billingEmail", values.email.trim(), { shouldDirty: true });
    }

    if (!values.billingPhone.trim() && values.phone.trim()) {
      setValue("billingPhone", values.phone.trim(), { shouldDirty: true });
    }

    void trigger([
      "taxId",
      "legalName",
      "billingEmail",
      "address",
      ...(hasIdentificationDocumentField
        ? (["identificationDocumentId"] as const)
        : []),
      ...(hasMunicipalityField ? (["municipalityId"] as const) : []),
    ]);
  }, [
    values.requiresElectronicInvoice,
    values.billingEmail,
    values.billingPhone,
    values.email,
    values.phone,
    hasIdentificationDocumentField,
    hasMunicipalityField,
    clearErrors,
    setValue,
    trigger,
  ]);

  const closeAndReset = () => {
    reset(buildDefaults(customer, allowFiscalFields, defaultCountryCode));
    onOpenChange(false);
  };

  const applyCustomerAutofillSuggestion = () => {
    if (!customerAutofillSuggestion) return;

    if (customerAutofillSuggestion.name) {
      setValue("legalName", customerAutofillSuggestion.name, {
        shouldDirty: true,
      });

      if (!values.fullName.trim()) {
        setValue("fullName", customerAutofillSuggestion.name, {
          shouldDirty: true,
        });
      }

      if (
        values.contributorType === "company" &&
        !values.tradeName.trim()
      ) {
        setValue("tradeName", customerAutofillSuggestion.name, {
          shouldDirty: true,
        });
      }
    }

    if (customerAutofillSuggestion.email) {
      setValue("billingEmail", customerAutofillSuggestion.email, {
        shouldDirty: true,
      });

      if (!values.email.trim()) {
        setValue("email", customerAutofillSuggestion.email, {
          shouldDirty: true,
        });
      }
    }

    void trigger(["legalName", "billingEmail"]);
  };

  const onSubmit = async (raw: CustomerFormValues) => {
    if (!storeId || !actorEmployeeId) return;
    if (
      !isEdit &&
      environment !== "sandbox" &&
      customerLimit.hasLimit &&
      customerLimit.reached
    ) {
      toast.error(
        t("form.limitReached", {
          used: customerLimit.used,
          limit: customerLimit.limit,
        }),
      );
      return;
    }

    const shouldUseFiscalFields =
      allowFiscalFields && raw.requiresElectronicInvoice;

    const countryFiscalData = shouldUseFiscalFields
      ? buildFiscalCountryPayload(raw.countryCode, raw)
      : {};

    const payload = {
      environment,
      fullName: raw.fullName.trim(),
      phone: raw.phone.trim(),
      countryCode: (raw.countryCode.trim() || defaultCountryCode).toUpperCase(),
      email: raw.email.trim() || null,
      notes: raw.notes.trim() || null,
      legalName: shouldUseFiscalFields
        ? raw.legalName.trim() || raw.fullName.trim()
        : raw.fullName.trim(),
      tradeName: shouldUseFiscalFields ? raw.tradeName.trim() || null : null,
      billingEmail: shouldUseFiscalFields
        ? raw.billingEmail.trim() || raw.email.trim() || null
        : raw.email.trim() || null,
      billingPhone: shouldUseFiscalFields
        ? raw.billingPhone.trim() || raw.phone.trim() || null
        : raw.phone.trim() || null,
      taxId: shouldUseFiscalFields ? raw.taxId.trim() || null : null,
      countryFiscalData: shouldUseFiscalFields ? countryFiscalData : {},
      address: shouldUseFiscalFields ? raw.address.trim() || null : raw.address.trim() || null,
    };

    try {
      if (isEdit && customer?.id) {
        await updateCustomerMutation.mutateAsync({
          customerId: customer.id,
          ...payload,
        });
      } else {
        await createCustomerMutation.mutateAsync(payload);
        if (usageData) {
          setBillingUsage({
            ...usageData,
            usage: {
              ...usageData.usage,
              customers: usageData.usage.customers + 1,
            },
          });
        }
      }

      toast.success(
        isEdit ? t("form.toasts.updated") : t("form.toasts.created"),
      );
      onCompleted?.();
      closeAndReset();
    } catch (error) {
      const rpcCode = extractRpcCode(error);
      if (!isEdit && environment === "sandbox" && rpcCode === "PLAN_LIMIT_REACHED") {
        toast.error(
          t("form.limitReached", {
            used: 3,
            limit: 3,
          }),
        );
        return;
      }

      toast.error(mapCustomerRpcError(error));
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          closeAndReset();
          return;
        }
        onOpenChange(next);
      }}
    >
      <SheetContent className="h-full overflow-hidden sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>
            {isEdit ? t("form.titleEdit") : t("form.titleCreate")}
          </SheetTitle>
          <SheetDescription>
            {isEdit
              ? t("form.descriptionEdit")
              : t("form.descriptionCreate")}
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="flex h-full min-h-0 flex-col">
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-1">
              <section className="space-y-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                {t("form.sections.customerData")}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <div className="text-sm text-muted-foreground">
                    {t("form.fields.fullName")}
                  </div>
                  <InputGroup>
                    <InputGroupInput
                      placeholder={t("form.placeholders.fullName")}
                      {...register("fullName", {
                        validate: (value) =>
                          value.trim().length > 0 ||
                          t("form.validation.nameRequired"),
                      })}
                    />
                    <InputGroupAddon align="inline-start">
                      <UserIcon className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </div>

                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">
                    {t("form.fields.phone")}
                  </div>
                  <FormField
                    control={control}
                    name="phone"
                    rules={{
                      validate: (value) =>
                        value.trim().length > 0 ||
                        t("form.validation.phoneRequired"),
                    }}
                    render={({ field }) => (
                      <FormItem className="gap-1">
                        <FormControl>
                          <PhoneNumberInput
                            value={field.value ?? ""}
                            onChange={field.onChange}
                            placeholder={t("form.placeholders.phone")}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">
                    {t("form.fields.email")}
                  </div>
                  <FormField
                    control={control}
                    name="email"
                    rules={{
                      validate: (value) => {
                        const email = String(value || "").trim();
                        if (values.requiresElectronicInvoice && !email) {
                          return t("form.validation.emailRequiredForInvoice");
                        }
                        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                          return t("form.validation.invalidEmail");
                        }
                        return true;
                      },
                    }}
                    render={({ field }) => (
                      <FormItem className="gap-1">
                        <FormControl>
                          <InputGroup>
                            <InputGroupInput
                              type="email"
                              placeholder={t("form.placeholders.email")}
                              value={field.value ?? ""}
                              onChange={field.onChange}
                            />
                            <InputGroupAddon align="inline-start">
                              <MailIcon className="size-4" />
                            </InputGroupAddon>
                          </InputGroup>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <div className="text-sm text-muted-foreground">
                    {t("form.fields.notes")}
                  </div>
                  <div className="space-y-2">
                    <Textarea
                      rows={3}
                      maxLength={CUSTOMER_NOTES_MAX_LENGTH}
                      className="min-h-24 max-h-36 resize-y"
                      value={values.notes}
                      onChange={(event) =>
                        setValue(
                          "notes",
                          event.target.value.slice(0, CUSTOMER_NOTES_MAX_LENGTH),
                          { shouldDirty: true },
                        )
                      }
                      placeholder={t("form.placeholders.notes")}
                    />
                    <p className="text-right text-xs tabular-nums text-muted-foreground">
                      {values.notes.length}/{CUSTOMER_NOTES_MAX_LENGTH}
                    </p>
                  </div>
                </div>
              </div>
              </section>

              {allowFiscalFields ? (
                <section className="space-y-4 border-t pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-muted-foreground">
                      {t("form.sections.fiscalData")}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t("form.sections.fiscalDescription")}
                    </div>
                  </div>
                  <Switch
                    checked={values.requiresElectronicInvoice}
                    onCheckedChange={(checked) =>
                      setValue("requiresElectronicInvoice", checked)
                    }
                  />
                </div>

                {values.requiresElectronicInvoice ? (
                  <>
                    <div
                      className={`rounded-md border px-3 py-2 text-xs ${
                        fiscalReady
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-amber-300 bg-amber-50 text-amber-800"
                      }`}
                    >
                      {fiscalReady
                        ? t("form.fiscal.ready")
                        : t("form.fiscal.missing")}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {hasIdentificationDocumentField ? (
                        <div className="space-y-2">
                          <div className="text-sm text-muted-foreground">
                            {t("form.fields.identificationDocument")}
                          </div>
                          <FormField
                            control={control}
                            name="identificationDocumentId"
                            rules={{
                              validate: (value) =>
                                !values.requiresElectronicInvoice ||
                                !hasIdentificationDocumentField ||
                                String(value || "").trim().length > 0 ||
                                t("form.validation.identificationDocumentRequired"),
                            }}
                            render={({ field }) => (
                              <FormItem className="gap-1">
                                <FormControl>
                                  <Select
                                    value={field.value ?? ""}
                                    onValueChange={field.onChange}
                                  >
                                    <SelectTrigger className="w-full">
                                      <SelectValue
                                        placeholder={t(
                                          "form.placeholders.identificationDocument",
                                        )}
                                      />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {IDENTIFICATION_DOCUMENT_OPTIONS.map((option) => (
                                        <SelectItem
                                          key={option.value}
                                          value={option.value}
                                        >
                                          {option.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                                <FormMessage className="text-xs" />
                              </FormItem>
                            )}
                          />
                        </div>
                      ) : (
                        <div />
                      )}

                      <div className="space-y-2">
                        <div className="text-sm text-muted-foreground">
                          {fiscalTaxIdLabel}
                        </div>
                        <FormField
                          control={control}
                          name="taxId"
                          rules={{
                            validate: (value) =>
                              !values.requiresElectronicInvoice ||
                              String(value || "").trim().length > 0 ||
                              t("form.validation.taxIdRequired"),
                          }}
                          render={({ field }) => (
                            <FormItem className="gap-1">
                              <FormControl>
                                <InputGroup>
                                  <InputGroupInput
                                    maxLength={fiscalTaxIdMaxLength ?? undefined}
                                    value={field.value ?? ""}
                                    onChange={(event) =>
                                      field.onChange(
                                        fiscalTaxIdMaxLength
                                          ? event.target.value.slice(
                                              0,
                                              fiscalTaxIdMaxLength,
                                            )
                                          : event.target.value,
                                      )
                                    }
                                    placeholder={t("form.placeholders.taxIdWithLabel", {
                                      label: fiscalTaxIdLabel,
                                    })}
                                  />
                                  <InputGroupAddon align="inline-start">
                                    <IdCardIcon className="size-4" />
                                  </InputGroupAddon>
                                </InputGroup>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {customerAutofillSuggestion ? (
                      <Alert>
                        <ShieldCheckIcon />
                        <AlertTitle>{t("form.autofill.title")}</AlertTitle>
                        <AlertDescription>
                          <p>
                            {t("form.autofill.description")}{" "}
                            {customerAutofillSuggestion.name
                              ? t("form.autofill.detectedName", {
                                  value: customerAutofillSuggestion.name,
                                })
                              : null}
                            {customerAutofillSuggestion.name &&
                            customerAutofillSuggestion.email
                              ? " "
                              : null}
                            {customerAutofillSuggestion.email
                              ? t("form.autofill.detectedEmail", {
                                  value: customerAutofillSuggestion.email,
                                })
                              : null}
                          </p>
                        </AlertDescription>
                        <AlertAction>
                          <Button
                            type="button"
                            size="xs"
                            variant="default"
                            onClick={applyCustomerAutofillSuggestion}
                          >
                            {t("form.autofill.apply")}
                          </Button>
                        </AlertAction>
                      </Alert>
                    ) : null}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <div className="text-sm text-muted-foreground">
                          {legalNameLabel}
                        </div>
                        <FormField
                          control={control}
                          name="legalName"
                          rules={{
                            validate: (value) =>
                              !values.requiresElectronicInvoice ||
                              String(value || "").trim().length > 0 ||
                              t("form.validation.legalNameRequired"),
                          }}
                          render={({ field }) => (
                            <FormItem className="gap-1">
                              <FormControl>
                                <InputGroup>
                                  <InputGroupInput
                                    value={field.value ?? ""}
                                    onChange={field.onChange}
                                    placeholder={legalNamePlaceholder}
                                  />
                                  <InputGroupAddon align="inline-start">
                                    <Building2 className="size-4" />
                                  </InputGroupAddon>
                                </InputGroup>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {hasMunicipalityField || hasContributorTypeField ? (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {hasMunicipalityField ? (
                          <div className="space-y-2">
                            <div className="text-sm text-muted-foreground">
                              {t("form.fields.municipality")}
                            </div>
                            <FormField
                              control={control}
                              name="municipalityId"
                              rules={{
                                validate: (value) =>
                                  !values.requiresElectronicInvoice ||
                                  !hasMunicipalityField ||
                                  String(value || "").trim().length > 0 ||
                                  t("form.validation.municipalityRequired"),
                              }}
                              render={({ field }) => (
                                <FormItem className="gap-1">
                                  <FormControl>
                                    <MunicipalitySearchSelect
                                      value={field.value ?? ""}
                                      search={municipalityQuery}
                                      selectedLabel={
                                        municipalityLabelQuery.data?.name ?? null
                                      }
                                      options={municipalitiesQuery.data ?? []}
                                      isLoading={municipalitiesQuery.isFetching}
                                      onSearchChange={setMunicipalityQuery}
                                      onValueChange={(id, label) => {
                                        setMunicipalityQuery(label);
                                        field.onChange(id);
                                      }}
                                      onClear={() => {
                                        setMunicipalityQuery("");
                                        field.onChange("");
                                      }}
                                    />
                                  </FormControl>
                                  <FormMessage className="text-xs" />
                                </FormItem>
                              )}
                            />
                          </div>
                        ) : (
                          <div />
                        )}

                        {hasContributorTypeField ? (
                          <div className="space-y-2">
                            <div className="text-sm text-muted-foreground">
                              {t("form.fields.contributorType")}
                            </div>
                            <Select
                              value={values.contributorType}
                              onValueChange={(value) =>
                                setValue(
                                  "contributorType",
                                  value === "person" ? "person" : "company",
                                  { shouldDirty: true },
                                )
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue
                                  placeholder={t("form.placeholders.contributorType")}
                                />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="company">
                                  {t("form.options.company")}
                                </SelectItem>
                                <SelectItem value="person">
                                  {t("form.options.person")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        ) : (
                          <div />
                        )}
                      </div>
                    ) : null}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {values.contributorType === "company" ? (
                        <div className="space-y-2">
                          <div className="text-sm text-muted-foreground">
                            {t("form.fields.tradeName")}
                          </div>
                          <InputGroup>
                            <InputGroupInput
                              value={values.tradeName}
                              onChange={(event) =>
                                setValue("tradeName", event.target.value, {
                                  shouldDirty: true,
                                })
                              }
                              placeholder={t("form.placeholders.tradeName")}
                            />
                            <InputGroupAddon align="inline-start">
                              <Building2 className="size-4" />
                            </InputGroupAddon>
                          </InputGroup>
                        </div>
                      ) : (
                        <div />
                      )}

                      {hasVatResponsibilityField ? (
                        <div className="space-y-2">
                          <div className="text-sm text-muted-foreground">
                            {t("form.fields.vatResponsibility")}
                          </div>
                          <Select
                            value={values.vatResponsibility}
                            onValueChange={(value) =>
                              setValue(
                                "vatResponsibility",
                                value === "iva_not_responsible"
                                  ? "iva_not_responsible"
                                  : "iva_responsible",
                                { shouldDirty: true },
                              )
                            }
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue
                              placeholder={t("form.placeholders.vatResponsibility")}
                            />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="iva_responsible">
                                {t("form.options.ivaResponsible")}
                              </SelectItem>
                              <SelectItem value="iva_not_responsible">
                                {t("form.options.ivaNotResponsible")}
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      ) : (
                        <div />
                      )}

                      <div className="space-y-2 sm:col-span-2">
                        <div className="text-sm text-muted-foreground">
                          {t("form.fields.address")}
                        </div>
                        <FormField
                          control={control}
                          name="address"
                          rules={{
                            validate: (value) =>
                              !values.requiresElectronicInvoice ||
                              String(value || "").trim().length > 0 ||
                              t("form.validation.addressRequired"),
                          }}
                          render={({ field }) => (
                            <FormItem className="gap-1">
                              <FormControl>
                                <InputGroup>
                                  <InputGroupInput
                                    value={field.value ?? ""}
                                    onChange={field.onChange}
                                    placeholder={t("form.placeholders.address")}
                                  />
                                  <InputGroupAddon align="inline-start">
                                    <MapPinIcon className="size-4" />
                                  </InputGroupAddon>
                                </InputGroup>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
                    {t("form.fiscal.basicInfoOnly")}
                  </div>
                )}
                </section>
              ) : null}
            </div>

            <SheetFooter className="flex flex-row justify-end gap-2 px-0">
              <Button
                type="button"
                variant="ghost"
                onClick={closeAndReset}
                disabled={isSubmitting}
              >
                {t("actions.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? isEdit
                    ? t("form.actions.saving")
                    : t("form.actions.creating")
                  : isEdit
                    ? t("form.actions.save")
                    : t("form.actions.create")}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
