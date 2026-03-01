"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/protected-route";
import { useWorkspace } from "@/contexts/workspace-context";
import { getPendingInvitationToken } from "@/lib/invitation-storage";
import { Skeleton } from "@/components/ui/skeleton";

const Sidebar = dynamic(
  () => import("@/components/app-shell/sidebar").then((m) => ({ default: m.Sidebar })),
  { ssr: true }
);
const AppHeader = dynamic(
  () => import("@/components/app-shell/app-header").then((m) => ({ default: m.AppHeader })),
  { ssr: true }
);

function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { workspaces, loading } = useWorkspace();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && workspaces.length === 0) {
      const pendingToken = getPendingInvitationToken();
      if (pendingToken) {
        router.replace(`/invitation?token=${pendingToken}&from_invitation=true`);
      } else {
        router.replace("/workspace/create");
      }
    }
  }, [loading, workspaces.length, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 py-8 dark:bg-neutral-950 md:px-7 md:py-6">
        <Skeleton className="h-10 w-10" rounded="full" />
        <Skeleton className="h-4 w-40" rounded="sm" />
      </div>
    );
  }

  if (workspaces.length === 0) return null;

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <AppHeader onMenuClick={() => setMobileMenuOpen(true)} />
      <main
        className="min-h-screen md:ml-[var(--sidebar-width)]"
        style={{ paddingTop: "var(--header-height)" }}
      >
        <div className="px-4 py-5 sm:px-6 md:px-7 md:py-6">{children}</div>
      </main>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedRoute>
  );
}
