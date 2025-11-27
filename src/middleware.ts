import { intlMiddleware } from "@/lib/middleware/intl";
import { updateSession } from "@/lib/supabase/middleware";
import { NextRequest } from "next/server";
import i18nConfig from "./i18n-config";

const privateRoutes = [
  "settings",
  "pos",
  "search-invoice",
  "billing",
  "update-password",
  "stores",
  "get-started",
  "checkout",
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

  const fullUrl = request.nextUrl.href;
  const pathname = request.nextUrl.pathname;

  response.headers.set("x-full-url", fullUrl);
  response.headers.set("x-pathname", pathname);

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
