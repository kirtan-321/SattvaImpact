import { NextRequest, NextResponse } from "next/server";

/**
 * Auth is enforced by the API (Nest on :8000); tokens live in HttpOnly cookies
 * for the API origin only, so they are never sent to this host (:3000).
 * Middleware therefore cannot see access_token. Protection is done client-side:
 * protected pages call auth.me(); 401 triggers redirect to /login in api.ts.
 */
const PUBLIC_PATHS = [
  "/login",
  "/signup",
  "/api/auth",
  "/api/sync-backend",
  "/_next",
  "/favicon.ico",
  "/privacy",
  "/terms",
  "/invitation",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p)))
    return NextResponse.next();
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
