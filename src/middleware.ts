import { i18nRouter } from "next-i18n-router";
import { NextRequest, NextResponse } from "next/server";
import i18nConfig from "./i18n-config";

export function middleware(request: NextRequest) {
  const userAgent = request.headers.get("user-agent") || "";
  const isBot = /Googlebot|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot/i.test(userAgent);

  const { pathname } = request.nextUrl;

  // Si es un bot y está en la raíz, reescribe en lugar de redirigir (mejor para SEO)
  if (isBot && pathname === "/") {
    return NextResponse.rewrite(new URL("/en", request.url)); // o "/es" según tu preferencia por defecto
  }

  // Para usuarios reales, aplica i18nRouter normalmente
  return i18nRouter(request, i18nConfig);
}

// Solo aplicar a rutas dinámicas
export const config = {
  matcher: "/((?!.*\\..*|_next).*)",
};