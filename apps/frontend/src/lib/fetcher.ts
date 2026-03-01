import { apiUrl, handle401, AuthRevalidateError } from "./api";
import { isApiErrorResponse } from "@/lib/api-types";

const credentialsOpts: RequestInit = {
  credentials: "include",
  headers: { "Content-Type": "application/json" },
};

async function parseErrorResponse(res: Response): Promise<{ message: string }> {
  const raw = await res.json().catch(() => ({}));
  if (isApiErrorResponse(raw)) {
    return { message: raw.error.message };
  }
  const message = (raw as { message?: string }).message ?? raw.error?.message ?? res.statusText;
  return { message: typeof message === "string" ? message : "Request failed" };
}

/**
 * Global SWR fetcher: GET with credentials, JSON response.
 * 401: auth clear + redirect. Other errors: throw (toast shown by SWR onError).
 */
export async function fetcher<T = unknown>(url: string): Promise<T> {
  const fullUrl = apiUrl(url);
  const res = await fetch(fullUrl, {
    ...credentialsOpts,
    method: "GET",
  });

  if (res.status === 401) {
    handle401(url);
    const { message } = await parseErrorResponse(res);
    throw url.includes("/auth/me") ? new Error(message) : new AuthRevalidateError(message);
  }

  if (!res.ok) {
    const { message } = await parseErrorResponse(res);
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}
