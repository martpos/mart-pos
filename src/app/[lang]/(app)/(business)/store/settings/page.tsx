"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SearchSelect } from "@/components/ui/search-select";
import { getTimezonesByCountry } from "@/lib/geo/timezone-by-country";
import { getPostalCodeConfig } from "@/lib/geo/postal-code-config";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { MunicipalitySearchSelect } from "@features/pos";
import { StoreLogoPicker } from "@/components/common/store-logo-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore, useStoreDateFormatter } from "@features/stores";
import { useStoreById } from "@features/stores";
import { useStoreSettingsActions } from "@features/stores";
import { useFeMunicipalities, useFeMunicipalityLabel } from "@features/pos";
import { getStoreFiscalProfileAction } from "@features/stores";
import {
  getFiscalSetupStatusAction,
  getStoreFiscalProviderAccountAction,
  getStoreNumberingRangesAction,
} from "@features/fiscal";
import { usePOSSession } from "@features/pos";
import { useActiveStoreEnvironment } from "@features/stores";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  CardTitle as TypoCardTitle,
  PageTitle,
  Text,
} from "@/components/common/typography";
import { toast } from "sonner";
import {
  AlertTriangleIcon,
  Building2,
  Camera,
  KeyRound,
  Mail,
  MapPin,
  ShieldCheckIcon,
  Trash2,
  UserRound,
} from "lucide-react";
import { IconBuildingStore, IconClock, IconHash } from "@tabler/icons-react";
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
import { supportsElectronicInvoicingByCountry } from "@/lib/fiscal/country-availability";
import { useStoreAccess } from "@features/stores";
import { useFactusAcquirerSuggestion } from "@features/fiscal";
import {
  buildFiscalCountryPayload,
  getDefaultFiscalCountryFormValues,
  getFiscalCountryConfig,
  getFiscalTaxIdLabel,
  getFiscalTaxIdMaxLength,
  type FiscalCountryFormValues,
} from "@/lib/fiscal/country-config";

