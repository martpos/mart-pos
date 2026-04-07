import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import i18nConfig from "@/i18n-config";

function decodeBase64Url(input: string) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded =
    normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function getActiveStoreRoleFromCookie(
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
    /^\/(?:[^/]+)\/(?:settings|pos|search-invoice|billing|update-password|stores|get-started|checkout|store|ai|subscriptions|sell|general-settings|setup|employee)(?:\/.*)?$/i;
  const authRoutePattern = new RegExp(
    `^/(?:${localePattern})/(login|signup)(?:/.*)?$`,
    "i",
  );
  const employeeRoutePattern = new RegExp(
    `^/(?:${localePattern})/employee(?:/.*)?$`,
    "i",
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isPrivateRoute = privateRoutePattern.test(pathname);
  const isAuthPage = authRoutePattern.test(pathname);
  const isEmployeeRoute = employeeRoutePattern.test(pathname);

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

  if (user && isEmployeeRoute) {
    let role = getActiveStoreRoleFromCookie(request);
    const { data } = await supabase
      .rpc("get_user_stores")
      .select("employee_role");
    const firstRole = Array.isArray(data) ? data[0]?.employee_role : null;
    if (
      firstRole === "owner" ||
      firstRole === "admin" ||
      firstRole === "cashier"
    ) {
      role = firstRole;
    }

    if (role === "owner" || role === "admin") {
      const url = request.nextUrl.clone();
      url.pathname = `/${lang}/store/products`;
      url.search = "";
      return NextResponse.redirect(url, { status: 307 });
    }
  }

  return supabaseResponse;
}
