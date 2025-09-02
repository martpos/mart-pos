import { NextFetchEvent, NextRequest } from "next/server";
import { NextRequestWithAuth, withAuth } from "next-auth/middleware";
import { i18nRouter } from "next-i18n-router";
import i18nConfig from "./i18n-config";

function intlMiddleware(request: NextRequest) {
  return i18nRouter(request, i18nConfig);
}

const authMiddleware = withAuth(
  function onSuccess(req) {
    return intlMiddleware(req);
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        return token != null;
      },
    },
  }
);

const privateRoutes = ["inventories", "pos", "cash-registers", "dashboard"];

export default function middleware(req: NextRequest) {
  const excludePattern =
    "^(/(" +
    i18nConfig.locales.join("|") +
    `))?/(${privateRoutes.join("|")})/?.*?$`;
  const publicPathnameRegex = RegExp(excludePattern, "i");
  const isPublicPage = !publicPathnameRegex.test(req.nextUrl.pathname);
  intlMiddleware(req);

  if (isPublicPage) {
    return intlMiddleware(req);
  } else {
    return authMiddleware(
      req as NextRequestWithAuth,
      null as unknown as NextFetchEvent
    );
  }
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
