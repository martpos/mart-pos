import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import i18nConfig from "@/i18n-config";

export async function updateSession(request: NextRequest) {
  const supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const lang = (await cookies()).get("NEXT_LOCALE")?.value || "en";
  const localePattern = i18nConfig.locales.join("|");
  const privateRoutePattern =
    /^\/(?:[^/]+)\/(?:settings|pos|search-invoice|billing|update-password|stores|get-started|checkout|store|ai|subscriptions|sell|general-settings|setup)(?:\/.*)?$/i;
  const authRoutePattern = new RegExp(
    `^/(?:${localePattern})/(login|signup)(?:/.*)?$`,
    "i",
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isPrivateRoute = privateRoutePattern.test(pathname);
  const isAuthPage = authRoutePattern.test(pathname);

  if (!user && isPrivateRoute) {
    const url = request.nextUrl.clone();
    url.pathname = `/${lang}/login`;
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url, { status: 307 }); // 307 mantiene el método
  }

  if (user && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = `/${lang}/store/dashboard`;
    url.search = "";
    return NextResponse.redirect(url, { status: 307 });
  }

  return supabaseResponse;
}
