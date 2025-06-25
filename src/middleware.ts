import { i18nRouter } from "next-i18n-router";
import { NextRequest } from "next/server";
import i18nConfig from "./i18n-config";

// function intlMiddleware(request: NextRequest) {
//   const secureToken = request.cookies.get("_Secure-mart-auth.session.token");
//   const token = request.cookies.get("mart-auth.session-token");
//   const { pathname } = request.nextUrl;
//   const { langDefault: locale } = getLanguage(
//     request.headers.get("accept-language") || "en-US,en;q=0.5",
//     pathname
//   );
//   const callback = request.url;

//   if (request.nextUrl.pathname === `/`) {
//     request.nextUrl.pathname = `/${locale}`;
//     return NextResponse.redirect(request.nextUrl);
//   }

//   const allowedPaths = [
//     `/${locale}`,
//     `/${locale}/pricing`,
//     `/${locale}/terms`,
//     `/${locale}/home`,
//     `/${locale}/privacy`,
//   ];

//   if (allowedPaths.includes(request.nextUrl.pathname)) {
//     return;
//   }
//   if (!secureToken?.value || !token?.value) {
//     const query = `?callback=${encodeURIComponent(callback)}`;
//     const urlLocal = `http://localhost:3000/${locale}/login${query}`;
//     const urlProduction = `https://accounts.mart.lat/${locale}/login${query}`;
//     return NextResponse.redirect(
//       process.env.DEVELOMENT === "true" ? urlLocal : urlProduction
//     );
//   }

//   const pathnameHasLocale = locales.some(
//     (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
//   );

//   if (pathnameHasLocale) return;

//   request.nextUrl.pathname = `/${locale}`;
//   return NextResponse.redirect(request.nextUrl);
// }

export function middleware(request: NextRequest) {
  return i18nRouter(request, i18nConfig);
}

// only applies this middleware to files in the app directory
export const config = {
  matcher: "/((?!.*\\..*|_next).*)",
};
