/**
 * Centralized API error reporting. Set by the app provider; used by API client and SWR.
 * Do not duplicate error-to-toast logic in components.
 */

let handler: ((message: string, details?: unknown) => void) | null = null;

/** Called when a non–auth/me request returns 401; AuthContext uses this to revalidate session. */
let on401FromOtherEndpoint: (() => void) | null = null;

export function setOn401FromOtherEndpoint(cb: (() => void) | null): void {
  on401FromOtherEndpoint = cb;
}

export function getOn401FromOtherEndpoint(): (() => void) | null {
  return on401FromOtherEndpoint;
}

const NO_ACTIVE_WORKSPACE_MSG = "No active workspace selected";
const ACCESS_DENIED_WORKSPACE_MSG = "Access denied to this workspace";
const DEDUPE_WINDOW_MS = 5000;
let lastNoWorkspaceToastAt = 0;

/** When set, 403 workspace errors trigger this instead of showing a toast (auto-recover by switching workspace). */
let workspaceRecoveryCallback: (() => void) | null = null;

export function setWorkspaceRecoveryCallback(cb: (() => void) | null): void {
  workspaceRecoveryCallback = cb;
}

const AUTH_PATHS = ["/login", "/signup", "/invitation", "/auth/callback"];

/** Auth-related messages we never show as toasts (handled by redirects or inline UI). */
const AUTH_ERROR_PATTERNS = [
  /unauthorized/i,
  /authentication required/i,
  /invalid credentials/i,
  /invalid google token/i,
  /session expired/i,
  /not authenticated/i,
];

function isAuthPage(): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  return AUTH_PATHS.some((p) => path === p || path.startsWith(p + "?"));
}

function isAuthErrorMessage(message: string): boolean {
  return AUTH_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

export function setApiErrorHandler(h: ((message: string, details?: unknown) => void) | null): void {
  handler = h;
}

export function showApiError(message: string, details?: unknown): void {
  if (typeof window === "undefined") return;
  if (isAuthPage()) return;
  if (isAuthErrorMessage(message)) return;

  const isWorkspaceAccessError =
    message === NO_ACTIVE_WORKSPACE_MSG || message === ACCESS_DENIED_WORKSPACE_MSG;
  if (isWorkspaceAccessError && workspaceRecoveryCallback) {
    workspaceRecoveryCallback();
    return;
  }

  if (message === NO_ACTIVE_WORKSPACE_MSG) {
    const now = Date.now();
    if (now - lastNoWorkspaceToastAt < DEDUPE_WINDOW_MS) return;
    lastNoWorkspaceToastAt = now;
  }
  if (handler) handler(message, details);
}