type FiscalValidationValues = {
  legalName: string;
  taxId: string;
  countryCode: string;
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

function resolveCountryDisplay(countryCode?: string | null) {
  const normalized = String(countryCode || "CO")
    .trim()
    .toUpperCase();
  const regionNames = new Intl.DisplayNames(["es"], { type: "region" });
  return {
    code: normalized,
    name: regionNames.of(normalized) ?? normalized,
  };
}

function StoreSettingsSkeleton() {
  return (
    <div className="mx-auto w-full p-4 sm:p-6">
      <div className="mb-6 space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-xl border p-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-full max-w-lg" />
          </div>
          <div className="mt-6 flex items-start gap-4">
            <Skeleton className="size-24 rounded-md" />
            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full sm:col-span-2" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border p-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-full max-w-lg" />
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full sm:col-span-2" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const { t } = useTranslation("app-store-settings");
  const { t: tSidebar } = useTranslation("app-sidebar");
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params.lang[0]
    : (params?.lang as string) || "es";
  const activeStore = useStore((state) => state.activeStore);
  const updateActiveStore = useStore((state) => state.updateActiveStore);
  const { formatDateTime } = useStoreDateFormatter();
  const storeAccess = useStoreAccess();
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
  const currentStoreCountryCode = String(activeStore?.country || "CO")
    .trim()
    .toUpperCase();

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [timezone, setTimezone] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const postalCodePart2Ref = useRef<HTMLInputElement>(null);
  const [showPostalCodePart2, setShowPostalCodePart2] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoDialogOpen, setLogoDialogOpen] = useState(false);
  const [confirmProductionOpen, setConfirmProductionOpen] = useState(false);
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
  const [fiscalCommercialName, setFiscalCommercialName] = useState("");
  const { environment, setEnvironment } = useActiveStoreEnvironment(storeId);
  const [provider, setProvider] = useState<FiscalProvider>(
    DEFAULT_FISCAL_PROVIDER,
  );
  const [credentialsEnabled, setCredentialsEnabled] = useState(true);
  const [credentialForm, setCredentialForm] = useState<CredentialFormValues>({
    clientId: "",
    clientSecret: "",
    username: "",
    password: "",
  });
  const [countryCode, setCountryCode] = useState("CO");
  const [taxId, setTaxId] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [billingPhone, setBillingPhone] = useState("");
  const [fiscalAddress, setFiscalAddress] = useState("");
  const [municipalityId, setMunicipalityId] = useState("");
  const [municipalityQuery, setMunicipalityQuery] = useState("");
  const [contributorType, setContributorType] =
    useState<FiscalCountryFormValues["contributorType"]>("company");
  const [vatResponsibility, setVatResponsibility] =
    useState<FiscalCountryFormValues["vatResponsibility"]>("iva_responsible");
  const fiscalValidationForm = useForm<FiscalValidationValues>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      legalName: "",
      taxId: "",
      countryCode: "CO",
      billingEmail: "",
      fiscalAddress: "",
      municipalityId: "",
    },
  });
  const deferredTaxId = useDeferredValue(taxId.trim());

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
  const invoiceRangesQuery = useQuery({
    queryKey: ["store-numbering-ranges", storeId, environment, provider, "21"],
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
    queryKey: ["store-fiscal-provider-account", storeId, environment, provider],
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
  const municipalitiesQuery = useFeMunicipalities(
    municipalityQuery,
    countryCode,
  );
  const municipalityLabelQuery = useFeMunicipalityLabel(
    municipalityId,
    countryCode,
  );

  useEffect(() => {
    if (!singleStore) return;
    setName(singleStore.name || "");
    setCity((singleStore as any).city || "");
    setPhone(singleStore.phone || "");
    setAddress(singleStore.address || "");
    setTimezone((singleStore as any).timezone || "");
    const savedPostal: string = (singleStore as any).postal_code || "";
    setPostalCode(savedPostal);
    setShowPostalCodePart2(savedPostal.includes("-"));
    setCountryCode(currentStoreCountryCode);
    setLogoPreview(singleStore.logo_url || null);
    setRemoveLogo(false);
  }, [currentStoreCountryCode, singleStore]);

  useEffect(() => {
    const profile = fiscalProfileQuery.data;
    if (!profile || profile.exists === false) {
      setLegalName("");
      setFiscalCommercialName("");
      setCountryCode(currentStoreCountryCode);
      setTaxId("");
      setBillingEmail("");
      setBillingPhone("");
      setFiscalAddress("");
      setMunicipalityId("");
      setMunicipalityQuery("");
      setContributorType("company");
      setVatResponsibility("iva_responsible");
      fiscalValidationForm.reset({
        legalName: "",
        taxId: "",
        countryCode: currentStoreCountryCode,
        billingEmail: "",
        fiscalAddress: "",
        municipalityId: "",
      });
      return;
    }
    setLegalName(profile.legal_name || "");
    setFiscalCommercialName(profile.commercial_name || "");
    setCountryCode(profile.country_code || currentStoreCountryCode);
    setTaxId(profile.tax_id || "");
    setBillingEmail(profile.email || "");
    setBillingPhone(profile.phone || "");
    setFiscalAddress(profile.address || "");
    const countryFormValues = getDefaultFiscalCountryFormValues(
      profile.country_code || currentStoreCountryCode,
      profile.country_fiscal_data ?? null,
    );
    setMunicipalityId(countryFormValues.municipalityId);
    setMunicipalityQuery("");
    setContributorType(countryFormValues.contributorType);
    setVatResponsibility(countryFormValues.vatResponsibility);
    fiscalValidationForm.setValue("legalName", profile.legal_name || "");
    fiscalValidationForm.setValue("taxId", profile.tax_id || "");
    fiscalValidationForm.setValue(
      "countryCode",
      profile.country_code || currentStoreCountryCode,
    );
    fiscalValidationForm.setValue("billingEmail", profile.email || "");
    fiscalValidationForm.setValue("fiscalAddress", profile.address || "");
    fiscalValidationForm.setValue(
      "municipalityId",
      countryFormValues.municipalityId,
    );
  }, [currentStoreCountryCode, fiscalProfileQuery.data, fiscalValidationForm]);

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

  const hasInfoChanges = useMemo(() => {
    if (!singleStore) return false;
    return (
      name.trim() !== (singleStore.name || "") ||
      city.trim() !==
        (((singleStore as any).city as string | undefined) || "") ||
      phone.trim() !== (singleStore.phone || "") ||
      address.trim() !== (singleStore.address || "") ||
      timezone.trim() !==
        (((singleStore as any).timezone as string | undefined) || "") ||
      postalCode.trim() !==
        (((singleStore as any).postal_code as string | undefined) || "")
    );
  }, [singleStore, name, city, phone, address, timezone, postalCode]);

  const hasLogoChanges = useMemo(() => {
    if (!singleStore) return false;
    if (removeLogo && singleStore.logo_url) return true;
    if (pendingLogoFile) return true;
    return false;
  }, [singleStore, removeLogo, pendingLogoFile]);

  const hasFiscalChanges = useMemo(() => {
    const source = fiscalProfileQuery.data;
    const normalizedCountryCode =
      countryCode.trim().toUpperCase() || currentStoreCountryCode;
    const currentCountryFiscalData = buildFiscalCountryPayload(
      normalizedCountryCode,
      {
        municipalityId,
        contributorType,
        vatResponsibility,
      },
    );
    if (!source) return false;
    if (source.exists === false) {
      return (
        legalName.trim().length > 0 ||
        taxId.trim().length > 0 ||
        billingEmail.trim().length > 0 ||
        fiscalAddress.trim().length > 0 ||
        municipalityId.trim().length > 0
      );
    }
    return (
      environment !==
        (source.environment === "production" ? "production" : "sandbox") ||
      legalName.trim() !== (source.legal_name || "") ||
      fiscalCommercialName.trim() !== (source.commercial_name || "") ||
      countryCode.trim().toUpperCase() !== (source.country_code || "") ||
      taxId.trim() !== (source.tax_id || "") ||
      billingEmail.trim() !== (source.email || "") ||
      billingPhone.trim() !== (source.phone || "") ||
      fiscalAddress.trim() !== (source.address || "") ||
      JSON.stringify(currentCountryFiscalData) !==
        JSON.stringify(source.country_fiscal_data ?? {})
    );
  }, [
    fiscalProfileQuery.data,
    environment,
    legalName,
    fiscalCommercialName,
    countryCode,
    taxId,
    billingEmail,
    billingPhone,
    fiscalAddress,
    municipalityId,
    contributorType,
    vatResponsibility,
    currentStoreCountryCode,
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
  }, [
    credentialsEnabled,
    fiscalProviderAccountQuery.data?.is_active,
    hasCredentialInput,
  ]);

  const storeCountry = useMemo(
    () =>
      resolveCountryDisplay(
        (singleStore as { country?: string | null } | null)?.country,
      ),
    [singleStore],
  );
  const canUseElectronicInvoicing = useMemo(
    () =>
      supportsElectronicInvoicingByCountry(
        (singleStore as { country?: string | null } | null)?.country,
      ),
    [singleStore],
  );
  const factusAcquirerSuggestionQuery = useFactusAcquirerSuggestion({
    environment,
    identificationDocumentId: "6",
    identificationNumber: deferredTaxId,
    enabled:
      canUseElectronicInvoicing &&
      currentStoreCountryCode === "CO" &&
      deferredTaxId.length > 0,
  });
  const CountryFlag =
    (flags as Record<string, React.ComponentType<{ title?: string }>>)[
      storeCountry.code
    ] ?? null;
  const fiscalCountryConfig = useMemo(
    () => getFiscalCountryConfig(countryCode),
    [countryCode],
  );
  const fiscalTaxIdLabel = useMemo(
    () => getFiscalTaxIdLabel(countryCode),
    [countryCode],
  );
  const fiscalTaxIdMaxLength = useMemo(
    () => getFiscalTaxIdMaxLength(countryCode),
    [countryCode],
  );
  const fiscalAutofillSuggestion = useMemo(() => {
    const suggestion = factusAcquirerSuggestionQuery.data;
    if (!suggestion) return null;

    const suggestedName = String(suggestion.name || "").trim();
    const suggestedEmail = String(suggestion.email || "").trim();
    const currentName = String(legalName || "").trim();
    const currentEmail = String(billingEmail || "").trim();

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
  }, [billingEmail, factusAcquirerSuggestionQuery.data, legalName]);
  const hasMunicipalityField = Boolean(
    fiscalCountryConfig?.fields.some((field) => field.key === "municipalityId"),
  );
  const hasContributorTypeField = Boolean(
    fiscalCountryConfig?.fields.some(
      (field) => field.key === "contributorType",
    ),
  );
  const hasVatResponsibilityField = Boolean(
    fiscalCountryConfig?.fields.some(
      (field) => field.key === "vatResponsibility",
    ),
  );
  const selectedMunicipalityLabel = useMemo(() => {
    if (municipalityQuery.trim()) return municipalityQuery;
    const municipality = municipalityLabelQuery.data;
    if (!municipality) return "";
    return municipality.department
      ? `${municipality.name} - ${municipality.department}`
      : municipality.name;
  }, [municipalityLabelQuery.data, municipalityQuery]);

  const LOCALE_DISPLAY_NAMES: Record<string, string> = {
    en: "English",
    es: "Español",
    "es-CO": "Español Colombia",
    pt: "Português",
    fr: "Français",
  };

  const timezoneOptions = useMemo(
    () =>
      getTimezonesByCountry(currentStoreCountryCode).map((tz) => ({
        value: tz,
        label: tz,
      })),
    [currentStoreCountryCode],
  );

  const postalCodeConfig = useMemo(
    () => getPostalCodeConfig(currentStoreCountryCode),
    [currentStoreCountryCode],
  );

  const isPostalCodeValid = useMemo(
    () =>
      !postalCode.trim() || postalCodeConfig.pattern.test(postalCode.trim()),
    [postalCode, postalCodeConfig],
  );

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
    if (environment === "sandbox") {
      toast.error(t("errors.sandboxBusinessProfileLocked"));
      return;
    }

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
    if (environment === "sandbox") {
      toast.error(t("errors.sandboxBusinessProfileLocked"));
      return;
    }
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error(t("errors.storeNameRequired"));
      return;
    }

    setSavingInfo(true);
    const prev = {
      name: singleStore.name,
      city: (singleStore as any).city,
      phone: singleStore.phone,
      address: singleStore.address,
      timezone: (singleStore as any).timezone,
      postalCode: (singleStore as any).postal_code,
    };

    updateActiveStore({ name: trimmedName, city, phone, address });

    const { error, data } = await editStore({
      storeId,
      employeeId: currentEmployee.id,
      name: trimmedName,
      address: address.trim() || null,
      phone: phone.trim() || null,
      logoUrl: singleStore.logo_url,
      city: city.trim() || null,
      timezone: timezone.trim() || null,
      postalCode: postalCode.trim() || null,
    });

    setSavingInfo(false);

    if (error) {
      updateActiveStore({
        name: prev.name,
        city: prev.city,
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
        city: updatedStore.city ?? city.trim(),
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
      setCity(updatedStore.city ?? city.trim());
      setPhone(updatedStore.phone ?? phone.trim());
      setAddress(updatedStore.address ?? address.trim());
      setTimezone(updatedStore.timezone ?? timezone.trim());
      setPostalCode(updatedStore.postal_code ?? postalCode.trim());
      setLogoPreview(updatedStore.logo_url ?? null);
    }

    toast.success(t("toasts.storeInfoUpdated"));
  };

  const handleSaveFiscal = async () => {
    if (!storeId || !singleStore) return;
    const isValid = await fiscalValidationForm.trigger([
      "legalName",
      "taxId",
      "billingEmail",
      "fiscalAddress",
      ...(hasMunicipalityField ? (["municipalityId"] as const) : []),
    ]);
    if (!isValid) {
      toast.error(t("errors.reviewFiscalFields"));
      return;
    }
    const isCreateMode = fiscalProfileQuery.data?.exists === false;
    const parsedCountryFiscalData = buildFiscalCountryPayload(
      countryCode.trim().toUpperCase() || storeCountry.code,
      {
        municipalityId,
        contributorType,
        vatResponsibility,
      },
    );

    if (
      isCreateMode &&
      (!legalName.trim() ||
        !taxId.trim() ||
        !billingEmail.trim() ||
        !fiscalAddress.trim())
    ) {
      toast.error(t("errors.completeFiscalRequired"));
      return;
    }

    setSavingFiscal(true);

    const { error, data } = await saveFiscalData({
      storeId,
      environment,
      provider,
      countryCode: countryCode.trim().toUpperCase() || storeCountry.code,
      legalName: legalName.trim() || null,
      commercialName: fiscalCommercialName.trim() || name.trim() || null,
      taxId: taxId.trim() || null,
      email: billingEmail.trim() || null,
      phone: billingPhone.trim() || null,
      address: fiscalAddress.trim() || null,
      countryFiscalData: parsedCountryFiscalData,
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

  const applyFiscalAutofillSuggestion = () => {
    if (!fiscalAutofillSuggestion) return;

    if (fiscalAutofillSuggestion.name) {
      setLegalName(fiscalAutofillSuggestion.name);
      fiscalValidationForm.setValue(
        "legalName",
        fiscalAutofillSuggestion.name,
        {
          shouldDirty: true,
        },
      );

      if (!fiscalCommercialName.trim()) {
        setFiscalCommercialName(fiscalAutofillSuggestion.name);
      }
    }

    if (fiscalAutofillSuggestion.email) {
      setBillingEmail(fiscalAutofillSuggestion.email);
      fiscalValidationForm.setValue(
        "billingEmail",
        fiscalAutofillSuggestion.email,
        { shouldDirty: true },
      );
    }

    void fiscalValidationForm.trigger(["legalName", "billingEmail"]);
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
      toast.error(
        error.message || t("errors.clearFiscalProviderAccountFailed"),
      );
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

  if (!storeId || isLoading || !singleStore) {
    return <StoreSettingsSkeleton />;
  }

  const isSandboxEnvironment = environment === "sandbox";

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
            {isSandboxEnvironment ? (
              <Alert className="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
                <AlertTriangleIcon />
                <AlertTitle>{t("posData.sandboxAlert.title")}</AlertTitle>
                <AlertDescription>
                  {t("posData.sandboxAlert.description")}
                </AlertDescription>
              </Alert>
            ) : null}
            <div className="flex items-start gap-3">
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={openLogoDialog}
                  className={cn(
                    "group relative inline-flex rounded-md border",
                    isSandboxEnvironment
                      ? "cursor-not-allowed opacity-70"
                      : "cursor-pointer",
                  )}
                  aria-label={t("logo.changeAriaLabel")}
                  disabled={isSandboxEnvironment}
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
                        bgGradient[
                          singleStore.name?.[0]?.toLowerCase() ?? ""
                        ] ?? bgGradient.default,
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
                  disabled={isSandboxEnvironment}
                >
                  {t("logo.changeButton")}
                </Button>
                <Text variant="caption" className="text-muted-foreground w-48 ">
                  {t("logo.caption")}
                </Text>
              </div>
            </div>
            <FieldGroup>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>{t("posData.countryLabel")}</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon>
                      {CountryFlag ? (
                        <CountryFlag title={storeCountry.name} />
                      ) : (
                        <span className="text-xs font-medium">
                          {storeCountry.code}
                        </span>
                      )}
                    </InputGroupAddon>
                    <InputGroupInput
                      value={`${storeCountry.name} (${storeCountry.code})`}
                      disabled
                      readOnly
                      placeholder={t("posData.countryPlaceholder")}
                    />
                  </InputGroup>
                  <FieldDescription>
                    {t("posData.countryCaption")}
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>{t("posData.localeLabel")}</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      value={LOCALE_DISPLAY_NAMES[(singleStore as any)?.locale ?? ""] ?? ((singleStore as any)?.locale ?? "")}
                      disabled
                      readOnly
                    />
                  </InputGroup>
                  <FieldDescription>
                    {t("posData.localeCaption")}{" "}
                    <Link
                      href={`/${lang}/general-settings`}
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      {t("posData.localeCaptionLink")}
                    </Link>
                    .
                  </FieldDescription>
                </Field>
              </div>
              <Field>
                <FieldLabel>{t("posData.commercialNameLabel")}</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <IconBuildingStore className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("posData.commercialNamePlaceholder")}
                    autoComplete="organization"
                    disabled={isSandboxEnvironment}
                  />
                </InputGroup>
              </Field>
              <Field>
                <FieldLabel>{t("posData.cityLabel")}</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <MapPin className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t("posData.cityPlaceholder")}
                    autoComplete="address-level2"
                    disabled={isSandboxEnvironment}
                  />
                </InputGroup>
              </Field>
              <Field>
                <FieldLabel>{t("posData.phoneLabel")}</FieldLabel>
                <PhoneNumberInput
                  value={phone}
                  onChange={setPhone}
                  placeholder={t("posData.phonePlaceholder")}
                  disabled={isSandboxEnvironment}
                />
              </Field>
              <Field>
                <FieldLabel>{t("posData.addressLabel")}</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <MapPin className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("posData.addressPlaceholder")}
                    disabled={isSandboxEnvironment}
                  />
                </InputGroup>
              </Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>{t("posData.timezoneLabel")}</FieldLabel>
                  <SearchSelect
                    value={timezone}
                    options={timezoneOptions}
                    onValueChange={setTimezone}
                    placeholder={t("posData.timezonePlaceholder")}
                    searchPlaceholder={t("posData.timezoneSearchPlaceholder")}
                    emptyLabel={t("posData.timezoneEmpty")}
                    disabled={isSandboxEnvironment}
                    icon={<IconClock className="size-4" />}
                  />
                </Field>
                <Field data-invalid={!isPostalCodeValid || undefined}>
                  <FieldLabel>{t("posData.postalCodeLabel")}</FieldLabel>
                  {postalCodeConfig.parts ? (
                    <div className="flex items-center gap-2">
                      <InputGroup
                        style={{
                          width: `calc(${postalCodeConfig.parts[0].maxLength}ch + 3.5rem)`,
                        }}
                      >
                        <InputGroupAddon>
                          <IconHash className="size-4" />
                        </InputGroupAddon>
                        <InputGroupInput
                          autoComplete="postal-code"
                          value={postalCode.split("-")[0] ?? ""}
                          onChange={(e) => {
                            const val = e.target.value
                              .replace(/\D/g, "")
                              .slice(0, postalCodeConfig.parts![0].maxLength);
                            const part2 = postalCode.split("-")[1] ?? "";
                            setPostalCode(part2 ? `${val}-${part2}` : val);
                            if (
                              val.length ===
                                postalCodeConfig.parts![0].maxLength &&
                              showPostalCodePart2
                            ) {
                              postalCodePart2Ref.current?.focus();
                            }
                          }}
                          maxLength={postalCodeConfig.parts[0].maxLength}
                          inputMode="numeric"
                          placeholder={postalCodeConfig.parts[0].placeholder}
                          aria-invalid={!isPostalCodeValid}
                          disabled={isSandboxEnvironment}
                        />
                      </InputGroup>
                      {showPostalCodePart2 ? (
                        <>
                          <span className="text-muted-foreground select-none shrink-0">
                            —
                          </span>
                          <InputGroup
                            style={{
                              width: `calc(${postalCodeConfig.parts[1].maxLength}ch + 1.5rem)`,
                            }}
                          >
                            <InputGroupInput
                              ref={postalCodePart2Ref}
                              value={postalCode.split("-")[1] ?? ""}
                              onChange={(e) => {
                                const val = e.target.value
                                  .replace(/\D/g, "")
                                  .slice(
                                    0,
                                    postalCodeConfig.parts![1].maxLength,
                                  );
                                const part1 = postalCode.split("-")[0] ?? "";
                                setPostalCode(val ? `${part1}-${val}` : part1);
                              }}
                              maxLength={postalCodeConfig.parts[1].maxLength}
                              inputMode="numeric"
                              placeholder={
                                postalCodeConfig.parts[1].placeholder
                              }
                              aria-invalid={!isPostalCodeValid}
                              disabled={isSandboxEnvironment}
                            />
                          </InputGroup>
                        </>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isSandboxEnvironment}
                          onClick={() => {
                            setShowPostalCodePart2(true);
                            setTimeout(
                              () => postalCodePart2Ref.current?.focus(),
                              0,
                            );
                          }}
                        >
                          + {t("posData.postalCodeAddExtension")}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <InputGroup
                      style={{
                        width: `calc(${postalCodeConfig.maxLength}ch + 3.5rem)`,
                      }}
                    >
                      <InputGroupAddon>
                        <IconHash className="size-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        value={postalCode}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setPostalCode(
                            postalCodeConfig.numericOnly
                              ? raw.replace(/\D/g, "")
                              : raw,
                          );
                        }}
                        autoComplete="postal-code"
                        placeholder={t("posData.postalCodePlaceholder")}
                        maxLength={postalCodeConfig.maxLength}
                        inputMode={
                          postalCodeConfig.numericOnly ? "numeric" : "text"
                        }
                        aria-invalid={!isPostalCodeValid}
                        disabled={isSandboxEnvironment}
                      />
                    </InputGroup>
                  )}
                  {postalCodeConfig.hint && (
                    <FieldDescription>{postalCodeConfig.hint}</FieldDescription>
                  )}
                  {!isPostalCodeValid && (
                    <FieldDescription className="text-destructive">
                      {t("posData.postalCodeInvalid")}
                    </FieldDescription>
                  )}
                </Field>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleSaveInfo}
                  disabled={
                    !hasInfoChanges || savingInfo || isSandboxEnvironment
                  }
                  className="cursor-pointer"
                >
                  {savingInfo ? t("actions.saving") : t("actions.saveChanges")}
                </Button>
              </div>
            </FieldGroup>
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
              <AlertDialogDescription>
                {t("logo.dialogDescription")}
              </AlertDialogDescription>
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

        <AlertDialog
          open={confirmProductionOpen}
          onOpenChange={setConfirmProductionOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {tSidebar("environment.confirmProductionTitle")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {tSidebar("environment.confirmProductionDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                {tSidebar("environment.cancel")}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setEnvironment("production");
                  setConfirmProductionOpen(false);
                }}
              >
                {tSidebar("environment.confirmProductionAction")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {canUseElectronicInvoicing ? (
          <Card>
            <CardHeader>
              <TypoCardTitle>{t("fiscal.title")}</TypoCardTitle>
              <Text variant="muted">{t("fiscal.description")}</Text>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"></div>
              {fiscalSetupQuery.data &&
                (fiscalSetupQuery.data.is_ready ? (
                  <div className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                    {t("fiscal.statusLabel")} {t("fiscal.statusReady")}.
                  </div>
                ) : null)}
              <Form {...fiscalValidationForm}>
                <section className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                                  placeholder={t(
                                    "fiscal.fields.legalNamePlaceholder",
                                  )}
                                />
                              </InputGroup>
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>
                        {fiscalTaxIdLabel || t("fiscal.fields.taxId")}
                      </Label>
                      <FormField
                        control={fiscalValidationForm.control}
                        name="taxId"
                        rules={{
                          validate: (value) =>
                            String(value || "").trim().length > 0 ||
                            t("fiscal.validation.taxIdRequired"),
                        }}
                        render={({ field }) => (
                          <FormItem className="gap-1">
                            <FormControl>
                              <InputGroup>
                                <InputGroupAddon>
                                  <KeyRound className="size-4" />
                                </InputGroupAddon>
                                <InputGroupInput
                                  maxLength={fiscalTaxIdMaxLength ?? undefined}
                                  value={taxId}
                                  onChange={(e) => {
                                    const nextValue = fiscalTaxIdMaxLength
                                      ? e.target.value.slice(
                                          0,
                                          fiscalTaxIdMaxLength,
                                        )
                                      : e.target.value;
                                    setTaxId(nextValue);
                                    field.onChange(nextValue);
                                  }}
                                  placeholder={
                                    fiscalTaxIdLabel
                                      ? t(
                                          "fiscal.fields.taxIdPlaceholderWithLabel",
                                          {
                                            label: fiscalTaxIdLabel,
                                          },
                                        )
                                      : t("fiscal.fields.taxIdPlaceholder")
                                  }
                                />
                              </InputGroup>
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </section>

                {fiscalAutofillSuggestion ? (
                  <Alert>
                    <ShieldCheckIcon />
                    <AlertTitle>{t("fiscal.autofill.title")}</AlertTitle>
                    <AlertDescription>
                      <p>
                        {t("fiscal.autofill.description")}{" "}
                        {fiscalAutofillSuggestion.name
                          ? t("fiscal.autofill.detectedName", {
                              value: fiscalAutofillSuggestion.name,
                            })
                          : null}
                        {fiscalAutofillSuggestion.name &&
                        fiscalAutofillSuggestion.email
                          ? " "
                          : null}
                        {fiscalAutofillSuggestion.email
                          ? t("fiscal.autofill.detectedEmail", {
                              value: fiscalAutofillSuggestion.email,
                            })
                          : null}
                      </p>
                    </AlertDescription>
                    <AlertAction>
                      <Button
                        type="button"
                        size="xs"
                        variant="default"
                        onClick={applyFiscalAutofillSuggestion}
                      >
                        {t("fiscal.autofill.apply")}
                      </Button>
                    </AlertAction>
                  </Alert>
                ) : null}

                <section className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>{t("fiscal.fields.commercialName")}</Label>
                      <InputGroup>
                        <InputGroupAddon>
                          <Building2 className="size-4" />
                        </InputGroupAddon>
                        <InputGroupInput
                          value={fiscalCommercialName}
                          onChange={(e) =>
                            setFiscalCommercialName(e.target.value)
                          }
                          placeholder={t(
                            "fiscal.fields.commercialNamePlaceholder",
                          )}
                        />
                      </InputGroup>
                    </div>
                    <div className="space-y-2">
                      <Label>{t("fiscal.fields.billingEmail")}</Label>
                      <FormField
                        control={fiscalValidationForm.control}
                        name="billingEmail"
                        rules={{
                          validate: (value) => {
                            const email = String(value || "").trim();
                            if (!email)
                              return t(
                                "fiscal.validation.billingEmailRequired",
                              );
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
                                  placeholder={t(
                                    "fiscal.fields.billingEmailPlaceholder",
                                  )}
                                  type="email"
                                />
                              </InputGroup>
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {hasMunicipalityField ? (
                      <div className="space-y-2">
                        <Label>{t("fiscal.fields.municipality")}</Label>
                        <FormField
                          control={fiscalValidationForm.control}
                          name="municipalityId"
                          rules={{
                            validate: (value) =>
                              !hasMunicipalityField ||
                              String(value || "").trim().length > 0 ||
                              t("fiscal.validation.municipalityRequired"),
                          }}
                          render={({ field }) => (
                            <FormItem className="gap-1">
                              <FormControl>
                                <MunicipalitySearchSelect
                                  value={field.value ?? ""}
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
                    ) : null}
                    {hasContributorTypeField ? (
                      <div className="space-y-2">
                        <Label>{t("fiscal.fields.contributorType")}</Label>
                        <Select
                          value={contributorType}
                          onValueChange={(value) =>
                            setContributorType(
                              value === "person" ? "person" : "company",
                            )
                          }
                        >
                          <SelectTrigger>
                            <SelectValue
                              placeholder={t(
                                "fiscal.fields.contributorTypePlaceholder",
                              )}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="company">
                              {t("fiscal.options.company")}
                            </SelectItem>
                            <SelectItem value="person">
                              {t("fiscal.options.person")}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : null}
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
                                  placeholder={t(
                                    "fiscal.fields.fiscalAddressPlaceholder",
                                  )}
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
                  {hasVatResponsibilityField ? (
                    <div className="space-y-2">
                      <Label>{t("fiscal.fields.vatResponsibility")}</Label>
                      <Select
                        value={vatResponsibility}
                        onValueChange={(value) =>
                          setVatResponsibility(
                            value === "iva_not_responsible"
                              ? "iva_not_responsible"
                              : "iva_responsible",
                          )
                        }
                      >
                        <SelectTrigger>
                          <SelectValue
                            placeholder={t(
                              "fiscal.fields.vatResponsibilityPlaceholder",
                            )}
                          />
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
                  ) : null}
                </section>
              </Form>

              <div className="flex justify-end">
                <Button
                  onClick={handleSaveFiscal}
                  disabled={!hasFiscalChanges || savingFiscal}
                  className="cursor-pointer"
                >
                  {savingFiscal
                    ? t("actions.saving")
                    : t("actions.saveFiscalProfile")}
                </Button>
              </div>

              <section className="space-y-4 border-t pt-4">
                <div>
                  <TypoCardTitle>{t("providerAccount.title")}</TypoCardTitle>
                  <Text variant="muted">
                    {t("providerAccount.description")}
                  </Text>
                </div>

                {fiscalProviderAccountQuery.data?.has_credentials ? (
                  <div className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                    {t("providerAccount.statusConfigured")}
                  </div>
                ) : (
                  <Alert className="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
                    <AlertTriangleIcon />
                    <AlertTitle>
                      {t("providerAccount.statusMissingTitle")}
                    </AlertTitle>
                    <AlertDescription>
                      {t("providerAccount.statusMissing")}
                    </AlertDescription>
                  </Alert>
                )}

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
                        placeholder={t(
                          "providerAccount.fields.clientIdPlaceholder",
                        )}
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
                        placeholder={t(
                          "providerAccount.fields.clientSecretPlaceholder",
                        )}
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
                        placeholder={t(
                          "providerAccount.fields.usernamePlaceholder",
                        )}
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
                        placeholder={t(
                          "providerAccount.fields.passwordPlaceholder",
                        )}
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
                        <SelectValue
                          placeholder={t(
                            "providerAccount.fields.activePlaceholder",
                          )}
                        />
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
                        ? fiscalProviderAccountQuery.data.credential_keys.join(
                            ", ",
                          )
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
                        ? formatDateTime(fiscalProviderAccountQuery.data.last_validated_at)
                        : t("providerAccount.notValidated")}
                    </div>
                  </div>
                </div>

                {(fiscalProviderAccountQuery.data?.last_error_code ||
                  fiscalProviderAccountQuery.data?.last_error_message) && (
                  <Alert className="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
                    <AlertTriangleIcon />
                    <AlertTitle>
                      {t("providerAccount.lastErrorTitle")}
                    </AlertTitle>
                    <AlertDescription>
                      {[
                        fiscalProviderAccountQuery.data?.last_error_code,
                        fiscalProviderAccountQuery.data?.last_error_message,
                      ]
                        .filter(Boolean)
                        .join(": ")}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClearCredentials}
                    disabled={
                      clearingCredentials ||
                      !fiscalProviderAccountQuery.data?.exists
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
        ) : null}
      </div>
    </div>
  );
}
