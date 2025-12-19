"use server";

import { cookies } from "next/headers";

export async function setLastStoreId(newStoreId: string) {
  const cookieStore = await cookies();
  cookieStore.set({
    name: "last_store_id",
    value: newStoreId,
    httpOnly: false,
    path: "/",
    sameSite: "lax",
  });
  cookieStore.set("last_cash_register_id", "");
}
