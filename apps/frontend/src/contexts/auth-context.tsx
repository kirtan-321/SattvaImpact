"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  type ReactNode,
} from "react";
import { signIn, signOut } from "next-auth/react";
import useSWR from "swr";
import { auth, type UserDto } from "@/lib/api";
import { useAuthStore } from "@/stores/auth.store";
import { setOn401FromOtherEndpoint } from "@/lib/api-error-handler";

const AUTH_ME_KEY = "/auth/me";

/** Fetcher for GET /auth/me — backend session cookie is the single source of truth. */
async function authMeFetcher(): Promise<UserDto> {
  return auth.me();
}

interface AuthContextValue {
  /** True only if auth.me() returned a user without error. */
  isAuthenticated: boolean;
  /** From SWR loading state. */
  isLoading: boolean;
  /** Alias for isLoading (backward compatibility). */
  loading: boolean;
  /** True when auth.me() failed (e.g. 401). */
  isUnauthenticated: boolean;
  /** Backend user profile. */
  user: UserDto | null;
  error: Error | null;
  login: (callbackUrl?: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const setAuth = useAuthStore((s) => s.setAuth);
  const { data, error, isLoading, mutate } = useSWR<UserDto | null>(
    AUTH_ME_KEY,
    authMeFetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
      shouldRetryOnError: false,
    }
  );

  const user = data ?? null;
  const isAuthenticated = !!user && !error;
  const isUnauthenticated = !!error;

  useEffect(() => {
    setAuth(isAuthenticated);
  }, [isAuthenticated, setAuth]);

  const refresh = useCallback(async () => {
    await mutate();
  }, [mutate]);

  useEffect(() => {
    setOn401FromOtherEndpoint(() => mutate());
    return () => setOn401FromOtherEndpoint(null);
  }, [mutate]);

  const login = useCallback(async (callbackUrl = "/dashboard") => {
    // After Google OAuth, NextAuth redirects to callbackUrl.
    // We point it directly at our /api/sync-backend route which exchanges
    // the id_token for backend session cookies, then redirects to callbackUrl.
    const syncUrl = `/api/sync-backend?then=${encodeURIComponent(callbackUrl)}`;
    await signIn("google", { callbackUrl: syncUrl });
  }, []);

  const logout = useCallback(async () => {
    setAuth(false);
    try {
      await auth.logout();
    } catch {
      // ignore backend errors
    } finally {
      await mutate(undefined, { revalidate: false });
      await signOut({ redirect: false });
      window.location.href = "/login";
    }
  }, [mutate, setAuth]);

  const value: AuthContextValue = {
    isAuthenticated,
    isLoading,
    loading: isLoading,
    isUnauthenticated,
    user,
    error: error ?? null,
    login,
    logout,
    refresh,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
