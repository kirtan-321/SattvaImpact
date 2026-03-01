import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * Sync-backend is only reached after NextAuth has completed the OAuth flow and validated
 * its own CSRF/state before redirecting to this callbackUrl. No additional state check here.
 */
// const API_BASE = (
//   process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "http://localhost:8000"
// ).replace(/\/$/, "");

export async function GET(req: NextRequest) {
  // const token = await getToken({
  //   req,
  //   secret: process.env.NEXTAUTH_SECRET,
  // });

const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://172.24.80.1:8000";
  
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  console.log("[sync-backend] token keys:", Object.keys(token ?? {}));
  console.log("[sync-backend] id_token:", (token as any)?.id_token ? "PRESENT" : "MISSING");



  const thenUrl =
    req.nextUrl.searchParams.get("then") || "/invitation";

  if (!token || !(token as { id_token?: string }).id_token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const idToken = (token as { id_token?: string }).id_token;
  try {
    const backendRes = await fetch('http://127.0.0.1:8000/auth/google', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });

    if (!backendRes.ok) {
      return NextResponse.redirect(new URL("/login?error=backend_sync", req.url));
    }

    const res = NextResponse.redirect(new URL(thenUrl, req.url));
    const headers = backendRes.headers;
    const setCookies =
      typeof (headers as Headers & { getSetCookie?(): string[] }).getSetCookie === "function"
        ? (headers as Headers & { getSetCookie(): string[] }).getSetCookie()
        : null;
    if (setCookies?.length) {
      for (const cookie of setCookies) {
        res.headers.append("Set-Cookie", cookie);
      }
    } else {
      const raw = (headers as Headers & { raw?(): Record<string, string[]> }).raw?.();
      if (raw?.["set-cookie"]) {
        for (const cookie of raw["set-cookie"]) {
          res.headers.append("Set-Cookie", cookie);
        }
      } else {
        const one = headers.get("set-cookie");
        if (one) res.headers.append("Set-Cookie", one);
      }
    }
    return res;
  } catch (err) {
    console.error("[sync-backend] Error calling backend:", err);
    return NextResponse.redirect(
      new URL("/login?error=backend_sync", req.url)
    );
  }
}
