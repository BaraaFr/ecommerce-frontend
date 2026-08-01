import { create } from 'zustand';
import { getAuthUser } from "../lib/auth"
import { persist, createJSONStorage } from 'zustand/middleware';
type AuthState = {
  user: any;
  initializeUser: () => void;
  setUser: (u: any) => void;
  clearUser: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    ((set) => ({
      user: null,

      initializeUser: () => {
        const user = getAuthUser();
        set({ user });
      },

      setUser: (u) => set({ user: u }),
      clearUser: () => set({ user: null }),
    })),
    {
      name: "auth-user",
      storage: createJSONStorage(() => localStorage)
    }
  )
);

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'auth-user') {
      useAuthStore.persist.rehydrate();
    }
  });
}