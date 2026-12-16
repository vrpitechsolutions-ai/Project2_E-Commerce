import type { AxiosInstance } from "axios";
import { toApiError } from "./apiError";

export function setupInterceptors(instance: AxiosInstance) {
  instance.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(toApiError(error)),
  );
}
