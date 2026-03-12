"use client";

import { getCustomerByIdAction } from "@/actions/customers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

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
        `Límite de clientes alcanzado (${customerLimit.used} de ${customerLimit.limit}).`,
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

      toast.success(isEdit ? "Cliente actualizado" : "Cliente creado");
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
          <SheetTitle>{isEdit ? "Editar cliente" : "Crear cliente"}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? "Actualiza los datos del cliente para próximas ventas."
              : "Registra un cliente para asociarlo a ventas del POS."}
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="px-4 py-1 space-y-5">
          <section className="space-y-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">
              Datos del cliente
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Nombre completo</div>
              <Input
                placeholder="Ingresa el nombre completo"
                {...register("fullName", {
                  validate: (value) =>
                    value.trim().length > 0 || "El nombre es obligatorio",
                })}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Teléfono</div>
                <Input
                  placeholder="Ingresa el teléfono"
                  {...register("phone", {
                    validate: (value) =>
                      value.trim().length > 0 || "El teléfono es obligatorio",
                  })}
                />
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Email</div>
                <FormField
                  control={control}
                  name="email"
                  rules={{
                    validate: (value) => {
                      const email = String(value || "").trim();
                      if (values.requiresElectronicInvoice && !email) {
                        return "El email es obligatorio para factura electrónica";
                      }
                      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                        return "Email inválido";
                      }
                      return true;
                    },
                  }}
                  render={({ field }) => (
                    <FormItem className="gap-1">
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Ingresa el email"
                          value={field.value ?? ""}
                          onChange={field.onChange}
                        />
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
                  Datos fiscales
                </div>
                <div className="text-xs text-muted-foreground">
                  Activa esta sección solo si el cliente requiere factura electrónica.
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
                    ? "Cliente listo para factura electrónica"
                    : "Faltan datos fiscales"}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">Tipo documento</div>
                    <FormField
                      control={control}
                      name="documentTypeCode"
                      rules={{
                        validate: (value) =>
                          !values.requiresElectronicInvoice ||
                          String(value || "").trim().length > 0 ||
                          "Selecciona tipo de documento",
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
                                <SelectValue placeholder="Selecciona tipo" />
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
                    <div className="text-sm text-muted-foreground">No. documento</div>
                    <FormField
                      control={control}
                      name="documentNumber"
                      rules={{
                        validate: (value) => {
                          if (!values.requiresElectronicInvoice) return true;
                          const rawValue = String(value || "").trim();
                          if (!rawValue) return "El número de documento es obligatorio";
                          const validation = validateFiscalDocumentByType({
                            documentTypeCode: values.documentTypeCode,
                            documentNumber: rawValue,
                          });
                          return validation.isValid
                            ? true
                            : validation.error || "Documento fiscal inválido";
                        },
                      }}
                      render={({ field }) => (
                        <FormItem className="gap-1">
                          <FormControl>
                            <Input
                              value={field.value ?? ""}
                              placeholder="Ingresa el número de documento"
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
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {isNit && (
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">DV (solo NIT)</div>
                    <Input
                      value={values.dv}
                      readOnly
                      placeholder="Calculado automáticamente"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Dirección</div>
                  <FormField
                    control={control}
                    name="address"
                    rules={{
                      validate: (value) =>
                        !values.requiresElectronicInvoice ||
                        String(value || "").trim().length > 0 ||
                        "La dirección fiscal es obligatoria",
                    }}
                    render={({ field }) => (
                      <FormItem className="gap-1">
                        <FormControl>
                          <Input
                            value={field.value ?? ""}
                            onChange={field.onChange}
                            placeholder="Ingresa la dirección fiscal"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Municipio</div>
                  <FormField
                    control={control}
                    name="municipalityId"
                    rules={{
                      validate: (value) =>
                        !values.requiresElectronicInvoice ||
                        String(value || "").trim().length > 0 ||
                        "Selecciona un municipio fiscal",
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
                Se guardará solo la información básica del cliente para el POS.
              </div>
            )}
          </section>
          </form>
        </Form>

        <SheetFooter>
          <div className="flex w-full items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={closeAndReset}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isEdit
                  ? "Guardando..."
                  : "Creando..."
                : isEdit
                  ? "Guardar"
                  : "Crear cliente"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
