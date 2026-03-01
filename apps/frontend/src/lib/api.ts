import { signOut } from "next-auth/react";
import { useAuthStore } from "@/stores/auth.store";
import { showApiError, getOn401FromOtherEndpoint } from "@/lib/api-error-handler";
import { getApiErrorMessage, isApiErrorResponse } from "@/lib/api-types";

/** Thrown when a non–auth/me request returns 401; used so we don't show "Authentication required" toast. */
export class AuthRevalidateError extends Error {
  override name = "AuthRevalidateError";
}

const API_BASE = (() => {
  const raw = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const trimmed = raw.replace(/\/$/, "");
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  return `http://${trimmed}`;
})();

const defaultHeaders: HeadersInit = {
  "Content-Type": "application/json",
};

const LOGIN_PATH = "/login";

/** Paths that must never be used as callbackUrl (would cause redirect loops). */
const AUTH_PATHS = ["/login", "/signup"];

/** Callback URL for login redirect: current path if safe, else /dashboard. */
export function getSafeCallbackUrl(): string {
  if (typeof window === "undefined") return "/dashboard";
  const path = window.location.pathname + window.location.search;
  const isAuthPath = AUTH_PATHS.some((p) => path === p || path.startsWith(p + "?"));
  return isAuthPath ? "/dashboard" : path;
}

/** Build full URL for API path. */
export function apiUrl(path: string): string {
  return path.startsWith("http") ? path : `${API_BASE}${path}`;
}

/**
 * On 401: only full logout + redirect when the failed request was /auth/me (session check).
 * Other 401s trigger session revalidation so we don't log out on tab switch.
 * Exported for use by the SWR fetcher.
 */
export function handle401(requestPath: string): void {
  if (typeof window === "undefined") return;
  const currentPath = window.location.pathname;
  if (AUTH_PATHS.some((p) => currentPath === p || currentPath.startsWith(p + "?"))) return;

  const isAuthMe = requestPath.includes("/auth/me");
  useAuthStore.getState().setAuth(false);

  if (isAuthMe) {
    signOut({ redirect: false }).then(() => {
      const callbackUrl = getSafeCallbackUrl();
      window.location.href = `${LOGIN_PATH}?callbackUrl=${encodeURIComponent(callbackUrl)}`;
    });
  } else {
    getOn401FromOtherEndpoint()?.();
  }
}

async function parseErrorResponse(res: Response): Promise<{ message: string; details?: unknown }> {
  const raw = await res.json().catch(() => ({}));
  if (isApiErrorResponse(raw)) {
    return { message: raw.error.message, details: raw.error.details };
  }
  const message = (raw as { message?: string }).message ?? raw.error?.message ?? res.statusText;
  return { message: typeof message === "string" ? message : "Request failed" };
}

type RequestInitWithCredentials = RequestInit & { credentials?: "include" };

/**
 * Centralized API client: credentials included, JSON body, standard error parsing.
 * Shows toast for all non-401 errors; 401 triggers auth clear + redirect.
 */
export async function api<T>(
  path: string,
  options: RequestInitWithCredentials = {}
): Promise<T> {
  const url = apiUrl(path);
  const body =
    options.body !== undefined && typeof options.body === "object" && !(options.body instanceof FormData)
      ? JSON.stringify(options.body)
      : options.body;
  const res = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
    ...(body !== undefined && { body }),
  });
  if (res.status === 401) {
    handle401(path);
    const { message } = await parseErrorResponse(res);
    throw path.includes("/auth/me") ? new Error(message) : new AuthRevalidateError(message);
  }
  if (!res.ok) {
    const { message, details } = await parseErrorResponse(res);
    showApiError(message, details);
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const auth = {
  google: (idToken: string) =>
    api<{ user: UserDto; expiresIn: number }>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    }),
  logout: () => api<{ success: boolean }>("/auth/logout", { method: "POST" }),
  refresh: () => api<{ expiresIn: number }>("/auth/refresh", { method: "POST" }),
  me: () => api<UserDto>("/auth/me", { method: "GET" }),
};

export const workspaces = {
  list: () => api<WorkspaceDto[]>("/workspaces"),
  active: () => api<WorkspaceDto | null>("/workspaces/active"),
  create: (body: { name: string; region: string }) =>
    api<WorkspaceDto>("/workspaces", { method: "POST", body: JSON.stringify(body) }),
  switch: (workspaceId: string) =>
    api<{ success: boolean; workspaceId: string }>("/workspaces/switch", {
      method: "POST",
      body: JSON.stringify({ workspaceId }),
    }),
};

export const invitations = {
  getByToken: (token: string) =>
    api<{ valid: boolean; email?: string; workspace?: { id: string; name: string }; role?: { id: string; name: string } }>(
      `/invitations/by-token/${encodeURIComponent(token)}`
    ),
  accept: (token: string) =>
    api<{ success: boolean; workspaceId: string }>("/invitations/accept", {
      method: "POST",
      body: JSON.stringify({ token }),
    }),
  decline: (token: string) =>
    api<{ success: boolean }>("/invitations/decline", {
      method: "POST",
      body: JSON.stringify({ token }),
    }),
  list: () => api<InvitationRow[]>("/invitations"),
  create: (body: { email: string; roleId: string }) =>
    api<InvitationRow>("/invitations", { method: "POST", body: JSON.stringify(body) }),
  revoke: (id: string) =>
    api<{ success: boolean }>(`/invitations/${id}/revoke`, { method: "POST" }),
};

export const roles = {
  list: () => api<RoleDto[]>("/roles"),
  get: (id: string) => api<RoleDetailDto>("/roles/" + id),
  listPermissions: () => api<PermissionDto[]>("/roles/permissions"),
};

export const workspaceMembers = {
  list: () => api<WorkspaceMemberRow[]>("/workspace-members"),
  updateRole: (memberId: string, roleId: string) =>
    api<{ success: boolean }>(`/workspace-members/${memberId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ roleId }),
    }),
  remove: (memberId: string) =>
    api<{ success: boolean }>(`/workspace-members/${memberId}`, { method: "DELETE" }),
};

export type ClientTypeDto = "INDIVIDUAL" | "CHILD" | "COUPLE" | "FAMILY";

export interface ClientDto {
  id: string;
  type: ClientTypeDto;
  parentId: string | null;
  workspaceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientDetailDto extends ClientDto {
  parent: { id: string } | null;
  children: { id: string }[];
}

export const clients = {
  list: () => api<ClientDto[]>("/clients"),
  get: (id: string) => api<ClientDetailDto>(`/clients/${id}`),
  create: (body: { type: ClientTypeDto; parentId?: string | null }) =>
    api<ClientDto>("/clients", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: { type?: ClientTypeDto; parentId?: string | null }) =>
    api<ClientDto>(`/clients/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  remove: (id: string) =>
    api<{ success: boolean }>(`/clients/${id}`, { method: "DELETE" }),
};

export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceDto {
  id: string;
  name: string;
  region: string;
  createdAt: string;
  updatedAt: string;
}

export interface RoleDto {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface PermissionDto {
  id: string;
  name: string;
  slug: string;
  group: string;
  description: string | null;
}

export interface RoleDetailDto extends RoleDto {
  permissions: { id: string; slug: string; name: string }[];
}

export interface InvitationRow {
  id: string;
  email: string;
  roleId: string;
  role: { id: string; name: string } | null;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface WorkspaceMemberRow {
  id: string;
  userId: string;
  roleId: string;
  owner: boolean;
  createdAt: string;
  user: { id: string; email: string; firstName: string; lastName: string } | null;
  role: { id: string; name: string; slug: string } | null;
}
