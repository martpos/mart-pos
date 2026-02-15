import { del, get, set } from "idb-keyval";
import {
  createEmployeeSessionToken,
  verifyEmployeeSessionToken,
} from "@/pos/lib/employee-session-jwt";
import type { PosEmployeeSessionPayload } from "@/pos/types/employee-session";

const EMPLOYEE_SESSION_TOKEN_KEY = "pos_employee_session_token";

export async function saveEmployeeSession(
  payload: PosEmployeeSessionPayload,
): Promise<{ data: PosEmployeeSessionPayload | null; error: string | null }> {
  const { token, error } = await createEmployeeSessionToken(payload);
  if (error || !token) {
    return { data: null, error: error || "POS_SESSION_SIGN_FAIL" };
  }

  await set(EMPLOYEE_SESSION_TOKEN_KEY, token);
  return { data: payload, error: null };
}

export async function readEmployeeSession(): Promise<{
  data: PosEmployeeSessionPayload | null;
  error: string | null;
}> {
  const token = await get<string>(EMPLOYEE_SESSION_TOKEN_KEY);
  if (!token) {
    return { data: null, error: "POS_SESSION_NOT_FOUND" };
  }

  const { data, error } = await verifyEmployeeSessionToken(token);
  if (error || !data) {
    await del(EMPLOYEE_SESSION_TOKEN_KEY);
    return { data: null, error: error || "POS_SESSION_INVALID" };
  }

  return { data, error: null };
}

export async function clearEmployeeSession() {
  await del(EMPLOYEE_SESSION_TOKEN_KEY);
}
