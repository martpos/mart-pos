import { intlMiddleware } from "@/lib/middleware/intl";
import { updateSession } from "@/lib/supabase/middleware";
import { NextRequest, NextResponse } from "next/server";
import i18nConfig from "./i18n-config";
import { siteConfig } from "./lib/site-config/site-config-en";

const privateRoutes = [
  "settings",
  "pos",
  "search-invoice",
  "billing",
  "update-password",
  "stores",
  "get-started",
  "checkout",
  "store",
  "ai",
  "subscriptions",
  "sell",
  "general-settings",
  "setup",
];

const authRoutes = ["login", "signup"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.endsWith(".php") ||
    pathname.endsWith(".env") ||
    pathname.endsWith(".git") ||
    pathname.includes("wp-") ||
    pathname.includes("phpmyadmin")
  ) {
    const ua = request.headers.get("user-agent") ?? "";

    if (/bot|crawler|spider|curl|wget|python|go-http/i.test(ua)) {
      return new NextResponse(null, { status: 404 });
    }

    return NextResponse.redirect(
      new URL(`${siteConfig.url}/not-found`, request.url),
      307,
    );
  }

  let response = intlMiddleware(request);

  const regex = new RegExp(
    `^(/(${i18nConfig.locales.join("|")})/(${privateRoutes.join("|")}))/?.*?$`,
    "i",
  );
  const isPrivate = regex.test(request.nextUrl.pathname);
  const authRegex = new RegExp(
    `^(/(${i18nConfig.locales.join("|")})/(${authRoutes.join("|")}))/?.*?$`,
    "i",
  );
  const isAuthRoute = authRegex.test(request.nextUrl.pathname);

  if (isPrivate || isAuthRoute) {
    response = await updateSession(request);
  }

  const fullUrl = request.nextUrl.href;

  response.headers.set("x-full-url", fullUrl);
  response.headers.set("x-pathname", pathname);

  return response;
}

export const config = {
  matcher: ["/:path*.php", "/((?!api|_next|.*\\..*).*)"],
};
