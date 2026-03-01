"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Skeleton } from "@/components/ui/skeleton";

export interface ProtectedRouteOptions {
  /** Redirect path when unauthenticated. Default: /login */
  loginPath?: string;
  /** Optional custom loading UI. */
  fallback?: ReactNode;
}

const defaultFallback = (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white dark:bg-neutral-950">
    <Skeleton className="h-10 w-10" rounded="full" />
    <Skeleton className="h-4 w-32" rounded="sm" />
  </div>
);

/**
 * Wraps content that requires authentication. Redirects to login when not authenticated.
 * Uses backend session (auth.me()) as single source of truth via useAuth() — no NextAuth useSession().
 */
export function ProtectedRoute({
  children,
  loginPath = "/login",
  fallback = defaultFallback,
}: {
  children: ReactNode;
} & ProtectedRouteOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      const params = new URLSearchParams();
      const safeCallback =
        pathname && pathname !== "/login" && pathname !== "/signup"
          ? pathname
          : "/dashboard";
      params.set("callbackUrl", safeCallback);
      router.replace(`${loginPath}?${params.toString()}`);
    }
  }, [isAuthenticated, isLoading, loginPath, pathname, router]);

  if (isLoading) return <>{fallback}</>;
  if (!isAuthenticated) return <>{fallback}</>;

  return <>{children}</>;
}
