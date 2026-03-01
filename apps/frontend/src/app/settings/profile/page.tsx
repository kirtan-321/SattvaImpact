"use client";

import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui";

export default function SettingsProfilePage() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  const initials = [user.firstName, user.lastName]
    .map((n) => n?.[0] ?? "")
    .join("")
    .toUpperCase() || user.email.slice(0, 2).toUpperCase();
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
        Profile
      </h1>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl font-semibold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
              {initials}
            </div>
            <div>
              <CardTitle className="text-lg">{displayName}</CardTitle>
              <CardDescription>Your account details</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
              First name
            </label>
            <p className="mt-0.5 text-sm text-slate-900 dark:text-slate-100">
              {user.firstName || "—"}
            </p>
          </div>
          <div>
            <label className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
              Last name
            </label>
            <p className="mt-0.5 text-sm text-slate-900 dark:text-slate-100">
              {user.lastName || "—"}
            </p>
          </div>
          <div>
            <label className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
              Email
            </label>
            <p className="mt-0.5 text-sm text-slate-900 dark:text-slate-100">
              {user.email}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
