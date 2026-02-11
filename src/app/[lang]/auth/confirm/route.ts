import { type EmailOtpType } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { createServer } from "@/lib/supabase/server";
import i18nConfig from "@/i18n-config";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);

  const tokenHash =
    url.searchParams.get("token_hash") || url.searchParams.get("token");
  const rawType = url.searchParams.get("type") as EmailOtpType | string | null;
  const nextParam = url.searchParams.get("next") ?? "/";
  const pathLang = url.pathname.split("/")[1] || i18nConfig.defaultLocale;
  const lang = i18nConfig.locales.includes(pathLang)
    ? pathLang
    : i18nConfig.defaultLocale;

  const type =
    rawType === "email"
      ? "signup"
      : (rawType as EmailOtpType | null) || "signup";

  const resolveNext = () => {
    if (!nextParam) return `/${lang}`;
    try {
      if (nextParam.startsWith("http")) {
        const parsed = new URL(nextParam);
        const nested = parsed.searchParams.get("next");
        if (parsed.pathname.endsWith("/auth/confirm") && nested) {
          return nested;
        }
        return `${parsed.pathname}${parsed.search}`;
      }
    } catch {
      // ignore parse errors
    }
    return nextParam.startsWith("/") ? nextParam : `/${lang}`;
  };

  const next = resolveNext();

  if (tokenHash && type) {
    const supabase = await createServer();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (error === null) {
      // Asegura URL absoluta en PKCE
      const redirectUrl = new URL(next, url.origin);

      return NextResponse.redirect(redirectUrl.toString(), {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }
  }

  const redirectError = new URL(`/${lang}`, url.origin);
  return NextResponse.redirect(redirectError.toString());
}
