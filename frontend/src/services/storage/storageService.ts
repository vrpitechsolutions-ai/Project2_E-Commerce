import { STORAGE_KEYS } from "@/utils/constants";
import type { TokenResponse, UserResponse } from "@/types/api.types";

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage errors
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export const storageService = {
  getAccessToken(): string | null {
    return safeGet(STORAGE_KEYS.ACCESS_TOKEN);
  },
  getRefreshToken(): string | null {
    return safeGet(STORAGE_KEYS.REFRESH_TOKEN);
  },
  setTokens(tokens: Pick<TokenResponse, "access_token" | "refresh_token">): void {
    safeSet(STORAGE_KEYS.ACCESS_TOKEN, tokens.access_token);
    safeSet(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh_token);
  },
  clearTokens(): void {
    safeRemove(STORAGE_KEYS.ACCESS_TOKEN);
    safeRemove(STORAGE_KEYS.REFRESH_TOKEN);
    safeRemove(STORAGE_KEYS.USER_CACHE);
  },
  getCachedUser(): UserResponse | null {
    const raw = safeGet(STORAGE_KEYS.USER_CACHE);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserResponse;
    } catch {
      return null;
    }
  },
  setCachedUser(user: UserResponse | null): void {
    if (!user) {
      safeRemove(STORAGE_KEYS.USER_CACHE);
      return;
    }
    safeSet(STORAGE_KEYS.USER_CACHE, JSON.stringify(user));
  },
};
