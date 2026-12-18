import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token";

const ADMIN_ROUTES = ["/admin", "/scan", "/bank-soal"];
const USER_ROUTES = ["/dashboard", "/tryout", "/riwayat", "/hasil"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (matchesPrefix(pathname, ADMIN_ROUTES)) {
    const user = await verifySessionToken(token);
    if (!user || user.role !== "admin") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("role", "admin");
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (matchesPrefix(pathname, USER_ROUTES)) {
    const user = await verifySessionToken(token);
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("role", "user");
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/scan/:path*",
    "/bank-soal/:path*",
    "/dashboard/:path*",
    "/tryout/:path*",
    "/riwayat/:path*",
    "/hasil/:path*",
  ],
};

