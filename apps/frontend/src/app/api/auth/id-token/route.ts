import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * Returns the Google id_token from the current NextAuth session.
 * Used by the client to call the backend POST /auth/google so the backend
 * can set its session cookie in a response to the browser (same-origin for backend).
 */
export async function GET(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const idToken = (token as { id_token?: string } | null)?.id_token;

  if (!idToken) {
    return NextResponse.json({ error: "No session" }, { status: 401 });
  }

  return NextResponse.json({ idToken });
}
