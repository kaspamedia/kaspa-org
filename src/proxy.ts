import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";

import { ROUTE_MISS_HEADER } from "@/i18n/manifest";
import {
  isStaticStylePathname,
  isRouteMiss,
  sanitizeRoutingHeaders,
  shouldBypassLocaleRouting,
} from "@/i18n/proxy-policy";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

export default function proxy(request: NextRequest): NextResponse {
  const requestHeaders = sanitizeRoutingHeaders(request.headers);
  const pathname = request.nextUrl.pathname;

  if (shouldBypassLocaleRouting(pathname)) {
    // Existing public files resolve before afterFiles rewrites. Mark only
    // static-style misses so Next can render the reserved global 404 without
    // sending API and framework routes through locale routing.
    if (isStaticStylePathname(pathname) && isRouteMiss(pathname)) {
      requestHeaders.set(ROUTE_MISS_HEADER, "1");
    }
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  if (isRouteMiss(pathname)) {
    requestHeaders.set(ROUTE_MISS_HEADER, "1");
  }

  const sanitizedRequest = new NextRequest(request, {
    headers: requestHeaders,
  });
  const response = handleI18nRouting(sanitizedRequest);
  const location = response.headers.get("location");
  // next-intl only sends 307s, which Google ignores when choosing a canonical
  // URL. Locale detection is off, so /en/lore is always /lore: say so for good.
  return location && response.status === 307
    ? NextResponse.redirect(location, 308)
    : response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image).*)",
    {
      source: "/:path*",
      has: [{ type: "header", key: "x-kaspa-i18n-route-miss" }],
    },
    {
      source: "/:path*",
      has: [{ type: "header", key: "x-next-intl-locale" }],
    },
  ],
};
