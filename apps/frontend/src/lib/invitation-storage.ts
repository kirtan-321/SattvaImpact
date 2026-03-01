/**
 * Persist invitation token across the OAuth redirect so User B can land on
 * /invitation?token=xxx after signup even if the callbackUrl "then" param is lost.
 */
const KEY = "sattva_invitation_token";

export function getPendingInvitationToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(KEY);
}

export function setPendingInvitationToken(token: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(KEY, token);
}

export function clearPendingInvitationToken(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(KEY);
}
