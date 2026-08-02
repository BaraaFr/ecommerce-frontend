import { create } from "zustand";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  initialized: boolean;

  setSession: (
    accessToken: string,
    user: AuthUser,
  ) => void;

  clearSession: () => void;
  setInitialized: (value: boolean) => void;
}

export const useAuthStore =
  create<AuthState>((set) => ({
    accessToken: null,
    user: null,
    initialized: false,

    setSession: (accessToken, user) =>
      set({
        accessToken,
        user,
      }),

    clearSession: () =>
      set({
        accessToken: null,
        user: null,
      }),

    setInitialized: (initialized) =>
      set({
        initialized,
      }),
  }));