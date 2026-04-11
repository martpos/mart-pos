"use server";

import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const COOKIE_NAME = "pos_active_store";

export interface ActiveStoreSessionPayload {
  id: string;
  name: string;
  logo_url: string;
  country?: string | null;
  city?: string | null;
  address?: string | null;
  phone?: string | null;
  timezone?: string | null;
  locale?: string | null;
  postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  currency_code?: string | null;
  is_active: boolean;
  is_owner: boolean;
  name_employee: string;
  employee_id: string;
  employee_role: "owner" | "admin" | "cashier";
  requieres_pin_cash_register: boolean;
}

export async function setActiveStoreSessionAction(
  payload: ActiveStoreSessionPayload,
): Promise<{ ok: boolean }> {
  const secret = process.env.POS_ACTIVE_STORE_SECRET;
  if (!secret) {
    return { ok: false };
  }

  const token = jwt.sign(payload, secret, {
    expiresIn: "30d",
    issuer: "martpos",
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return { ok: true };
}
