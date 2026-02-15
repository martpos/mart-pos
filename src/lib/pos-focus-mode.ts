import { get, set } from "idb-keyval";

export const POS_FOCUS_MODE_IDB_KEY = "pos_focus_mode";

export async function getPosFocusModeValue() {
  if (typeof window === "undefined") return false;

  const value = await get<boolean>(POS_FOCUS_MODE_IDB_KEY);
  return value === true;
}

export async function setPosFocusModeValue(enabled: boolean) {
  if (typeof window === "undefined") return;
  await set(POS_FOCUS_MODE_IDB_KEY, enabled);
}
