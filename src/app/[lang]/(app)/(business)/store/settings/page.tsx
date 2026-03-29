"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { StoreLogoPicker } from "@/components/store-logo-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/hooks/pos/use-stores";
import { useStoreById } from "@/hooks/pos/use-store-by-id";
import { useStoreSettingsActions } from "@/hooks/pos/use-store-settings-actions";
import { getStoreFiscalProfileAction } from "@/actions/store/set-store-fiscal-data";
import {
  getFiscalSetupStatusAction,
  getStoreFiscalProviderAccountAction,
  getStoreNumberingRangesAction,
} from "@/actions/fiscal";
import {
  calculateNitDv,
  sanitizeDigits,
  validateNitBasic,
} from "@/lib/fiscal/nit-utils";
import {
  useFeMunicipalities,
  useFeMunicipalityLabel,
} from "@/hooks/pos/use-fe-municipalities";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  CardTitle as TypoCardTitle,
  PageTitle,
  Text,
} from "@/components/typography";
import { toast } from "sonner";
import { MunicipalitySearchSelect } from "@/components/pos/municipality-search-select";
import {
  Building2,
  Camera,
  Hash,
  KeyRound,
  Mail,
  MapPin,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useTranslation } from "react-i18next";
import { bgGradient } from "@/lib/ui/bg-gradient";
import { cn } from "@/lib/utils";
import flags from "react-phone-number-input/flags";

type ContributorType = "person" | "company";
type VatResponsibility = "iva_responsible" | "iva_not_responsible";
type FiscalValidationValues = {
  legalName: string;
  nit: string;
  billingEmail: string;
  fiscalAddress: string;
  municipalityId: string;
};

type CredentialFormValues = {
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
};

type FiscalProvider = "factus" | "siigo" | "alegra" | "custom";
const DEFAULT_FISCAL_PROVIDER: FiscalProvider = "factus";
type FiscalScope = {
  storeId: string;
  provider: FiscalProvider;
  environment: "sandbox" | "production";
};

function deriveContributorType(
  organizationTypeId?: number | null,
): ContributorType {
  return organizationTypeId === 1 ? "company" : "person";
}

function resolveCountryDisplay(countryCode?: string | null) {
  const normalized = String(countryCode || "CO").trim().toUpperCase();
  const regionNames = new Intl.DisplayNames(["es"], { type: "region" });
  return {
    code: normalized,
    name: regionNames.of(normalized) ?? normalized,
  };
}

