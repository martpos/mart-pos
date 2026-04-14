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
  "employee",
];

const authRoutes = ["login", "signup"];

function getPathLocale(pathname: string) {
  const match = pathname.match(
    new RegExp(`^/(${i18nConfig.locales.join("|")})(?=/|$)`, "i"),
  );
  const locale = match?.[1];
  return locale && i18nConfig.locales.includes(locale) ? locale : null;
}

function decodeBase64Url(input: string) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function getEmployeeRoleFromActiveStoreCookie(
  request: NextRequest,
): "owner" | "admin" | "cashier" | null {
  const token = request.cookies.get("pos_active_store")?.value;
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payloadRaw = decodeBase64Url(parts[1]);
    const payload = JSON.parse(payloadRaw) as { employee_role?: string };
    const role = payload.employee_role;
    if (role === "owner" || role === "admin" || role === "cashier") {
      return role;
    }
    return null;
  } catch {
    return null;
  }
}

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

  const pathLocale = getPathLocale(pathname);
  const preferredLocale = request.cookies.get("NEXT_LOCALE")?.value;
  const shouldNormalizeLocale =
    pathLocale &&
    preferredLocale &&
    pathLocale !== preferredLocale &&
    i18nConfig.locales.includes(preferredLocale);

  if (shouldNormalizeLocale) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(
      new RegExp(`^/${pathLocale}(?=/|$)`, "i"),
      `/${preferredLocale}`,
    );
    return NextResponse.redirect(url, { status: 307 });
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

  const locationHeader = response.headers.get("location");
  if (locationHeader) {
    return response;
  }

  const employeePathRegex = new RegExp(
    `^/(?:(${i18nConfig.locales.join("|")})/)?employee(?:/.*)?$`,
    "i",
  );
  const employeeMatch = pathname.match(employeePathRegex);
  const role = getEmployeeRoleFromActiveStoreCookie(request);
  response.headers.set("x-proxy-hit", "1");
  response.headers.set("x-proxy-employee-match", employeeMatch ? "1" : "0");
  response.headers.set("x-proxy-role", role ?? "none");
  if (employeeMatch) {
    if (role === "owner" || role === "admin") {
      const locale =
        employeeMatch[1] ||
        request.cookies.get("NEXT_LOCALE")?.value ||
        i18nConfig.defaultLocale;
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/store/products`;
      url.search = "";
      const redirectResponse = NextResponse.redirect(url, { status: 307 });
      redirectResponse.headers.set("x-proxy-hit", "1");
      redirectResponse.headers.set("x-proxy-employee-match", "1");
      redirectResponse.headers.set("x-proxy-role", role);
      redirectResponse.headers.set("x-proxy-blocked", "1");
      return redirectResponse;
    }
  }

  const fullUrl = request.nextUrl.href;

  response.headers.set("x-full-url", fullUrl);
  response.headers.set("x-pathname", pathname);

  return response;
}

export const config = {
  matcher: ["/:path*.php", "/((?!api|_next|.*\\..*).*)"],
};
