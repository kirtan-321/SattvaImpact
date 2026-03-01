"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { ProtectedRoute } from "@/components/protected-route";

const settingsTabs = [
  { href: "/settings/users", label: "Users" },
  { href: "/settings/roles", label: "Roles" },
  { href: "/settings/profile", label: "Profile" },
] as const;

export default function SettingsLayout({
  children,
}: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white dark:bg-neutral-950">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
          <nav className="mb-6 flex flex-wrap gap-4 overflow-x-auto border-b border-slate-200 pb-px dark:border-neutral-800 sm:gap-6">
            {settingsTabs.map(({ href, label }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "border-[var(--primary)] text-[var(--primary)] dark:border-[var(--primary)] dark:text-[var(--primary)]"
                      : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-50"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
