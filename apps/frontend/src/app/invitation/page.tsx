"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useSWRConfig } from "swr";
import { useAuth } from "@/contexts/auth-context";
import { invitations } from "@/lib/api";
import {
  clearPendingInvitationToken,
  getPendingInvitationToken,
  setPendingInvitationToken,
} from "@/lib/invitation-storage";
import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@repo/ui";

const WORKSPACES_KEY = "/workspaces";
const WORKSPACES_ACTIVE_KEY = "/workspaces/active";

/**
 * Invitation flow: User B opens link /invitation?token=xxx.
 * - GET by-token is public (no auth), so we can validate token before redirecting.
 * - If not logged in, redirect to /login?token=xxx&from_invitation=true; after login, callbackUrl
 *   sends them back to /invitation?token=xxx to accept/decline.
 */
function InvitationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate: globalMutate } = useSWRConfig();
  const { user, loading: authLoading } = useAuth();
  const token = searchParams.get("token");
  const [invitation, setInvitation] = useState<{
    valid: boolean;
    email?: string;
    workspace?: { id: string; name: string };
    role?: { id: string; name: string };
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<"idle" | "accept" | "decline">("idle");

  useEffect(() => {
    if (!token) {
      const stored = getPendingInvitationToken();
      if (!stored) {
        router.replace("/dashboard");
        return;
      }
      router.replace(`/invitation?token=${stored}&from_invitation=true`);
      return;
    }
    invitations
      .getByToken(token)
      .then(setInvitation)
      .catch(() => setInvitation({ valid: false }))
      .finally(() => setLoading(false));
  }, [token, router]);

  useEffect(() => {
    if (authLoading || loading || !invitation?.valid) return;
    if (!user) {
      if (token) setPendingInvitationToken(token);
      router.replace(`/login?token=${token}&from_invitation=true`);
      return;
    }
  }, [user, authLoading, loading, invitation, token, router]);

  const handleAccept = async () => {
    if (!token) return;
    setAction("accept");
    try {
      await invitations.accept(token);
      clearPendingInvitationToken();
      await Promise.all([
        globalMutate(WORKSPACES_KEY),
        globalMutate(WORKSPACES_ACTIVE_KEY),
      ]);
      router.replace("/dashboard");
    } catch {
      setAction("idle");
    }
  };

  const handleDecline = async () => {
    if (!token) return;
    setAction("decline");
    try {
      await invitations.decline(token);
      clearPendingInvitationToken();
      router.replace("/dashboard");
    } catch {
      setAction("idle");
    }
  };

  if (loading || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-neutral-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading invitation…</p>
        </div>
      </div>
    );
  }

  if (!invitation?.valid) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-4 dark:bg-neutral-950">
        <Card className="w-full max-w-md border-slate-200/80 shadow-card dark:border-neutral-800">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-neutral-800">
              <InvalidIcon className="h-6 w-6 text-slate-500 dark:text-slate-400" />
            </div>
            <CardTitle className="text-xl">Invalid invitation</CardTitle>
            <CardDescription>
              This invitation has expired or is invalid.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center border-t border-slate-100 pt-6 dark:border-neutral-800">
            <Link href="/dashboard">
              <Button variant="outline" className="min-w-[140px]">
                Go to dashboard
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-neutral-950">
        <p className="text-sm text-slate-500 dark:text-slate-400">Redirecting to sign in…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-4 dark:bg-neutral-950">
      <Card className="w-full max-w-md border-slate-200/80 shadow-card dark:border-neutral-800">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-light dark:bg-primary/20">
            <MailIcon className="h-6 w-6 text-primary dark:text-primary-dark" />
          </div>
          <CardTitle className="text-xl">Workspace invitation</CardTitle>
          <CardDescription className="text-left">
            You&apos;ve been invited to join <strong className="text-slate-700 dark:text-slate-300">{invitation.workspace?.name ?? "a workspace"}</strong>
            {invitation.role && (
              <> as <strong className="text-slate-700 dark:text-slate-300">{invitation.role.name}</strong></>
            )}.
          </CardDescription>
        </CardHeader>
        <CardContent className="rounded-lg bg-slate-50/80 py-4 dark:bg-neutral-800/50">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Invitation for: <span className="font-medium text-slate-800 dark:text-slate-200">{invitation.email}</span>
          </p>
        </CardContent>
        <CardFooter className="flex gap-3 border-t border-slate-100 pt-6 dark:border-neutral-800">
          <Button
            variant="outline"
            onClick={handleDecline}
            disabled={action !== "idle"}
            className="flex-1"
          >
            {action === "decline" ? "Declining…" : "Decline"}
          </Button>
          <Button
            variant="primary"
            onClick={handleAccept}
            disabled={action !== "idle"}
            className="flex-1"
          >
            {action === "accept" ? "Accepting…" : "Accept"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

function InvalidIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}

export default function InvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white dark:bg-neutral-950">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      }
    >
      <InvitationContent />
    </Suspense>
  );
}
