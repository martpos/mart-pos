"use server";

import { cookies } from "next/headers";

const COOKIE_NAME = "pos_active_store";

export async function clearActiveStoreSessionAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
