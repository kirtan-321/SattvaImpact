"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { SattvaLogo } from "@/components/sattva-logo";
import { setPendingInvitationToken } from "@/lib/invitation-storage";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";

import logo from "../../assets/images/logo.png";


function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, login } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [email, setEmail] = useState("");

  const token = searchParams.get("token");
  const error = searchParams.get("error");
  const status = searchParams.get("status");
  const callbackUrl = token
    ? `/invitation?token=${token}&from_invitation=true`
    : "/dashboard";

  useEffect(() => {
    if (token) setPendingInvitationToken(token);
  }, [token]);

  if (user && !loading) {
    router.replace(callbackUrl);
    return null;
  }

  const handleGoogleSignIn = async () => {
    if (token) setPendingInvitationToken(token);
    setSigningIn(true);
    try {
      await login(callbackUrl);
    } finally {
      setSigningIn(false);
    }
  };

  const handleContinueWithEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      if (token) setPendingInvitationToken(token);
      login(callbackUrl);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 dark:bg-neutral-950">
        <Skeleton className="h-10 w-10" rounded="full" />
        <Skeleton className="h-5 w-32" rounded="sm" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left pane — form */}
      <div className="flex w-full flex-col items-center justify-center px-8 py-12 ">
        <div className="w-full max-w-[400px]">
          <div className="mb-10 flex justify-center items-center gap-4">
            <Image src={logo} alt="Sattva Logo" width={40} height={40} />
            <span className="text-2xl font-bold">Sattva</span>
          </div>
          <h1 className="mb-8 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Create Your Sattva Account
          </h1>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="flex w-full items-center justify-center gap-3 rounded-sattva-lg border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {signingIn ? "Signing in..." : "Continue with Google"}
          </button>

          <div className="my-6">
            <label
              htmlFor="email"
              className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-700"
            >
              Email
              <span className="text-red-500">*</span>
              <span
                className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-[10px] text-slate-500"
                title="Work email recommended"
              >
                i
              </span>
            </label>
            <form onSubmit={handleContinueWithEmail} className="space-y-4">
              <input
                id="email"
                type="email"
                placeholder="name@work-email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-sattva-lg border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-sm text-slate-900 placeholder:italic placeholder:text-slate-400 focus:border-sattva focus:bg-white focus:outline-none focus:ring-2 focus:ring-sattva/20"
              />
              <button
                type="submit"
                className="w-full rounded-sattva-lg bg-sattva px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-sattva-dark focus:outline-none focus:ring-2 focus:ring-sattva focus:ring-offset-2"
              >
                Continue with Email
              </button>
            </form>
          </div>

         

          <p className="mt-6 text-center text-sm text-slate-500">
            By signing up, you agree to Sattva&apos;s{" "}
            <Link href="/privacy" className="text-sattva hover:underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="text-sattva hover:underline">
              Terms of Service
            </Link>
            .
          </p>
          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-sattva hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>

     
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-slate-500">Loading...</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
