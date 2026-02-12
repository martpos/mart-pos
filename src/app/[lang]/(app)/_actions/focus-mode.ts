"use server";

import { cookies } from "next/headers";
import {
  parsePosFocusModeCookie,
  POS_FOCUS_MODE_COOKIE_NAME,
} from "@/lib/pos-focus-mode";

const POS_FOCUS_MODE_MAX_AGE = 60 * 60 * 24 * 30;

export async function setPosFocusModeAction(enabled: boolean) {
  const cookieStore = await cookies();
  cookieStore.set({
    name: POS_FOCUS_MODE_COOKIE_NAME,
    value: enabled ? "true" : "false",
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: POS_FOCUS_MODE_MAX_AGE,
  });
}

export async function getPosFocusModeAction() {
  const cookieStore = await cookies();
  const value = cookieStore.get(POS_FOCUS_MODE_COOKIE_NAME)?.value;

  return {
    enabled: parsePosFocusModeCookie(value),
  };
}
