import { create } from "zustand";

/**
 * Client-only workspace selection state. UI control only — no API data.
 * SWR holds workspace list and active workspace from API; this holds the user's selection id for UI (e.g. dropdown).
 */
interface WorkspaceState {
  /** User-selected workspace id (set when user switches). Do not hydrate from API. */
  activeWorkspaceId: string | null;
  setWorkspace: (id: string | null) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  activeWorkspaceId: null,
  setWorkspace: (id) => set({ activeWorkspaceId: id }),
}));
