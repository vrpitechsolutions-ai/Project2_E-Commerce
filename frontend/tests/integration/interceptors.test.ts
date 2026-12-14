import { AxiosError } from "axios";
import { describe, expect, it } from "vitest";
import { ApiError, normalizeApiError } from "@/services/api/apiError";
import { storageService } from "@/services/storage/storageService";

describe("API error & storage integration", () => {
  it("normalizes FastAPI string and validation array error details", () => {
    const stringErr = new AxiosError("Bad Request", "400", undefined, undefined, {
      status: 400,
      statusText: "Bad Request",
      headers: {},
      config: {} as never,
      data: { detail: "Invalid email or password." },
    });
    const normalized = normalizeApiError(stringErr);
    expect(normalized).toBeInstanceOf(ApiError);
    expect(normalized.status).toBe(400);
    expect(normalized.message).toBe("Invalid email or password.");

    const validationErr = new AxiosError("Unprocessable", "422", undefined, undefined, {
      status: 422,
      statusText: "Unprocessable Entity",
      headers: {},
      config: {} as never,
      data: {
        detail: [{ loc: ["body", "password"], msg: "String should have at least 8 characters" }],
      },
    });
    expect(normalizeApiError(validationErr).message).toContain("password");
  });

  it("persists and clears access/refresh tokens via storageService", () => {
    storageService.setTokens({ access_token: "a1", refresh_token: "r1" });
    expect(storageService.getAccessToken()).toBe("a1");
    expect(storageService.getRefreshToken()).toBe("r1");

    storageService.clearTokens();
    expect(storageService.getAccessToken()).toBeNull();
    expect(storageService.getRefreshToken()).toBeNull();
  });
});