export default function Page() {
  const { t } = useTranslation("app-store-settings");
  const activeStore = useStore((state) => state.activeStore);
  const updateActiveStore = useStore((state) => state.updateActiveStore);
  const { currentEmployee } = usePOSSession();
  const queryClient = useQueryClient();
  const storeId = activeStore?.id;
  const { data: singleStore, isLoading } = useStoreById(storeId);
  const {
    editStore,
    updateLogo,
    saveFiscalData,
    saveFiscalProviderAccount,
    clearFiscalProviderAccount,
  } = useStoreSettingsActions();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoDialogOpen, setLogoDialogOpen] = useState(false);
  const [logoDraftSnapshot, setLogoDraftSnapshot] = useState<{
    logoPreview: string | null;
    pendingLogoFile: File | null;
    removeLogo: boolean;
  } | null>(null);
  const [savingLogo, setSavingLogo] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingFiscal, setSavingFiscal] = useState(false);
  const [savingCredentials, setSavingCredentials] = useState(false);
  const [clearingCredentials, setClearingCredentials] = useState(false);
  const [legalName, setLegalName] = useState("");
  const [environment, setEnvironment] = useState<"sandbox" | "production">(
    "sandbox",
  );
  const [provider, setProvider] =
    useState<FiscalProvider>(DEFAULT_FISCAL_PROVIDER);
  const [credentialsEnabled, setCredentialsEnabled] = useState(true);
  const [credentialForm, setCredentialForm] = useState<CredentialFormValues>({
    clientId: "",
    clientSecret: "",
    username: "",
    password: "",
  });
  const [nit, setNit] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [billingPhone, setBillingPhone] = useState("");
  const [fiscalAddress, setFiscalAddress] = useState("");
  const [dv, setDv] = useState("");
  const [municipalityId, setMunicipalityId] = useState("");
  const [municipalityQuery, setMunicipalityQuery] = useState("");
  const [contributorType, setContributorType] =
    useState<ContributorType>("person");
  const [vatResponsibility, setVatResponsibility] = useState<VatResponsibility>(
    "iva_not_responsible",
  );
  const isNit = true;
  const fiscalValidationForm = useForm<FiscalValidationValues>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      legalName: "",
      nit: "",
      billingEmail: "",
      fiscalAddress: "",
      municipalityId: "",
    },
  });

  const fiscalProfileQuery = useQuery({
    queryKey: ["store-fiscal-profile", storeId, environment, provider],
    queryFn: async () => {
      if (!storeId) return null;
      const { data, error } = await getStoreFiscalProfileAction({
        storeId,
        environment,
        provider,
      });
      if (error) throw error;
      return data;
    },
    enabled: !!storeId,
    staleTime: 10_000,
  });
  const municipalitiesQuery = useFeMunicipalities(municipalityQuery);
  const selectedMunicipality = useFeMunicipalityLabel(municipalityId);
  const invoiceRangesQuery = useQuery({
    queryKey: [
      "store-numbering-ranges",
      storeId,
      environment,
      provider,
      "21",
    ],
    queryFn: async () => {
      if (!storeId) return [];
      const { data } = await getStoreNumberingRangesAction({
        storeId,
        environment,
        provider,
        documentTypeCode: "21",
        isActive: true,
        limit: 5,
        offset: 0,
      });
      return data;
    },
    enabled: !!storeId,
    staleTime: 15_000,
  });
  const fiscalSetupQuery = useQuery({
    queryKey: ["fiscal-setup-status", storeId, environment, provider],
    queryFn: async () => {
      if (!storeId) return null;
      const { data, error } = await getFiscalSetupStatusAction({
        storeId,
        environment,
        provider,
      });
      if (error) throw error;
      return data;
    },
    enabled: !!storeId,
    staleTime: 15_000,
  });
  const fiscalScope = useMemo<FiscalScope | null>(() => {
    if (!storeId) return null;
    return {
      storeId,
      provider,
      environment,
    };
  }, [environment, provider, storeId]);

  const fiscalProviderAccountQuery = useQuery({
    queryKey: [
      "store-fiscal-provider-account",
      storeId,
      environment,
      provider,
    ],
    queryFn: async () => {
      if (!storeId) return null;
      const { data, error } = await getStoreFiscalProviderAccountAction({
        storeId,
        environment,
        provider,
      });
      if (error) throw error;
      return data;
    },
    enabled: !!storeId,
    staleTime: 10_000,
  });

  useEffect(() => {
    if (!singleStore) return;
    setName(singleStore.name || "");
    setPhone(singleStore.phone || "");
    setAddress(singleStore.address || "");
    setLogoPreview(singleStore.logo_url || null);
    setRemoveLogo(false);
  }, [singleStore]);

  useEffect(() => {
    const profile = fiscalProfileQuery.data;
    if (!profile || profile.exists === false) return;
    setLegalName(profile.legal_name || "");
    setNit(profile.nit || "");
    setBillingEmail(profile.email || "");
    setBillingPhone(profile.phone || "");
    setFiscalAddress(profile.address || "");
    setDv(profile.dv || "");
    setMunicipalityId(profile.municipality_id?.toString() || "");
    setMunicipalityQuery("");
    fiscalValidationForm.setValue("legalName", profile.legal_name || "");
    fiscalValidationForm.setValue("nit", profile.nit || "");
    fiscalValidationForm.setValue("billingEmail", profile.email || "");
    fiscalValidationForm.setValue("fiscalAddress", profile.address || "");
    fiscalValidationForm.setValue(
      "municipalityId",
      profile.municipality_id?.toString() || "",
    );
    setContributorType(deriveContributorType(profile.organization_type_id));
    setVatResponsibility(
      Number(profile.tribute_id ?? 21) === 1
        ? "iva_responsible"
        : "iva_not_responsible",
    );
  }, [fiscalProfileQuery.data, fiscalValidationForm]);

  useEffect(() => {
    const metadata = fiscalProviderAccountQuery.data;
    setCredentialsEnabled(metadata?.is_active ?? true);
    setCredentialForm({
      clientId: "",
      clientSecret: "",
      username: "",
      password: "",
    });
  }, [fiscalProviderAccountQuery.data]);

  useEffect(() => {
    if (!nit.trim()) {
      setDv("");
      return;
    }
    setDv(calculateNitDv(nit));
  }, [nit]);

  useEffect(() => {
    setVatResponsibility(
      contributorType === "company" ? "iva_responsible" : "iva_not_responsible",
    );
  }, [contributorType]);

  const hasInfoChanges = useMemo(() => {
    if (!singleStore) return false;
    return (
      name.trim() !== (singleStore.name || "") ||
      phone.trim() !== (singleStore.phone || "") ||
      address.trim() !== (singleStore.address || "")
    );
  }, [singleStore, name, phone, address]);

  const hasLogoChanges = useMemo(() => {
    if (!singleStore) return false;
    if (removeLogo && singleStore.logo_url) return true;
    if (pendingLogoFile) return true;
    return false;
  }, [singleStore, removeLogo, pendingLogoFile]);

  const hasFiscalChanges = useMemo(() => {
    const source = fiscalProfileQuery.data;
    if (!source) return false;
    const sourceContributorType = deriveContributorType(
      source.organization_type_id,
    );
    const sourceVatResponsibility =
      Number(source.tribute_id ?? 21) === 1
        ? "iva_responsible"
        : "iva_not_responsible";

    if (source.exists === false) {
      return (
        legalName.trim().length > 0 ||
        nit.trim().length > 0 ||
        billingEmail.trim().length > 0 ||
        municipalityId.trim().length > 0 ||
        fiscalAddress.trim().length > 0
      );
    }
    return (
      environment !==
        (source.environment === "production" ? "production" : "sandbox") ||
      legalName.trim() !== (source.legal_name || "") ||
      nit.trim() !== (source.nit || "") ||
      billingEmail.trim() !== (source.email || "") ||
      billingPhone.trim() !== (source.phone || "") ||
      fiscalAddress.trim() !== (source.address || "") ||
      dv.trim() !== (source.dv || "") ||
      municipalityId.trim() !== (source.municipality_id?.toString() || "") ||
      contributorType !== sourceContributorType ||
      vatResponsibility !== sourceVatResponsibility
    );
  }, [
    fiscalProfileQuery.data,
    environment,
    legalName,
    nit,
    billingEmail,
    billingPhone,
    fiscalAddress,
    dv,
    municipalityId,
    contributorType,
    vatResponsibility,
  ]);

  const hasCredentialInput = useMemo(
    () =>
      Object.values(credentialForm).some(
        (value) => String(value || "").trim().length > 0,
      ),
    [credentialForm],
  );

  const hasCredentialChanges = useMemo(() => {
    const currentIsActive = fiscalProviderAccountQuery.data?.is_active ?? true;
    return currentIsActive !== credentialsEnabled || hasCredentialInput;
  }, [credentialsEnabled, fiscalProviderAccountQuery.data?.is_active, hasCredentialInput]);

  const selectedEnvironmentLabel = useMemo(
    () =>
      environment === "production"
        ? t("fiscal.options.environmentProduction")
        : t("fiscal.options.environmentSandbox"),
    [environment, t],
  );

  const selectedProviderLabel = useMemo(() => {
    if (provider === "siigo") return "Siigo";
    if (provider === "alegra") return "Alegra";
    if (provider === "custom") return t("fiscal.options.providerCustom");
    return t("fiscal.options.providerFactus");
  }, [provider, t]);

  const selectedMunicipalityLabel = useMemo(() => {
    if (!municipalityId) return "";
    if (municipalityQuery.trim()) return municipalityQuery.trim();
    if (!selectedMunicipality.data) {
      return t("fiscal.fields.municipalityIdFallback", { id: municipalityId });
    }
    return `${selectedMunicipality.data.name}${
      selectedMunicipality.data.department
        ? ` - ${selectedMunicipality.data.department}`
        : ""
    }`;
  }, [municipalityId, municipalityQuery, selectedMunicipality.data, t]);

  const storeCountry = useMemo(
    () => resolveCountryDisplay((singleStore as { country?: string | null } | null)?.country),
    [singleStore],
  );
  const CountryFlag =
    (flags as Record<string, React.ComponentType<{ title?: string }>>)[
      storeCountry.code
    ] ?? null;

  const missingReadinessItems = useMemo(() => {
    const setup = fiscalSetupQuery.data;
    if (!setup || setup.is_ready) return [];
    return [
      !setup.has_profile ? t("fiscal.missingProfile") : null,
      !setup.has_credentials ? t("fiscal.missingCredentials") : null,
      !setup.has_invoice_range ? t("fiscal.missingInvoiceRange") : null,
      !setup.has_credit_note_range ? t("fiscal.missingCreditNoteRange") : null,
    ].filter(Boolean) as string[];
  }, [fiscalSetupQuery.data, t]);

  const invalidateFiscalQueries = () => {
    if (!storeId) return;
    queryClient.invalidateQueries({
      queryKey: ["store-fiscal-profile", storeId, environment, provider],
    });
    queryClient.invalidateQueries({
      queryKey: [
        "store-fiscal-provider-account",
        storeId,
        environment,
        provider,
      ],
    });
    queryClient.invalidateQueries({
      queryKey: ["fiscal-setup-status", storeId, environment, provider],
    });
    queryClient.invalidateQueries({
      queryKey: ["store-numbering-ranges", storeId, environment, provider],
    });
  };

  const handleLogoConfirm = (file: File) => {
    setPendingLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setRemoveLogo(false);
  };

  const handleRemoveLogo = () => {
    setPendingLogoFile(null);
    setLogoPreview(null);
    setRemoveLogo(true);
  };

  const handleSaveLogo = async () => {
    if (!storeId || !singleStore) return false;
    setSavingLogo(true);

    const prevLogo = activeStore?.logo_url ?? singleStore.logo_url ?? null;
    updateActiveStore({ logo_url: logoPreview || undefined });

    const { error, data } = await updateLogo({
      storeId,
      file: pendingLogoFile,
      remove: removeLogo,
    });

    setSavingLogo(false);

    if (error) {
      updateActiveStore({ logo_url: prevLogo || undefined });
      toast.error(error.message || t("errors.updateLogoFailed"));
      return false;
    }

    const finalUrl = data?.logoUrl ?? logoPreview ?? null;
    updateActiveStore({ logo_url: finalUrl || undefined });
    queryClient.setQueryData(["store-by-id", storeId], (prev: any) => {
      if (!prev) return prev;
      if (Array.isArray(prev)) {
        return prev.map((store) =>
          store?.id === storeId
            ? {
                ...store,
                logo_url: finalUrl,
              }
            : store,
        );
      }
      return {
        ...prev,
        logo_url: finalUrl,
      };
    });
    queryClient.invalidateQueries({
      queryKey: ["store-by-id", storeId],
      exact: true,
    });
    setPendingLogoFile(null);
    setRemoveLogo(false);
    if (finalUrl) setLogoPreview(finalUrl);
    toast.success(t("toasts.logoUpdated"));
    return true;
  };

  const openLogoDialog = () => {
    setLogoDraftSnapshot({
      logoPreview,
      pendingLogoFile,
      removeLogo,
    });
    setLogoDialogOpen(true);
  };

  const closeLogoDialogDiscard = () => {
    if (logoDraftSnapshot) {
      setLogoPreview(logoDraftSnapshot.logoPreview);
      setPendingLogoFile(logoDraftSnapshot.pendingLogoFile);
      setRemoveLogo(logoDraftSnapshot.removeLogo);
    }
    setLogoDialogOpen(false);
    setLogoDraftSnapshot(null);
  };

  const handleSaveInfo = async () => {
    if (!storeId || !singleStore || !currentEmployee?.id) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error(t("errors.storeNameRequired"));
      return;
    }

    setSavingInfo(true);
    const prev = {
      name: singleStore.name,
      phone: singleStore.phone,
      address: singleStore.address,
    };

    updateActiveStore({ name: trimmedName, phone, address });

    const { error, data } = await editStore({
      storeId,
      employeeId: currentEmployee.id,
      name: trimmedName,
      address: address.trim(),
      phone: phone.trim(),
      logoUrl: singleStore.logo_url,
      currencyCode: singleStore.currency_code ?? null,
    });

    setSavingInfo(false);

    if (error) {
      updateActiveStore({
        name: prev.name,
        phone: prev.phone,
        address: prev.address,
      });
      toast.error(error.message || t("errors.saveStoreInfoFailed"));
      return;
    }

    const updatedStore = (Array.isArray(data) ? data[0] : data) ?? null;
    if (updatedStore) {
      updateActiveStore({
        name: updatedStore.name ?? trimmedName,
        phone: updatedStore.phone ?? phone.trim(),
        address: updatedStore.address ?? address.trim(),
        logo_url: updatedStore.logo_url ?? singleStore.logo_url ?? undefined,
        is_active: updatedStore.is_active ?? singleStore.is_active,
      });
      queryClient.setQueryData(["store-by-id", storeId], (prev: any) => ({
        ...(prev ?? {}),
        ...updatedStore,
      }));
      setName(updatedStore.name ?? trimmedName);
      setPhone(updatedStore.phone ?? phone.trim());
      setAddress(updatedStore.address ?? address.trim());
      setLogoPreview(updatedStore.logo_url ?? null);
    }

    toast.success(t("toasts.storeInfoUpdated"));
  };

  const handleSaveFiscal = async () => {
    if (!storeId || !singleStore) return;
    const isValid = await fiscalValidationForm.trigger([
      "legalName",
      "nit",
      "billingEmail",
      "fiscalAddress",
      "municipalityId",
    ]);
    if (!isValid) {
      toast.error(t("errors.reviewFiscalFields"));
      return;
    }
    const mappedFiscalValues =
      contributorType === "company"
        ? {
            organizationTypeId: 1,
            tributeId: 1,
            fiscalResponsibilities: ["O-13"],
          }
        : {
            organizationTypeId: 2,
            tributeId: 21,
            fiscalResponsibilities: ["R-99-PN"],
          };
    const isCreateMode = fiscalProfileQuery.data?.exists === false;
    const cleanNit = sanitizeDigits(nit);
    const nitValidation = validateNitBasic(cleanNit);
    if (!nitValidation.isValid) {
      toast.error(nitValidation.error || t("errors.invalidNit"));
      return;
    }
    const computedDv = calculateNitDv(cleanNit);

    if (
      isCreateMode &&
      (!legalName.trim() ||
        !nit.trim() ||
        !computedDv.trim() ||
        !billingEmail.trim() ||
        !fiscalAddress.trim() ||
        !municipalityId.trim())
    ) {
      toast.error(
        t("errors.completeFiscalRequired"),
      );
      return;
    }

    setSavingFiscal(true);

    const { error, data } = await saveFiscalData({
      storeId,
      environment,
      provider,
      legalName: legalName.trim() || null,
      tradeName: name.trim() || null,
      nit: cleanNit || null,
      billingEmail: billingEmail.trim() || null,
      billingPhone: billingPhone.trim() || null,
      address: fiscalAddress.trim() || null,
      identificationDocumentId: 6,
      dv: computedDv || null,
      municipalityId: municipalityId.trim() ? Number(municipalityId) : null,
      organizationTypeId: mappedFiscalValues.organizationTypeId,
      tributeId: mappedFiscalValues.tributeId,
      fiscalResponsibilities: mappedFiscalValues.fiscalResponsibilities,
    });

    setSavingFiscal(false);

    if (error) {
      toast.error(error.message || t("errors.saveFiscalProfileFailed"));
      return;
    }

    invalidateFiscalQueries();
    const updatedStore = (Array.isArray(data) ? data[0] : data) ?? null;
    if (updatedStore?.address) setFiscalAddress(updatedStore.address);

    toast.success(t("toasts.fiscalProfileUpdated"));
  };

  const handleSaveCredentials = async () => {
    if (!fiscalScope) return;

    const credentialData = Object.fromEntries(
      Object.entries(credentialForm).filter(([, value]) =>
        String(value || "").trim(),
      ),
    );

    if (Object.keys(credentialData).length === 0 && credentialsEnabled) {
      toast.error(t("errors.completeCredentialsRequired"));
      return;
    }

    setSavingCredentials(true);
    const { error } = await saveFiscalProviderAccount({
      storeId: fiscalScope.storeId,
      environment: fiscalScope.environment,
      provider: fiscalScope.provider,
      credentialData,
      technicalMetadata: {},
      isActive: credentialsEnabled,
    });
    setSavingCredentials(false);

    if (error) {
      toast.error(error.message || t("errors.saveFiscalProviderAccountFailed"));
      return;
    }

    invalidateFiscalQueries();
    setCredentialForm({
      clientId: "",
      clientSecret: "",
      username: "",
      password: "",
    });
    toast.success(t("toasts.fiscalProviderAccountUpdated"));
  };

  const handleClearCredentials = async () => {
    if (!fiscalScope) return;

    setClearingCredentials(true);
    const { error } = await clearFiscalProviderAccount({
      storeId: fiscalScope.storeId,
      environment: fiscalScope.environment,
      provider: fiscalScope.provider,
    });
    setClearingCredentials(false);

    if (error) {
      toast.error(error.message || t("errors.clearFiscalProviderAccountFailed"));
      return;
    }

    invalidateFiscalQueries();
    setCredentialForm({
      clientId: "",
      clientSecret: "",
      username: "",
      password: "",
    });
    toast.success(t("toasts.fiscalProviderAccountCleared"));
  };

  if (!storeId) {
    return (
      <div className="mx-auto w-full p-4 sm:p-6">
        <Text variant="muted">{t("states.selectStore")}</Text>
      </div>
    );
  }

  if (isLoading || !singleStore) {
    return (
      <div className="mx-auto w-full p-4 sm:p-6">
        <Text variant="muted">{t("states.loading")}</Text>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full p-4 sm:p-6">
      <div className="mb-6">
        <PageTitle>{t("page.title")}</PageTitle>
        <Text variant="muted">{t("page.description")}</Text>
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <TypoCardTitle>{t("posData.title")}</TypoCardTitle>
            <Text variant="muted">{t("posData.description")}</Text>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={openLogoDialog}
                  className="group relative inline-flex cursor-pointer rounded-md border"
                  aria-label={t("logo.changeAriaLabel")}
                >
                  {logoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={t("logo.alt")}
                      src={logoPreview}
                      className="size-24 rounded-md object-cover"
                    />
                  ) : (
                    <div
                      className={cn(
                        "size-24 rounded-md",
                        bgGradient[singleStore.name?.[0]?.toLowerCase() ?? ""] ??
                          bgGradient.default,
                      )}
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/0 text-white opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
                    <Camera className="size-4" />
                  </div>
                </button>
              </div>
              <div className="flex flex-col gap-2 w-fit">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={openLogoDialog}
                  className="w-fit"
                >
                  {t("logo.changeButton")}
                </Button>
                <Text variant="caption" className="text-muted-foreground w-48 ">
                  {t("logo.caption")}
                </Text>
              </div>
            </div>
            <section className="space-y-4">
              <div className="space-y-2">
                <Label>{t("posData.countryLabel")}</Label>
                <InputGroup>
                  <InputGroupAddon>
                    {CountryFlag ? (
                      <CountryFlag title={storeCountry.name} />
                    ) : (
                      <span className="text-xs font-medium">{storeCountry.code}</span>
                    )}
                  </InputGroupAddon>
                  <InputGroupInput
                    value={`${storeCountry.name} (${storeCountry.code})`}
                    disabled
                    readOnly
                    placeholder={t("posData.countryPlaceholder")}
                  />
                </InputGroup>
                <Text variant="caption" className="text-muted-foreground">
                  {t("posData.countryCaption")}
                </Text>
              </div>
              <div className="space-y-2">
                <Label>{t("posData.commercialNameLabel")}</Label>
                <InputGroup>
                  <InputGroupAddon>
                    <Building2 className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("posData.commercialNamePlaceholder")}
                  />
                </InputGroup>
              </div>
              <div className="space-y-2">
                <Label>{t("posData.phoneLabel")}</Label>
                <PhoneNumberInput
                  value={phone}
                  onChange={setPhone}
                  placeholder={t("posData.phonePlaceholder")}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("posData.addressLabel")}</Label>
                <InputGroup>
                  <InputGroupAddon>
                    <MapPin className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("posData.addressPlaceholder")}
                  />
                </InputGroup>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleSaveInfo}
                  disabled={!hasInfoChanges || savingInfo}
                  className="cursor-pointer"
                >
                  {savingInfo ? t("actions.saving") : t("actions.saveChanges")}
                </Button>
              </div>
            </section>
          </CardContent>
        </Card>
        <AlertDialog
          open={logoDialogOpen}
          onOpenChange={(nextOpen) => {
            if (!nextOpen && !savingLogo) {
              closeLogoDialogDiscard();
              return;
            }
            setLogoDialogOpen(nextOpen);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("logo.dialogTitle")}</AlertDialogTitle>
              <AlertDialogDescription>{t("logo.dialogDescription")}</AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex justify-center py-2">
              <StoreLogoPicker
                previewUrl={logoPreview}
                onConfirm={handleLogoConfirm}
                onRemove={handleRemoveLogo}
                disabled={savingLogo}
                showMeta={false}
                sizeClassName="size-24"
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={closeLogoDialogDiscard}>
                {t("actions.cancel")}
              </AlertDialogCancel>
              <Button
                type="button"
                onClick={async () => {
                  const ok = await handleSaveLogo();
                  if (ok) {
                    setLogoDialogOpen(false);
                    setLogoDraftSnapshot(null);
                  }
                }}
                disabled={!hasLogoChanges || savingLogo}
              >
                {savingLogo ? t("actions.saving") : t("actions.saveLogo")}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Card>
          <CardHeader>
            <TypoCardTitle>{t("fiscal.title")}</TypoCardTitle>
            <Text variant="muted">{t("fiscal.description")}</Text>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {t("fiscal.testingWarning")}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t("fiscal.fields.environment")}</Label>
                <Select
                  value={environment}
                  onValueChange={(value) =>
                    setEnvironment(
                      value === "production" ? "production" : "sandbox",
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("fiscal.fields.environmentPlaceholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sandbox">
                      {t("fiscal.options.environmentSandbox")}
                    </SelectItem>
                    <SelectItem value="production">
                      {t("fiscal.options.environmentProduction")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("fiscal.fields.provider")}</Label>
                <Select
                  value={provider}
                  onValueChange={(value) =>
                    setProvider((value as FiscalProvider) ?? DEFAULT_FISCAL_PROVIDER)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("fiscal.fields.provider")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="factus">
                      {t("fiscal.options.providerFactus")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {invoiceRangesQuery.isFetched &&
              (invoiceRangesQuery.data?.length ?? 0) === 0 && (
                <div className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {t("fiscal.noInvoiceRange")}
                </div>
              )}
            {fiscalSetupQuery.data && (
              <div
                className={`rounded-md px-3 py-2 text-sm ${
                  fiscalSetupQuery.data.is_ready
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {t("fiscal.statusLabel")}{" "}
                {fiscalSetupQuery.data.is_ready
                  ? t("fiscal.statusReady")
                  : t("fiscal.statusIncomplete")}
                .
                {!fiscalSetupQuery.data.is_ready &&
                  missingReadinessItems.length > 0 && (
                  <span>
                    {" "}{t("fiscal.missingPrefix")} {missingReadinessItems.join(", ")}
                    .
                  </span>
                )}
              </div>
            )}
            <Form {...fiscalValidationForm}>
              <section className="space-y-3 pt-2">
                <div className="space-y-2">
                  <Label>{t("fiscal.fields.legalName")}</Label>
                  <FormField
                    control={fiscalValidationForm.control}
                    name="legalName"
                    rules={{
                      validate: (value) =>
                        String(value || "").trim().length > 0 ||
                        t("fiscal.validation.legalNameRequired"),
                    }}
                    render={({ field }) => (
                      <FormItem className="gap-1">
                        <FormControl>
                          <InputGroup>
                            <InputGroupAddon>
                              <Building2 className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                              value={legalName}
                              onChange={(e) => {
                                setLegalName(e.target.value);
                                field.onChange(e.target.value);
                              }}
                              placeholder={t("fiscal.fields.legalNamePlaceholder")}
                            />
                          </InputGroup>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t("fiscal.fields.nit")}</Label>
                    <FormField
                      control={fiscalValidationForm.control}
                      name="nit"
                      rules={{
                        validate: (value) => {
                          const validation = validateNitBasic(String(value || ""));
                          return validation.isValid
                            ? true
                            : validation.error || t("errors.invalidNit");
                        },
                      }}
                      render={({ field }) => (
                        <FormItem className="gap-1">
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <Hash className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                value={nit}
                                onChange={(e) => {
                                  const clean = sanitizeDigits(e.target.value);
                                  setNit(clean);
                                  field.onChange(clean);
                                }}
                                placeholder={t("fiscal.fields.nitPlaceholder")}
                              />
                            </InputGroup>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                  {isNit && (
                    <div className="space-y-2">
                      <Label>{t("fiscal.fields.dv")}</Label>
                      <InputGroup>
                        <InputGroupAddon>
                          <Hash className="size-4" />
                        </InputGroupAddon>
                        <InputGroupInput
                          value={dv}
                          readOnly
                          placeholder={t("fiscal.fields.dvPlaceholder")}
                        />
                      </InputGroup>
                    </div>
                  )}
                </div>
              </section>

              <section className="space-y-3 pt-2">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t("fiscal.fields.billingEmail")}</Label>
                    <FormField
                      control={fiscalValidationForm.control}
                      name="billingEmail"
                      rules={{
                        validate: (value) => {
                          const email = String(value || "").trim();
                          if (!email) return t("fiscal.validation.billingEmailRequired");
                          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                            return t("fiscal.validation.billingEmailInvalid");
                          }
                          return true;
                        },
                      }}
                      render={({ field }) => (
                        <FormItem className="gap-1">
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <Mail className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                value={billingEmail}
                                onChange={(e) => {
                                  setBillingEmail(e.target.value);
                                  field.onChange(e.target.value);
                                }}
                                placeholder={t("fiscal.fields.billingEmailPlaceholder")}
                                type="email"
                              />
                            </InputGroup>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("fiscal.fields.billingPhone")}</Label>
                    <PhoneNumberInput
                      value={billingPhone}
                      onChange={setBillingPhone}
                      placeholder={t("fiscal.fields.billingPhonePlaceholder")}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t("fiscal.fields.fiscalAddress")}</Label>
                    <FormField
                      control={fiscalValidationForm.control}
                      name="fiscalAddress"
                      rules={{
                        validate: (value) =>
                          String(value || "").trim().length > 0 ||
                          t("fiscal.validation.fiscalAddressRequired"),
                      }}
                      render={({ field }) => (
                        <FormItem className="gap-1">
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <MapPin className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                value={fiscalAddress}
                                onChange={(e) => {
                                  setFiscalAddress(e.target.value);
                                  field.onChange(e.target.value);
                                }}
                                placeholder={t("fiscal.fields.fiscalAddressPlaceholder")}
                              />
                            </InputGroup>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("fiscal.fields.municipality")}</Label>
                    <FormField
                      control={fiscalValidationForm.control}
                      name="municipalityId"
                      rules={{
                        validate: (value) =>
                          String(value || "").trim().length > 0 ||
                          t("fiscal.validation.municipalityRequired"),
                      }}
                      render={({ field }) => (
                        <FormItem className="gap-1">
                          <FormControl>
                            <MunicipalitySearchSelect
                              value={municipalityId}
                              search={municipalityQuery}
                              selectedLabel={selectedMunicipalityLabel}
                              options={municipalitiesQuery.data ?? []}
                              isLoading={municipalitiesQuery.isFetching}
                              onSearchChange={setMunicipalityQuery}
                              onValueChange={(id, label) => {
                                setMunicipalityId(id);
                                setMunicipalityQuery(label);
                                field.onChange(id);
                              }}
                              onClear={() => {
                                setMunicipalityId("");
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
                </div>
              </section>
            </Form>

            <section className="space-y-3 pt-2">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("fiscal.fields.contributorType")}</Label>
                  <Select
                    value={contributorType}
                    onValueChange={(value) =>
                      setContributorType(
                        value === "company" ? "company" : "person",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("fiscal.fields.contributorTypePlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="person">{t("fiscal.options.person")}</SelectItem>
                      <SelectItem value="company">{t("fiscal.options.company")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t("fiscal.fields.vatResponsibility")}</Label>
                  <Select
                    value={vatResponsibility}
                    onValueChange={(value) =>
                      setVatResponsibility(
                        value === "iva_responsible"
                          ? "iva_responsible"
                          : "iva_not_responsible",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("fiscal.fields.vatResponsibilityPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="iva_responsible">
                        {t("fiscal.options.ivaResponsible")}
                      </SelectItem>
                      <SelectItem value="iva_not_responsible">
                        {t("fiscal.options.ivaNotResponsible")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </section>

            <div className="flex justify-end">
              <Button
                onClick={handleSaveFiscal}
                disabled={!hasFiscalChanges || savingFiscal}
                className="cursor-pointer"
              >
                {savingFiscal ? t("actions.saving") : t("actions.saveFiscalProfile")}
              </Button>
            </div>

            <section className="space-y-4 border-t pt-4">
              <div>
                <TypoCardTitle>{t("providerAccount.title")}</TypoCardTitle>
                <Text variant="muted">{t("providerAccount.description")}</Text>
              </div>

              <div className="rounded-md bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                {t("providerAccount.scope", {
                  provider: selectedProviderLabel,
                  environment: selectedEnvironmentLabel,
                })}
              </div>

              <div
                className={`rounded-md px-3 py-2 text-sm ${
                  fiscalProviderAccountQuery.data?.has_credentials
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {fiscalProviderAccountQuery.data?.has_credentials
                  ? t("providerAccount.statusConfigured")
                  : t("providerAccount.statusMissing")}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("providerAccount.fields.clientId")}</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <KeyRound className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      value={credentialForm.clientId}
                      onChange={(e) =>
                        setCredentialForm((prev) => ({
                          ...prev,
                          clientId: e.target.value,
                        }))
                      }
                      placeholder={t("providerAccount.fields.clientIdPlaceholder")}
                    />
                  </InputGroup>
                </div>
                <div className="space-y-2">
                  <Label>{t("providerAccount.fields.clientSecret")}</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <KeyRound className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      type="password"
                      value={credentialForm.clientSecret}
                      onChange={(e) =>
                        setCredentialForm((prev) => ({
                          ...prev,
                          clientSecret: e.target.value,
                        }))
                      }
                      placeholder={t("providerAccount.fields.clientSecretPlaceholder")}
                    />
                  </InputGroup>
                </div>
                <div className="space-y-2">
                  <Label>{t("providerAccount.fields.username")}</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <UserRound className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      value={credentialForm.username}
                      onChange={(e) =>
                        setCredentialForm((prev) => ({
                          ...prev,
                          username: e.target.value,
                        }))
                      }
                      placeholder={t("providerAccount.fields.usernamePlaceholder")}
                    />
                  </InputGroup>
                </div>
                <div className="space-y-2">
                  <Label>{t("providerAccount.fields.password")}</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <KeyRound className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      type="password"
                      value={credentialForm.password}
                      onChange={(e) =>
                        setCredentialForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      placeholder={t("providerAccount.fields.passwordPlaceholder")}
                    />
                  </InputGroup>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("providerAccount.fields.active")}</Label>
                  <Select
                    value={credentialsEnabled ? "active" : "inactive"}
                    onValueChange={(value) =>
                      setCredentialsEnabled(value === "active")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("providerAccount.fields.activePlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">
                        {t("providerAccount.options.active")}
                      </SelectItem>
                      <SelectItem value="inactive">
                        {t("providerAccount.options.inactive")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t("providerAccount.fields.detectedKeys")}</Label>
                  <div className="rounded-md border px-3 py-2 text-sm text-muted-foreground">
                    {fiscalProviderAccountQuery.data?.credential_keys?.length
                      ? fiscalProviderAccountQuery.data.credential_keys.join(", ")
                      : t("providerAccount.emptyKeys")}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-md border px-3 py-2">
                  <Text variant="caption" className="text-muted-foreground">
                    {t("providerAccount.meta.exists")}
                  </Text>
                  <div className="text-sm font-medium">
                    {fiscalProviderAccountQuery.data?.exists
                      ? t("labels.yes")
                      : t("labels.no")}
                  </div>
                </div>
                <div className="rounded-md border px-3 py-2">
                  <Text variant="caption" className="text-muted-foreground">
                    {t("providerAccount.meta.hasCredentials")}
                  </Text>
                  <div className="text-sm font-medium">
                    {fiscalProviderAccountQuery.data?.has_credentials
                      ? t("labels.yes")
                      : t("labels.no")}
                  </div>
                </div>
                <div className="rounded-md border px-3 py-2">
                  <Text variant="caption" className="text-muted-foreground">
                    {t("providerAccount.meta.lastValidatedAt")}
                  </Text>
                  <div className="text-sm font-medium">
                    {fiscalProviderAccountQuery.data?.last_validated_at
                      ? new Date(
                          fiscalProviderAccountQuery.data.last_validated_at,
                        ).toLocaleString()
                      : t("providerAccount.notValidated")}
                  </div>
                </div>
              </div>

              {(fiscalProviderAccountQuery.data?.last_error_code ||
                fiscalProviderAccountQuery.data?.last_error_message) && (
                <div className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  <strong>{t("providerAccount.lastErrorTitle")}</strong>{" "}
                  {[
                    fiscalProviderAccountQuery.data?.last_error_code,
                    fiscalProviderAccountQuery.data?.last_error_message,
                  ]
                    .filter(Boolean)
                    .join(": ")}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearCredentials}
                  disabled={
                    clearingCredentials || !fiscalProviderAccountQuery.data?.exists
                  }
                >
                  <Trash2 className="mr-2 size-4" />
                  {clearingCredentials
                    ? t("actions.saving")
                    : t("actions.clearFiscalProviderAccount")}
                </Button>
                <Button
                  onClick={handleSaveCredentials}
                  disabled={!hasCredentialChanges || savingCredentials}
                  className="cursor-pointer"
                >
                  {savingCredentials
                    ? t("actions.saving")
                    : t("actions.saveFiscalProviderAccount")}
                </Button>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
