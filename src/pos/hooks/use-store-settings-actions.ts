"use client";

import { editStoreAction } from "@/pos/actions/edit-store";
import { toggleStoreActiveAction } from "@/pos/actions/toggle-store-active";
import { updateStoreLogoAction } from "@/pos/actions/update-store-logo";

export function useStoreSettingsActions() {
  const editStore = async (params: {
    storeId: string;
    name: string;
    address: string;
    phone: string;
    logoUrl: string | null;
  }) => {
    return await editStoreAction(params);
  };

  const toggleStore = async (storeId: string, active: boolean) => {
    return await toggleStoreActiveAction(storeId, active);
  };

  const updateLogo = async (params: {
    storeId: string;
    file: File | null;
    remove?: boolean;
  }) => {
    return await updateStoreLogoAction(params);
  };

  return { editStore, toggleStore, updateLogo };
}
