"use client";

import { getCustomerByIdAction } from "@/actions/customers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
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
import {
  useFeMunicipalities,
  useFeMunicipalityLabel,
} from "@/hooks/pos/use-fe-municipalities";
import { IDENTIFICATION_DOCUMENT_OPTIONS } from "@/lib/fiscal/catalogs";
import {
  calculateNitDv,
  normalizeFiscalDocumentByType,
  sanitizeDigits,
  validateFiscalDocumentByType,
} from "@/lib/fiscal/nit-utils";
import { mapCustomerRpcError } from "@/lib/pos/customer-errors";
import { Customer } from "@/types/customer";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { MunicipalitySearchSelect } from "@/components/pos/municipality-search-select";
import { usePlanLimit } from "@/hooks/use-plan-limits";
import { useBillingUsageStore } from "@/hooks/use-billing-usage-store";
import { useTranslation } from "react-i18next";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { IdCardIcon, MailIcon, MapPinIcon, UserIcon } from "lucide-react";

type CustomerFormValues = {
  fullName: string;
  phone: string;
  email: string;
  requiresElectronicInvoice: boolean;
  documentTypeCode: string;
  documentNumber: string;
  dv: string;
  address: string;
  municipalityId: string;
  municipalityQuery: string;
};

interface CustomerFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeId: string;
  actorEmployeeId: string;
  customer?: Customer | null;
  onCompleted?: () => void;
}

function buildDefaults(base?: Customer | null): CustomerFormValues {
  return {
    fullName: base?.full_name ?? "",
    phone: base?.phone ?? "",
    email: base?.email ?? "",
    requiresElectronicInvoice: Boolean(
      base?.document_type_code ||
        base?.document_number ||
        base?.municipality_id ||
        base?.is_fiscal_complete,
    ),
    documentTypeCode: base?.document_type_code ?? "",
    documentNumber: base?.document_number ?? "",
    dv: base?.dv ?? "",
    address: base?.address ?? "",
    municipalityId: base?.municipality_id?.toString() ?? "",
    municipalityQuery: "",
  };
}

