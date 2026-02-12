export const POS_FOCUS_MODE_COOKIE_NAME = "pos_focus_mode";

export function parsePosFocusModeCookie(value?: string | null) {
  return value === "true";
}
