"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { useWorkspace } from "@/contexts/workspace-context";
import { Button, Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@repo/ui";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { workspaces, activeWorkspace, setActiveWorkspaceId } = useWorkspace();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (!user) return null;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/dashboard" className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Sattva
        </Link>
        <nav className="flex items-center gap-4">
          {user && (
            <>
              <Dropdown>
                <DropdownTrigger
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-neutral-800"
                >
                  <span className="max-w-[140px] truncate">
                    {activeWorkspace?.name ?? "Select workspace"}
                  </span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </DropdownTrigger>
                <DropdownContent align="right" className="w-56">
                  {workspaces.map((w) => (
                    <DropdownItem
                      key={w.id}
                      onClick={() => setActiveWorkspaceId(w.id)}
                    >
                      {w.name}
                    </DropdownItem>
                  ))}
                  <DropdownItem onClick={() => router.push("/workspace/create")}>
                    Create workspace
                  </DropdownItem>
                </DropdownContent>
              </Dropdown>
              <Link
                href="/dashboard"
                className={`text-sm font-medium transition-colors ${
                  pathname === "/dashboard"
                    ? "text-[var(--primary)] dark:text-[var(--primary)]"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-50"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/settings/users"
                className={`text-sm font-medium transition-colors ${
                  pathname?.startsWith("/settings")
                    ? "text-[var(--primary)] dark:text-[var(--primary)]"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-50"
                }`}
              >
                Settings
              </Link>
              <Dropdown>
                <DropdownTrigger
                  className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                    pathname?.startsWith("/settings")
                      ? "bg-[var(--primary-light)] text-[var(--primary)] dark:bg-[var(--primary)]/20 dark:text-[var(--primary)]"
                      : "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600"
                  }`}
                >
                  {user.firstName} {user.lastName}
                </DropdownTrigger>
                <DropdownContent align="right" className="w-56">
                  <div className="border-b border-slate-100 px-3 py-2 text-sm font-medium text-slate-900 dark:border-slate-800 dark:text-slate-100">
                    {[user.firstName, user.lastName].filter(Boolean).join(" ") || user.email}
                  </div>
                  <DropdownItem onClick={() => router.push("/settings/profile")}>
                    Profile
                  </DropdownItem>
                  <DropdownItem onClick={() => router.push("/settings/users")}>
                    Settings
                  </DropdownItem>
                  <DropdownItem onClick={handleLogout} className="text-red-600 dark:text-red-400">
                    Log out
                  </DropdownItem>
                </DropdownContent>
              </Dropdown>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
