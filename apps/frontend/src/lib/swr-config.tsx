"use client";

import { type ReactNode } from "react";
import { SWRConfig } from "swr";
import { fetcher } from "@/lib/fetcher";
import { showApiError } from "@/lib/api-error-handler";
import { getApiErrorMessage } from "@/lib/api-types";
import { AuthRevalidateError } from "@/lib/api";

const SWR_OPTIONS = {
  fetcher,
  revalidateOnFocus: true,
  revalidateOnReconnect: true,
  dedupingInterval: 2000,
  errorRetryCount: 2,
  onError: (error: Error) => {
    if (error instanceof AuthRevalidateError) return;
    showApiError(getApiErrorMessage(error));
  },
};

export function SWRConfigProvider({ children }: { children: ReactNode }) {
  return <SWRConfig value={SWR_OPTIONS}>{children}</SWRConfig>;
}
