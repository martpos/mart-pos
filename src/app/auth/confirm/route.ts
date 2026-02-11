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

  const type =
    rawType === "email"
      ? "signup"
      : (rawType as EmailOtpType | null) || "signup";

  const resolveNext = () => {
    if (!nextParam) return `/${i18nConfig.defaultLocale}`;
    try {
      if (nextParam.startsWith("http")) {
        const parsed = new URL(nextParam);
        const nested = parsed.searchParams.get("next");
        const pathLang = parsed.pathname.split("/")[1];
        const lang = i18nConfig.locales.includes(pathLang)
          ? pathLang
          : i18nConfig.defaultLocale;
        if (parsed.pathname.endsWith("/auth/confirm") && nested) {
          return nested;
        }
        return `${parsed.pathname}${parsed.search}` || `/${lang}`;
      }
    } catch {
      // ignore parse errors
    }
    return nextParam.startsWith("/")
      ? nextParam
      : `/${i18nConfig.defaultLocale}`;
  };

  const next = resolveNext();

  if (tokenHash && type) {
    const supabase = await createServer();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (!error) {
      const redirectUrl = new URL(next, url.origin);
      return NextResponse.redirect(redirectUrl.toString(), {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }
  }

  const fallbackLang = i18nConfig.defaultLocale;
  const redirectError = new URL(`/${fallbackLang}/error`, url.origin);
  return NextResponse.redirect(redirectError.toString());
}
