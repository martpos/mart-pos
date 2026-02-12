"use server";

import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const COOKIE_NAME = "pos_employee_session";

export interface PosEmployeeSessionPayload {
  employee_id: string;
  store_id: string;
  role: string;
  full_name: string;
  internal_id: string | null;
  pin_hash: string | null;
  requieres_pin_cash_register: boolean;
}

export async function getPosEmployeeSessionAction(): Promise<{
  data: PosEmployeeSessionPayload | null;
  error: string | null;
}> {
  const secret = process.env.POS_EMPLOYEE_SESSION_SECRET;
  if (!secret) {
    return { data: null, error: "POS_SESSION_SECRET_MISSING" };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return { data: null, error: "POS_SESSION_NOT_FOUND" };

  try {
    const payload = jwt.verify(token, secret) as PosEmployeeSessionPayload;
    return { data: payload, error: null };
  } catch {
    cookieStore.delete(COOKIE_NAME);
    return { data: null, error: "POS_SESSION_INVALID" };
  }
}
