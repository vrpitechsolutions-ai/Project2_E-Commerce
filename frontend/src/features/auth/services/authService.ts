import { API_ENDPOINTS } from "@/services/api/apiEndpoints";
import { axiosInstance } from "@/services/api/axiosInstance";
import type { TokenResponse, UserResponse } from "@/types/api.types";
import type {
  LoginFormValues,
  OtpRequestValues,
  OtpVerifyValues,
  PasswordResetConfirmValues,
} from "@/features/auth/schemas/authSchema";

export interface OtpRequestResponse {
  message: string;
  dev_otp: string | null;
}

export interface SsoLoginPayload {
  provider: "google" | "apple";
  email: string;
  full_name: string;
}

export const authService = {
  async login(payload: LoginFormValues): Promise<TokenResponse> {
    const { data } = await axiosInstance.post<TokenResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      payload
    );
    return data;
  },

  async requestOtp(payload: OtpRequestValues): Promise<OtpRequestResponse> {
    const { data } = await axiosInstance.post<OtpRequestResponse>(
      API_ENDPOINTS.AUTH.OTP_REQUEST,
      payload
    );
    return data;
  },

  async verifyOtp(payload: OtpVerifyValues): Promise<TokenResponse> {
    const { data } = await axiosInstance.post<TokenResponse>(
      API_ENDPOINTS.AUTH.OTP_VERIFY,
      payload
    );
    return data;
  },

  async requestPasswordReset(payload: OtpRequestValues): Promise<OtpRequestResponse> {
    const { data } = await axiosInstance.post<OtpRequestResponse>(
      API_ENDPOINTS.AUTH.PASSWORD_RESET_REQUEST,
      payload
    );
    return data;
  },

  async confirmPasswordReset(
    payload: PasswordResetConfirmValues
  ): Promise<{ status: string }> {
    const { data } = await axiosInstance.post<{ status: string }>(
      API_ENDPOINTS.AUTH.PASSWORD_RESET_CONFIRM,
      payload
    );
    return data;
  },

  async ssoLogin(payload: SsoLoginPayload): Promise<TokenResponse> {
    const { data } = await axiosInstance.post<TokenResponse>(
      API_ENDPOINTS.AUTH.SSO,
      payload
    );
    return data;
  },

  async getMe(): Promise<UserResponse> {
    const { data } = await axiosInstance.get<UserResponse>(API_ENDPOINTS.AUTH.ME);
    return data;
  },
};
