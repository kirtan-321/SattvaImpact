"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import useSWR, { useSWRConfig } from "swr";
import { workspaces, type WorkspaceDto } from "@/lib/api";
import { fetcher } from "@/lib/fetcher";
import { useWorkspaceStore } from "@/stores/workspace.store";
import { useAuth } from "@/contexts/auth-context";
import { setWorkspaceRecoveryCallback } from "@/lib/api-error-handler";

const WORKSPACES_KEY = "/workspaces";
const WORKSPACES_ACTIVE_KEY = "/workspaces/active";

/** SWR keys that depend on the active workspace (cookie). Invalidate when switching. */
const WORKSPACE_SCOPED_KEYS = [
  "/invitations",
  "/workspace-members",
  "/roles",
];

interface WorkspaceContextValue {
  /** From SWR — do not store in Zustand. */
  workspaces: WorkspaceDto[];
  /** From SWR — do not store in Zustand. */
  activeWorkspace: WorkspaceDto | null;
  /** Resolved from SWR active or first in list. */
  activeWorkspaceId: string | null;
  loading: boolean;
  setActiveWorkspaceId: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { mutate: globalMutate } = useSWRConfig();
  const { activeWorkspaceId: selectedId, setWorkspace: setWorkspaceStore } = useWorkspaceStore();
  const [cookieEnsured, setCookieEnsured] = useState(false);

  const workspacesKey = isAuthenticated ? WORKSPACES_KEY : null;
  const { data: list = [], isLoading: listLoading } = useSWR<WorkspaceDto[]>(
    workspacesKey,
    fetcher,
    { revalidateOnFocus: true }
  );

  // Fetch active workspace using current cookie so reload keeps the last-selected workspace
  const activeKey = list.length > 0 ? WORKSPACES_ACTIVE_KEY : null;
  const { data: active = null, isLoading: activeLoading, error: activeError, mutate: mutateActive } = useSWR<
    WorkspaceDto | null
  >(activeKey, fetcher, {
    revalidateOnFocus: true,
  });

  const loading = listLoading || activeLoading;

  const activeInList = useMemo(
    () => (active && list.some((w) => w.id === active.id) ? active : null),
    [active, list]
  );

  const switchToFirstWorkspace = useCallback(() => {
    if (list.length === 0) return;
    setWorkspaceStore(list[0]!.id);
    workspaces
      .switch(list[0]!.id)
      .then(() => {
        void Promise.all([
          mutateActive(),
          globalMutate(WORKSPACES_ACTIVE_KEY),
          ...WORKSPACE_SCOPED_KEYS.map((key) => globalMutate(key)),
        ]);
      })
      .catch(() => {});
  }, [list, globalMutate, mutateActive, setWorkspaceStore]);

  // When any request returns 403 "Access denied to this workspace", recover by switching to first workspace
  useEffect(() => {
    setWorkspaceRecoveryCallback(() => switchToFirstWorkspace());
    return () => setWorkspaceRecoveryCallback(null);
  }, [switchToFirstWorkspace]);

  // Only set cookie to list[0] when backend returns no active workspace (403), e.g. first visit
  useEffect(() => {
    if (list.length === 0 || cookieEnsured || activeLoading || active != null || !activeError) return;
    let cancelled = false;
    workspaces
      .switch(list[0]!.id)
      .then(() => {
        if (!cancelled) {
          setCookieEnsured(true);
          void mutateActive();
        }
      })
      .catch(() => {
        if (!cancelled) setCookieEnsured(true);
      });
    return () => {
      cancelled = true;
    };
  }, [list, cookieEnsured, activeLoading, active, activeError, mutateActive]);

  const refresh = useCallback(async () => {
    await Promise.all([
      globalMutate(WORKSPACES_KEY),
      globalMutate(WORKSPACES_ACTIVE_KEY),
    ]);
  }, [globalMutate]);

  const setActiveWorkspaceId = useCallback(
    async (id: string) => {
      setWorkspaceStore(id);
      await workspaces.switch(id);
      await Promise.all([
        globalMutate(WORKSPACES_ACTIVE_KEY),
        ...WORKSPACE_SCOPED_KEYS.map((key) => globalMutate(key)),
      ]);
    },
    [globalMutate, setWorkspaceStore]
  );

  const resolvedActiveId = activeInList?.id ?? list[0]?.id ?? null;

  const value: WorkspaceContextValue = {
    workspaces: list,
    activeWorkspace: activeInList ?? (list[0] ?? null),
    activeWorkspaceId: selectedId ?? resolvedActiveId,
    loading,
    setActiveWorkspaceId,
    refresh,
  };

  return (
    <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
