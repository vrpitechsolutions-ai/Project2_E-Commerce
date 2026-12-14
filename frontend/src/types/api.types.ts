export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string;
}

export interface UserResponse {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: "user" | "support" | "admin" | string;
  kyc_status: "pending" | "verified" | "rejected" | string;
  referral_code: string | null;
}

export interface FastApiValidationItem {
  loc?: Array<string | number>;
  msg: string;
  type?: string;
}

export interface FastApiErrorPayload {
  detail?: string | FastApiValidationItem[];
  message?: string;
}
