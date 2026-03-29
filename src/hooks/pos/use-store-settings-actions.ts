"use client";

import { editStoreAction } from "@/actions/store/edit-store";
import {
  clearStoreFiscalProviderAccountAction,
  setStoreFiscalProviderAccountAction,
} from "@/actions/fiscal";
import { setStoreFiscalDataAction } from "@/actions/store/set-store-fiscal-data";
import { updateStoreLogoAction } from "@/actions/store/update-store-logo";

export function useStoreSettingsActions() {
  const editStore = async (params: {
    storeId: string;
    employeeId: string;
    name: string;
    address: string;
    phone: string;
    logoUrl: string | null;
    currencyCode?: string | null;
  }) => {
    return await editStoreAction(params);
  };

  const updateLogo = async (params: {
    storeId: string;
    file: File | null;
    remove?: boolean;
  }) => {
    return await updateStoreLogoAction(params);
  };

  const saveFiscalData = async (params: {
    storeId: string;
    environment?: "sandbox" | "production" | null;
    provider?: string | null;
    legalName?: string | null;
    tradeName?: string | null;
    nit?: string | null;
    billingEmail?: string | null;
    billingPhone?: string | null;
    address?: string | null;
    identificationDocumentId?: number | null;
    dv?: string | null;
    municipalityId?: number | null;
    organizationTypeId?: number | null;
    tributeId?: number | null;
    fiscalResponsibilities?: unknown[] | null;
    enabled?: boolean | null;
    sandboxEnabled?: boolean | null;
    productionEnabled?: boolean | null;
    settings?: Record<string, unknown> | null;
  }) => {
    return await setStoreFiscalDataAction(params);
  };

  const saveFiscalProviderAccount = async (params: {
    storeId: string;
    environment?: "sandbox" | "production";
    provider?: string | null;
    credentialData: Record<string, unknown>;
    technicalMetadata?: Record<string, unknown> | null;
    isActive?: boolean | null;
  }) => {
    return await setStoreFiscalProviderAccountAction(params);
  };

  const clearFiscalProviderAccount = async (params: {
    storeId: string;
    environment?: "sandbox" | "production";
    provider?: string | null;
  }) => {
    return await clearStoreFiscalProviderAccountAction(params);
  };

  return {
    editStore,
    updateLogo,
    saveFiscalData,
    saveFiscalProviderAccount,
    clearFiscalProviderAccount,
  };
}
