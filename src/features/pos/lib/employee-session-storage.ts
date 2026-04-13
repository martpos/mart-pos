import { del, get, set } from "idb-keyval";
import {
  createStoredEmployeeSessionReference,
  parseStoredEmployeeSessionReference,
  serializeStoredEmployeeSessionReference,
  type StoredEmployeeSessionReference,
} from "./employee-session";

const EMPLOYEE_SESSION_REFERENCE_KEY = "pos_employee_session_reference";

export async function saveEmployeeSession(
  payload: Pick<StoredEmployeeSessionReference, "employee_id" | "store_id">,
): Promise<{ data: StoredEmployeeSessionReference | null; error: string | null }> {
  const session = createStoredEmployeeSessionReference(payload);
  await set(
    EMPLOYEE_SESSION_REFERENCE_KEY,
    serializeStoredEmployeeSessionReference(session),
  );
  return { data: session, error: null };
}

export async function readEmployeeSession(): Promise<{
  data: StoredEmployeeSessionReference | null;
  error: string | null;
}> {
  const token = await get<string>(EMPLOYEE_SESSION_REFERENCE_KEY);
  if (!token) {
    return { data: null, error: "POS_SESSION_NOT_FOUND" };
  }

  const { data, error } = parseStoredEmployeeSessionReference(token);
  if (error || !data) {
    await del(EMPLOYEE_SESSION_REFERENCE_KEY);
    return { data: null, error: error || "POS_SESSION_INVALID" };
  }

  return { data, error: null };
}

export async function clearEmployeeSession() {
  await del(EMPLOYEE_SESSION_REFERENCE_KEY);
}
