"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "@/contexts/theme-context";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@repo/ui";

const breadcrumbConfig: Record<string, { label: string; icon?: React.FC<{ className?: string }> }> = {
  dashboard: { label: "Home", icon: BreadcrumbHomeIcon },
  clients: { label: "Clients", icon: BreadcrumbClientsIcon },
  invitations: { label: "Invitations", icon: BreadcrumbMailIcon },
  settings: { label: "Settings" },
  users: { label: "Users" },
  roles: { label: "Roles" },
};

function Breadcrumb({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length <= 1) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <BreadcrumbHomeIcon className="h-4 w-4 text-gray-400" />
      </div>
    );
  }

  const uuidLike = /^[0-9a-f-]{36}$/i;

  return (
    <div className="flex items-center gap-1.5 text-[13px]">
      {segments.map((segment, i) => {
        const href = "/" + segments.slice(0, i + 1).join("/");
        const config = breadcrumbConfig[segment];
        const isUuid = uuidLike.test(segment);
        const label = isUuid
          ? segments[i - 1] === "clients" ? "Client Detail" : segment.slice(0, 8)
          : (config?.label ?? segment);
        const Icon = config?.icon;
        const isLast = i === segments.length - 1;

        if (i === 0 && segment === "dashboard") {
          return (
            <span key={href} className="flex items-center gap-1.5">
              <Link href={href} className="text-gray-400 transition-colors hover:text-gray-600">
                <BreadcrumbHomeIcon className="h-4 w-4" />
              </Link>
              {segments.length > 1 && (
                <span className="text-gray-300 dark:text-gray-600">/</span>
              )}
            </span>
          );
        }

        return (
          <span key={href} className="flex items-center gap-1.5">
            {isLast ? (
              <span className="flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-200">
                {Icon && <Icon className="h-4 w-4 text-gray-500" />}
                {label}
              </span>
            ) : (
              <>
                <Link href={href} className="flex items-center gap-1.5 text-gray-400 transition-colors hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
                  {Icon && <Icon className="h-4 w-4" />}
                  {label}
                </Link>
                <span className="text-gray-300 dark:text-gray-600">/</span>
              </>
            )}
          </span>
        );
      })}
    </div>
  );
}

export function AppHeader({ onMenuClick }: { onMenuClick?: () => void } = {}) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!user) return null;

  const initials = [user.firstName, user.lastName]
    .map((n) => n?.[0] ?? "")
    .join("")
    .toUpperCase() || "U";
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header
      className="fixed left-0 right-0 top-0 z-20 flex h-[var(--header-height)] items-center bg-white/95 backdrop-blur-sm dark:bg-neutral-950/95 md:left-[var(--sidebar-width)]"
    >
      <div className="flex w-full items-center justify-between gap-2 px-4 sm:px-6 md:px-7">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {onMenuClick && (
            <button
              type="button"
              onClick={onMenuClick}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-neutral-800 md:hidden"
              aria-label="Open menu"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
          )}
          <Breadcrumb pathname={pathname} />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-neutral-800 dark:hover:text-gray-200"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? (
              <SunIcon className="h-5 w-5" />
            ) : (
              <MoonIcon className="h-5 w-5" />
            )}
          </button>
          <Dropdown>
            <DropdownTrigger className="relative flex h-9 w-9 items-center justify-center rounded-full bg-amber-700 text-xs font-semibold text-white transition hover:opacity-90">
              {initials}
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-neutral-950" />
            </DropdownTrigger>
            <DropdownContent align="right" className="w-56">
              <div className="border-b border-gray-100 px-3 py-2 text-sm font-medium text-gray-900 dark:border-gray-800 dark:text-gray-100">
                {displayName}
              </div>
              <DropdownItem onClick={() => router.push("/settings/users")}>
                Settings
              </DropdownItem>
              <DropdownItem onClick={handleLogout} className="text-red-600 dark:text-red-400">
                Log out
              </DropdownItem>
            </DropdownContent>
          </Dropdown>
        </div>
      </div>
    </header>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
    </svg>
  );
}

function BreadcrumbHomeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  );
}

function BreadcrumbClientsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  );
}

function BreadcrumbMailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  );
}
