import { NextResponse, type NextRequest } from "next/server";
import { expiredCookieOptions, SESSION_COOKIE, SESSION_EXPIRED_PATH, verifySessionToken } from "@/lib/auth/jwt";

/**
 * Optimistic routing only: sends signed-out visitors to the login page and
 * signed-in ones past it. The real check runs in every admin page and action.
 */
export async function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();

  const { pathname } = request.nextUrl;

  // The server rejected this session (e.g. the password changed): drop the cookie.
  if (pathname === SESSION_EXPIRED_PATH) {
    const response = NextResponse.redirect(new URL("/admin", request.url));
    response.cookies.set(SESSION_COOKIE, "", expiredCookieOptions);
    return response;
  }

  const signedIn = (await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value)) !== null;
  const isLoginPage = pathname === "/admin" || pathname === "/admin/";

  if (isLoginPage && signedIn) return NextResponse.redirect(new URL("/admin/requests", request.url));
  if (!isLoginPage && !signedIn) return NextResponse.redirect(new URL("/admin", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path+"],
};
