"use client";

import { editStoreAction } from "@features/stores";
import {
  clearStoreFiscalProviderAccountAction,
  setStoreFiscalProviderAccountAction,
} from "@features/fiscal";
import { setStoreFiscalDataAction } from "@features/stores";
import { updateStoreLogoAction } from "@features/stores";

export function useStoreSettingsActions() {
  const editStore = async (params: {
    storeId: string;
    employeeId: string;
    name?: string | null;
    address?: string | null;
    phone?: string | null;
    logoUrl?: string | null;
    city?: string | null;
    timezone?: string | null;
    locale?: string | null;
    postalCode?: string | null;
    latitude?: number | null;
    longitude?: number | null;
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
    countryCode?: string | null;
    legalName?: string | null;
    commercialName?: string | null;
    taxId?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    countryFiscalData?: Record<string, unknown> | null;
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
