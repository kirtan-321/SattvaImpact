import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const BACKEND_URL = "http://127.0.0.1:8000"

/**
 * Called after NextAuth's OAuth flow completes.
 * Exchanges the Google id_token for backend session cookies, then
 * returns a 200 HTML page (not a 3xx redirect) with Set-Cookie headers
 * so the browser commits the cookies BEFORE navigating away.
 * (Browsers frequently drop Set-Cookie on 3xx responses.)
 */
export async function GET(req: NextRequest) {
    const thenUrl = req.nextUrl.searchParams.get("then") || "/invitation";

    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    console.log("[sync-backend] token keys:", JSON.stringify(Object.keys(token ?? {})));
    console.log("[sync-backend] id_token:", (token as { id_token?: string } | null)?.id_token ? "PRESENT" : "MISSING");

    if (!token || !(token as { id_token?: string }).id_token) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    const idToken = (token as { id_token: string }).id_token;

    let setCookies: string[] = [];

    try {
        const backendRes = await fetch(`${BACKEND_URL}/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
        });

        if (!backendRes.ok) {
            const body = await backendRes.text().catch(() => "");
            console.error("[sync-backend] Backend rejected token:", backendRes.status, body);
            return NextResponse.redirect(new URL("/login?error=backend_sync", req.url));
        }

        // Collect all Set-Cookie headers (Next.js / undici support getSetCookie())
        const hdrs = backendRes.headers as Headers & {
            getSetCookie?(): string[];
            raw?(): Record<string, string[]>;
        };

        if (typeof hdrs.getSetCookie === "function") {
            setCookies = hdrs.getSetCookie();
        } else if (typeof hdrs.raw === "function") {
            setCookies = hdrs.raw()["set-cookie"] ?? [];
        } else {
            const single = hdrs.get("set-cookie");
            if (single) setCookies = [single];
        }

        console.log("[sync-backend] cookies received from backend:", setCookies.length);
    } catch (err) {
        console.error("[sync-backend] Error calling backend:", err);
        return NextResponse.redirect(new URL("/login?error=backend_sync", req.url));
    }

    // Return a 200 HTML page with Set-Cookie headers so the browser
    // definitely stores the cookies before the JS redirect fires.
    const safeRedirect = thenUrl.startsWith("/") ? thenUrl : "/invitation";
    const html = `<!DOCTYPE html><html><head>
<meta http-equiv="refresh" content="0;url=${safeRedirect}">
<script>window.location.replace(${JSON.stringify(safeRedirect)})</script>
</head><body>Redirecting…</body></html>`;

    const res = new NextResponse(html, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
    });

    for (const cookie of setCookies) {
        res.headers.append("Set-Cookie", cookie);
    }

    return res;
}