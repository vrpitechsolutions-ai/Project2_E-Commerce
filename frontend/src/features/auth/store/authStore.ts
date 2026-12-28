import { create } from "zustand";
import type { AuthResponse } from "../services/authService";

type User = NonNullable<AuthResponse["user"]>;

const AUTH_STORAGE_KEY = "aura_auth_user";

function loadStoredUser(): User | null {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: loadStoredUser(),
  setUser: (user) => {
    try {
      if (user) {
        sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted contexts.
    }
    set({ user });
  },
}));
