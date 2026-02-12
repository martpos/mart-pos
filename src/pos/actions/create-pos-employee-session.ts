"use server";

import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
const COOKIE_NAME = "pos_employee_session";

interface SessionPayload {
  employee_id: string;
  store_id: string;
  role: string;
  full_name: string;
  internal_id: string | null;
  pin_hash: string | null;
  requieres_pin_cash_register: boolean;
}

export async function createPosEmployeeSessionAction(
  payload: SessionPayload,
): Promise<{ data: SessionPayload | null; error: string | null }> {
  const secret = process.env.POS_EMPLOYEE_SESSION_SECRET;
  if (!secret) {
    return { data: null, error: "POS_SESSION_SECRET_MISSING" };
  }

  const token = jwt.sign(payload, secret, {
    expiresIn: "12h",
    issuer: "martpos",
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return { data: payload, error: null };
}
