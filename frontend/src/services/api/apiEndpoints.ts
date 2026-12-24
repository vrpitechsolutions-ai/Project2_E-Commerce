export const API = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    forgotPassword: "/auth/forgot",
    me: "/auth/me",
  },
  dashboard: {
    summary: "/dashboard",
  },
} as const;
