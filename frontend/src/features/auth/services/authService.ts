import { axiosInstance } from "../../../services/api/axiosInstance";
import { API } from "../../../services/api/apiEndpoints";
import type { Identifier } from "../../../types/common.types";

export type LoginPayload = Identifier & { password: string };
export type RegisterPayload = Identifier & { name: string; password: string };
export type ForgotPasswordPayload = Identifier;

export interface AuthResponse {
  message?: string;
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  user?: { id: string; name: string };
}

function buildIdentifierBody(payload: Identifier): { email?: string; phone?: string } {
  if (payload.type === "email") return { email: payload.email };
  return { phone: `${payload.countryCode}${payload.phone}` };
}

export const authService = {
  login: (payload: LoginPayload) =>
    axiosInstance
      .post<AuthResponse>(API.auth.login, {
        ...buildIdentifierBody(payload),
        password: payload.password,
      })
      .then((r) => r.data),
  register: (payload: RegisterPayload) =>
    axiosInstance
      .post<AuthResponse>(API.auth.register, {
        full_name: payload.name,
        ...buildIdentifierBody(payload),
        password: payload.password,
      })
      .then((r) => r.data),
  forgotPassword: (payload: ForgotPasswordPayload) =>
    axiosInstance
      .post<void>(API.auth.forgotPassword, buildIdentifierBody(payload))
      .then((r) => r.data),
};
