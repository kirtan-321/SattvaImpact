import { create } from "zustand";

/**
 * Client-only auth state. Session/control state only — no API data.
 * SWR holds user data; this holds the authenticated flag for UI and 401 handling.
 */
interface AuthState {
  isAuthenticated: boolean;
  setAuth: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  setAuth: (value) => set({ isAuthenticated: value }),
}));
