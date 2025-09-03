import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  console.log("[Supabase] User:", user ? user.id : "none");
  console.log("[Supabase] Cookies set:", supabaseResponse.cookies.getAll());

  const isLoginPage =
    request.nextUrl.pathname.startsWith(`/${lang}/login`) ||
    request.nextUrl.pathname.startsWith(`/${lang}/singup`) ||
    request.nextUrl.pathname.startsWith(`/${lang}/error`);

  if (!user && !isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = `/${lang}/login`;
    return NextResponse.redirect(url, { status: 307 }); // 307 mantiene el método
  }

  return supabaseResponse;
}
