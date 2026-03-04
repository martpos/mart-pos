"use client";

import { editStoreAction } from "@/pos/actions/store/edit-store";
import { updateStoreLogoAction } from "@/pos/actions/store/update-store-logo";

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

  return { editStore, updateLogo };
}
