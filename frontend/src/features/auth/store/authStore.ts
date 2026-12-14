import { create } from "zustand";
import { storageService } from "@/services/storage/storageService";
import type { TokenResponse, UserResponse } from "@/types/api.types";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserResponse | null;
  isAuthenticated: boolean;
  setSession: (tokens: TokenResponse, user?: UserResponse | null) => void;
  setUser: (user: UserResponse | null) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: storageService.getAccessToken(),
  refreshToken: storageService.getRefreshToken(),
  user: storageService.getCachedUser(),
  isAuthenticated: Boolean(storageService.getAccessToken()),
  setSession: (tokens, user = null) => {
    storageService.setTokens(tokens);
    if (user) {
      storageService.setCachedUser(user);
    }
    set((state) => ({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      user: user ?? state.user,
      isAuthenticated: true,
    }));
  },
  setUser: (user) => {
    storageService.setCachedUser(user);
    set({ user });
  },
  clearSession: () => {
    storageService.clearTokens();
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
    });
  },
}));
