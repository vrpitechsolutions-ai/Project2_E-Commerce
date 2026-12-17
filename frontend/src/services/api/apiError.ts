import axios from "axios";
import type { ApiErrorBody } from "../../types/api.types";

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function toApiError(err: unknown): ApiError {
  if (axios.isAxiosError<ApiErrorBody>(err)) {
    if (!err.response) return new ApiError("Cannot reach the server. Please try again.");
    return new ApiError(
      err.response.data?.message ?? "Something went wrong. Please try again.",
      err.response.status,
    );
  }
  return new ApiError("Something went wrong. Please try again.");
}
