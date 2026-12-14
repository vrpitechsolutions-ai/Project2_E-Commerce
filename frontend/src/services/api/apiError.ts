import axios from "axios";
import type { FastApiErrorPayload } from "@/types/api.types";

export class ApiError extends Error {
  readonly status: number;
  readonly detail: unknown;

  constructor(message: string, status = 500, detail?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 500;
    const data = error.response?.data as FastApiErrorPayload | string | undefined;

    if (typeof data === "string" && data.trim()) {
      return new ApiError(data, status, data);
    }

    if (data && typeof data === "object") {
      if (typeof data.detail === "string") {
        return new ApiError(data.detail, status, data.detail);
      }
      if (Array.isArray(data.detail) && data.detail.length > 0) {
        const joined = data.detail
          .map((item) => {
            const loc = item.loc?.slice(-1)[0];
            return loc ? `${String(loc)}: ${item.msg}` : item.msg;
          })
          .join("; ");
        return new ApiError(joined, status, data.detail);
      }
      if (typeof data.message === "string") {
        return new ApiError(data.message, status, data);
      }
    }

    return new ApiError(
      error.message || `Request failed with status ${status}`,
      status,
      data
    );
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 500);
  }

  return new ApiError("An unexpected error occurred.", 500, error);
}
