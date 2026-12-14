import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { env } from "@/config/env";
import { API_ENDPOINTS } from "@/services/api/apiEndpoints";
import { normalizeApiError } from "@/services/api/apiError";
import { storageService } from "@/services/storage/storageService";
import type { TokenResponse } from "@/types/api.types";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

type AuthFailureListener = () => void;
let onAuthFailure: AuthFailureListener | null = null;

export function registerAuthFailureListener(listener: AuthFailureListener): void {
  onAuthFailure = listener;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = storageService.getRefreshToken();
  if (!refreshToken) {
    return null;
  }

  try {
    const response = await axios.post<TokenResponse>(
      `${env.apiUrl}${API_ENDPOINTS.AUTH.REFRESH}`,
      { refresh_token: refreshToken },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 15000,
      }
    );
    storageService.setTokens(response.data);
    return response.data.access_token;
  } catch {
    storageService.clearTokens();
    onAuthFailure?.();
    return null;
  }
}

const AUTH_EXEMPT_PATHS = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REGISTER,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.OTP_REQUEST,
  API_ENDPOINTS.AUTH.OTP_VERIFY,
  API_ENDPOINTS.AUTH.PASSWORD_RESET_REQUEST,
  API_ENDPOINTS.AUTH.PASSWORD_RESET_CONFIRM,
  API_ENDPOINTS.AUTH.SSO,
];

export function attachInterceptors(instance: AxiosInstance): void {
  instance.interceptors.request.use(
    (config) => {
      const token = storageService.getAccessToken();
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(normalizeApiError(error))
  );

  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as RetryableRequestConfig | undefined;
      const status = error.response?.status;
      const requestUrl = originalRequest?.url ?? "";
      const isAuthExempt = AUTH_EXEMPT_PATHS.some((path) => requestUrl.includes(path));

      if (
        status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !isAuthExempt
      ) {
        originalRequest._retry = true;
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }
        const nextToken = await refreshPromise;
        if (nextToken) {
          originalRequest.headers.Authorization = `Bearer ${nextToken}`;
          return instance(originalRequest);
        }
      }

      if (status === 401 && !isAuthExempt) {
        storageService.clearTokens();
        onAuthFailure?.();
      }

      return Promise.reject(normalizeApiError(error));
    }
  );
}