export function CustomerFormSheet({
  open,
  onOpenChange,
  storeId,
  actorEmployeeId,
  customer,
  onCompleted,
}: CustomerFormSheetProps) {
  const { t } = useTranslation("app-store-customers");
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

  const form = useForm<CustomerFormValues>({
    defaultValues: buildDefaults(customer),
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
  const isNit = values.documentTypeCode === "6";
  const isCedula = values.documentTypeCode === "3";

  const municipalitySearch = useFeMunicipalities(values.municipalityQuery || "");
  const selectedMunicipality = useFeMunicipalityLabel(values.municipalityId);

  const customerDetailQuery = useQuery({
    queryKey: ["customer-detail-sheet", customer?.id, actorEmployeeId],
    queryFn: async () => {
      if (!customer?.id || !actorEmployeeId) return null;
      const { data, error } = await getCustomerByIdAction(
        customer.id,
        actorEmployeeId,
      );
      if (error) throw error;
      return data;
    },
    enabled: open && isEdit && !!customer?.id && !!actorEmployeeId,
    staleTime: 15_000,
  });

  const fiscalReady = useMemo(() => {
    if (!values.requiresElectronicInvoice) return false;
    return Boolean(
      values.documentTypeCode.trim() &&
        values.documentNumber.trim() &&
        values.address.trim() &&
        values.municipalityId.trim() &&
        values.email.trim(),
    );
  }, [values]);

  useEffect(() => {
    if (!open) return;
    reset(buildDefaults(customer));
  }, [open, customer, reset]);

  useEffect(() => {
    if (!open || !isEdit) return;
    if (!customerDetailQuery.data) return;
    reset(buildDefaults(customerDetailQuery.data));
  }, [open, isEdit, customerDetailQuery.data, reset]);

  useEffect(() => {
    if (!isNit) {
      setValue("dv", "");
      return;
    }
    const nitValue = sanitizeDigits(values.documentNumber);
    setValue("dv", nitValue ? calculateNitDv(nitValue) : "");
  }, [isNit, values.documentNumber, setValue]);

  useEffect(() => {
    if (!values.requiresElectronicInvoice) {
      clearErrors([
        "documentTypeCode",
        "documentNumber",
        "address",
        "municipalityId",
        "email",
      ]);
      return;
    }
    void trigger([
      "documentTypeCode",
      "documentNumber",
      "address",
      "municipalityId",
      "email",
    ]);
  }, [values.requiresElectronicInvoice, clearErrors, trigger]);

  const closeAndReset = () => {
    reset(buildDefaults(customer));
    onOpenChange(false);
  };

  const onSubmit = async (raw: CustomerFormValues) => {
    if (!storeId || !actorEmployeeId) return;
    if (!isEdit && customerLimit.hasLimit && customerLimit.reached) {
      toast.error(
        t("form.limitReached", {
          used: customerLimit.used,
          limit: customerLimit.limit,
        }),
      );
      return;
    }

    const nameValue = raw.fullName.trim();
    const phoneValue = raw.phone.trim();
    const emailValue = raw.email.trim();
    const documentTypeValue = raw.documentTypeCode.trim();
    const documentNumberValue = raw.documentNumber.trim();
    const sanitizedDocumentNumber = normalizeFiscalDocumentByType(
      documentTypeValue,
      documentNumberValue,
    );
    const dvValue = raw.dv.trim();
    const addressValue = raw.address.trim();
    const municipalityValue = raw.municipalityId.trim();

    const resolvedOrganizationTypeId = raw.requiresElectronicInvoice
      ? isNit
        ? 1
        : 2
      : null;
    const resolvedTributeId = raw.requiresElectronicInvoice
      ? isNit
        ? 1
        : 21
      : null;
    const resolvedFiscalResponsibilities = raw.requiresElectronicInvoice
      ? isNit
        ? ["O-13"]
        : ["R-99-PN"]
      : null;

    const payload = {
      fullName: nameValue,
      phone: phoneValue,
      email: emailValue || null,
      legalName: nameValue,
      tradeName: null,
      billingEmail: emailValue || null,
      billingPhone: phoneValue,
      documentTypeCode: raw.requiresElectronicInvoice ? documentTypeValue : null,
      documentNumber: raw.requiresElectronicInvoice
        ? sanitizedDocumentNumber
        : null,
      dv: raw.requiresElectronicInvoice && isNit ? dvValue || null : null,
      address: raw.requiresElectronicInvoice ? addressValue : null,
      municipalityId:
        raw.requiresElectronicInvoice && municipalityValue
          ? Number(municipalityValue)
          : null,
      organizationTypeId: resolvedOrganizationTypeId,
      tributeId: resolvedTributeId,
      fiscalResponsibilities: resolvedFiscalResponsibilities,
      notes: null,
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
      toast.error(mapCustomerRpcError(error));
    }
  };

  const selectedMunicipalityLabel = useMemo(() => {
    if (!values.municipalityId) return "";
    if (values.municipalityQuery.trim()) return values.municipalityQuery.trim();
    if (selectedMunicipality.data) {
      return `${selectedMunicipality.data.name}${
        selectedMunicipality.data.department
          ? ` - ${selectedMunicipality.data.department}`
          : ""
      }`;
    }
    return `ID ${values.municipalityId}`;
  }, [values.municipalityId, values.municipalityQuery, selectedMunicipality.data]);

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
      <SheetContent className="sm:max-w-lg max-h-screen overflow-y-auto">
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
          <form onSubmit={handleSubmit(onSubmit)} className="px-4 py-1 space-y-5">
          <section className="space-y-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">
              {t("form.sections.customerData")}
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {t("form.fields.fullName")}
              </div>
              <InputGroup>
                <InputGroupInput
                  placeholder={t("form.placeholders.fullName")}
                  {...register("fullName", {
                    validate: (value) =>
                      value.trim().length > 0 || t("form.validation.nameRequired"),
                  })}
                />
                <InputGroupAddon align="inline-start">
                  <UserIcon className="size-4" />
                </InputGroupAddon>
              </InputGroup>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">
                  {t("form.fields.phone")}
                </div>
                <FormField
                  control={control}
                  name="phone"
                  rules={{
                    validate: (value) =>
                      value.trim().length > 0 || t("form.validation.phoneRequired"),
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
            </div>
          </section>

          <section className="space-y-3 border-t pt-4">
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      {t("form.fields.documentType")}
                    </div>
                    <FormField
                      control={control}
                      name="documentTypeCode"
                      rules={{
                        validate: (value) =>
                          !values.requiresElectronicInvoice ||
                          String(value || "").trim().length > 0 ||
                          t("form.validation.documentTypeRequired"),
                      }}
                      render={({ field }) => (
                        <FormItem className="gap-1">
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={(nextValue) => {
                                field.onChange(nextValue);
                                if (nextValue !== "6") setValue("dv", "");
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("form.placeholders.documentType")} />
                              </SelectTrigger>
                              <SelectContent>
                                {IDENTIFICATION_DOCUMENT_OPTIONS.map((option) => (
                                  <SelectItem key={option.value} value={option.value}>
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

                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      {t("form.fields.documentNumber")}
                    </div>
                    <FormField
                      control={control}
                      name="documentNumber"
                      rules={{
                        validate: (value) => {
                          if (!values.requiresElectronicInvoice) return true;
                          const rawValue = String(value || "").trim();
                          if (!rawValue)
                            return t("form.validation.documentNumberRequired");
                          const validation = validateFiscalDocumentByType({
                            documentTypeCode: values.documentTypeCode,
                            documentNumber: rawValue,
                          });
                          return validation.isValid
                            ? true
                            : validation.error || t("form.validation.invalidDocument");
                        },
                      }}
                      render={({ field }) => (
                        <FormItem className="gap-1">
                          <FormControl>
                            <InputGroup>
                              <InputGroupInput
                                value={field.value ?? ""}
                                placeholder={t("form.placeholders.documentNumber")}
                                onChange={(event) =>
                                  field.onChange(
                                    normalizeFiscalDocumentByType(
                                      values.documentTypeCode,
                                      isNit || isCedula
                                        ? sanitizeDigits(event.target.value)
                                        : event.target.value,
                                    ),
                                  )
                                }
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

                {isNit && (
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      {t("form.fields.dv")}
                    </div>
                    <Input
                      value={values.dv}
                      readOnly
                      placeholder={t("form.placeholders.dv")}
                    />
                  </div>
                )}

                <div className="space-y-2">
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
                        String(value || "").trim().length > 0 ||
                        t("form.validation.municipalityRequired"),
                    }}
                    render={() => (
                      <FormItem className="gap-1">
                        <FormControl>
                          <MunicipalitySearchSelect
                            value={values.municipalityId}
                            search={values.municipalityQuery}
                            selectedLabel={selectedMunicipalityLabel}
                            options={municipalitySearch.data ?? []}
                            isLoading={municipalitySearch.isFetching}
                            onSearchChange={(nextValue) =>
                              setValue("municipalityQuery", nextValue)
                            }
                            onValueChange={(id, label) => {
                              setValue("municipalityId", id, {
                                shouldDirty: true,
                                shouldTouch: true,
                                shouldValidate: true,
                              });
                              setValue("municipalityQuery", label);
                            }}
                            onClear={() => {
                              setValue("municipalityId", "", {
                                shouldDirty: true,
                                shouldTouch: true,
                                shouldValidate: true,
                              });
                              setValue("municipalityQuery", "");
                            }}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            ) : (
              <div className="rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                {t("form.fiscal.basicInfoOnly")}
              </div>
            )}
          </section>
          </form>
        </Form>

        <SheetFooter>
          <div className="flex w-full items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={closeAndReset}>
              {t("actions.cancel")}
            </Button>
            <Button
              type="button"
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isEdit
                  ? t("form.actions.saving")
                  : t("form.actions.creating")
                : isEdit
                  ? t("form.actions.save")
                  : t("form.actions.create")}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
