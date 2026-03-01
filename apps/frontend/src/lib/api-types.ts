/**
 * Standard API error response from backend (global exception filter).
 */
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "success" in value &&
    (value as ApiErrorResponse).success === false &&
    "error" in value &&
    typeof (value as ApiErrorResponse).error === "object" &&
    "message" in (value as ApiErrorResponse).error
  );
}

/** Get a single display message from API error or fallback. */
export function getApiErrorMessage(err: unknown, fallback = "Request failed"): string {
  if (isApiErrorResponse(err)) return err.error.message;
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null && "message" in err && typeof (err as { message: unknown }).message === "string") {
    return (err as { message: string }).message;
  }
  return fallback;
}
