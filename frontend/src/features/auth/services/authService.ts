import { axiosInstance } from "../../../services/api/axiosInstance";
import { API } from "../../../services/api/apiEndpoints";
import type { Identifier } from "../../../types/common.types";

export type LoginPayload = Identifier & { password: string };
export type RegisterPayload = Identifier & { name: string; password: string };
export type ForgotPasswordPayload = Identifier;

export interface AuthResponse {
  user?: { id: string; name: string };
}

export const authService = {
  login: (payload: LoginPayload) =>
    axiosInstance.post<AuthResponse>(API.auth.login, payload).then((r) => r.data),
  register: (payload: RegisterPayload) =>
    axiosInstance.post<AuthResponse>(API.auth.register, payload).then((r) => r.data),
  forgotPassword: (payload: ForgotPasswordPayload) =>
    axiosInstance.post<void>(API.auth.forgotPassword, payload).then((r) => r.data),
};
