"use server";

import { cookies } from "next/headers";

const COOKIE_NAME = "pos_employee_session";

export async function clearPosEmployeeSessionAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
