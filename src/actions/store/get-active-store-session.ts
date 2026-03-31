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
  is_active: boolean;
  is_owner: boolean;
  name_employee: string;
  employee_id: string;
  employee_role: "owner" | "admin" | "cashier";
  requieres_pin_cash_register: boolean;
}

export async function getActiveStoreSessionAction(): Promise<{
  data: ActiveStoreSessionPayload | null;
  error: string | null;
}> {
  const secret = process.env.POS_ACTIVE_STORE_SECRET;
  if (!secret) {
    return { data: null, error: "POS_ACTIVE_STORE_SECRET_MISSING" };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return { data: null, error: "POS_ACTIVE_STORE_NOT_FOUND" };

  try {
    const payload = jwt.verify(token, secret) as ActiveStoreSessionPayload;
    return { data: payload, error: null };
  } catch {
    return { data: null, error: "POS_ACTIVE_STORE_INVALID" };
  }
}
