// middleware.ts
import { NextRequest } from "next/server";
import { intlMiddleware } from "@/lib/middleware/intl";
import { updateSession } from "@/lib/supabase/middleware";
import i18nConfig from "./i18n-config";

const privateRoutes = [
  "inventories",
  "pos",
  "cash-registers",
  "dashboard",
  "update-password",
  "stores",
];

export async function middleware(request: NextRequest) {
  let response = intlMiddleware(request);

  const regex = new RegExp(
    `^(/(${i18nConfig.locales.join("|")})/(${privateRoutes.join("|")}))/?.*?$`,
    "i"
  );
  const isPrivate = regex.test(request.nextUrl.pathname);

  if (isPrivate) {
    response = await updateSession(request);
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
