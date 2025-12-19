"use server";

import { cookies } from "next/headers";

export async function setLastCashRegisterId(id: string) {
  const cookieStore = await cookies();
  cookieStore.set({
    name: "last_cash_register_id",
    value: id,
    httpOnly: false,
    path: "/",
    sameSite: "lax",
  });
}
