"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const API_BASE =
  typeof process.env.NEXT_PUBLIC_API_URL === "string" &&
  (process.env.NEXT_PUBLIC_API_URL.startsWith("http://") ||
    process.env.NEXT_PUBLIC_API_URL.startsWith("https://"))
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")
    : process.env.NEXT_PUBLIC_API_URL
      ? `http://${process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}`
      : "http://localhost:8000";

/**
 * NextAuth redirects here after Google OAuth. We get the id_token from our session,
 * then call the backend POST /auth/google from the browser (with credentials) so
 * the backend can set its session cookie on the browser. Then redirect to `then`.
 */
function AuthCallbackInner() {
  const searchParams = useSearchParams();
  const then = searchParams.get("then") ?? "/dashboard";
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function sync() {
      try {
        const tokenRes = await fetch("/api/auth/id-token", { credentials: "include" });
        if (!tokenRes.ok) {
          if (!cancelled) setError("Session expired. Please sign in again.");
          return;
        }
        const { idToken } = (await tokenRes.json()) as { idToken: string };
        if (!idToken) {
          if (!cancelled) setError("Missing token. Please sign in again.");
          return;
        }

        const backendRes = await fetch(`${API_BASE}/auth/google`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });

        if (!backendRes.ok) {
          if (!cancelled) setError("Sign-in failed. Please try again.");
          return;
        }

        if (!cancelled) window.location.replace(then);
      } catch {
        if (!cancelled) setError("Something went wrong. Please try again.");
      }
    }

    sync();
    return () => {
      cancelled = true;
    };
  }, [then]);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 dark:bg-neutral-950">
        <p className="text-center text-slate-600 dark:text-slate-400">{error}</p>
        <a
          href="/login"
          className="text-sm font-medium text-[var(--primary)] hover:underline"
        >
          Back to sign in
        </a>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white dark:bg-neutral-950">
      <p className="text-slate-500">Signing you in...</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-slate-500">Signing you in...</p>
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
