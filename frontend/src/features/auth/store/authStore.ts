import { create } from "zustand";
import type { AuthResponse } from "../services/authService";

type User = NonNullable<AuthResponse["user"]>;

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
