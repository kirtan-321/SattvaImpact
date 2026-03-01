"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function SignUpRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  useEffect(() => {
    const params = new URLSearchParams();
    if (token) params.set("token", token);
    params.set("from_invitation", "true");
    const q = params.toString();
    router.replace(q ? `/login?${q}` : "/login");
  }, [router, token]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-slate-500">Redirecting to sign in...</p>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-slate-500">Loading...</p>
        </div>
      }
    >
      <SignUpRedirect />
    </Suspense>
  );
}
