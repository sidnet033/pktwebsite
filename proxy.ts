import { NextResponse, type NextRequest } from "next/server";
import { SITE } from "@/lib/site";

// Language routing. Portuguese pages live under /pt. English keeps the normal addresses (/about),
// which are served from the internal /en folder; /en/... itself is not public and redirects to the plain address.
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // www.paikanetransformers.com goes to the main address (same page), so Google sees one site.
  const apex = new URL(SITE.url).hostname;
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].trim().split(":")[0].toLowerCase();
  if (host === `www.${apex}`) return NextResponse.redirect(`${SITE.url}${pathname}${search}`, 308);

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname === "/pt" || pathname.startsWith("/pt/")) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

// Skip the API, Next.js internals and every file (anything with a dot: images, sitemap.xml, robots.txt, icons).
export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };
