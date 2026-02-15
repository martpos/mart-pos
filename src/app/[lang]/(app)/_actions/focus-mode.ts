import {
  getPosFocusModeValue,
  setPosFocusModeValue,
} from "@/lib/pos-focus-mode";

export async function setPosFocusModeAction(enabled: boolean) {
  await setPosFocusModeValue(enabled);
}

export async function getPosFocusModeAction() {
  return {
    enabled: await getPosFocusModeValue(),
  };
}
