import { create } from "zustand";

/**
 * Client-only UI state. Sidebar, modals, etc. No server data.
 */
interface UIState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  /** Which modal is open (id or null). Extend with more specific modal state if needed. */
  openModalId: string | null;
  setOpenModal: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  openModalId: null,
  setOpenModal: (id) => set({ openModalId: id }),
}));
