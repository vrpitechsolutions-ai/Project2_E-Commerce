import { create } from "zustand";

const SESSION_KEY = "aura_auth_user";

export type AuthUser = Record<string, any>;

function readSessionUser(): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function writeSessionUser(user: AuthUser | null) {
  try {
    if (user) sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage unavailable: keep the session in memory only */
  }
}

type AuthState = {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  // Restore the saved user on load so a full page refresh doesn't log you out
  user: readSessionUser(),

  setUser: (user) => {
    writeSessionUser(user);
    set({ user });
  },
}));