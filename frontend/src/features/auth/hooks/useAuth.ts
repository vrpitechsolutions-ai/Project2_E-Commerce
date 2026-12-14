import { useMutation, useQuery } from "@tanstack/react-query";
import type {
  LoginFormValues,
  OtpRequestValues,
  OtpVerifyValues,
  PasswordResetConfirmValues,
} from "@/features/auth/schemas/authSchema";
import { authService, type SsoLoginPayload } from "@/features/auth/services/authService";
import { useAuthStore } from "@/features/auth/store/authStore";
import type { TokenResponse } from "@/types/api.types";

export function useCurrentUser() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const user = await authService.getMe();
      setUser(user);
      return user;
    },
    enabled: isAuthenticated,
  });
}

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setSession = useAuthStore((s) => s.setSession);
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);

  async function completeSession(tokens: TokenResponse) {
    setSession(tokens);
    try {
      const me = await authService.getMe();
      setUser(me);
    } catch {
      // session token is valid; user profile will be hydrated lazily
    }
  }

  const loginMutation = useMutation({
    mutationFn: (values: LoginFormValues) => authService.login(values),
    onSuccess: completeSession,
  });

  const otpRequestMutation = useMutation({
    mutationFn: (values: OtpRequestValues) => authService.requestOtp(values),
  });

  const otpVerifyMutation = useMutation({
    mutationFn: (values: OtpVerifyValues) => authService.verifyOtp(values),
    onSuccess: completeSession,
  });

  const passwordResetRequestMutation = useMutation({
    mutationFn: (values: OtpRequestValues) => authService.requestPasswordReset(values),
  });

  const passwordResetConfirmMutation = useMutation({
    mutationFn: (values: PasswordResetConfirmValues) =>
      authService.confirmPasswordReset(values),
  });

  const ssoMutation = useMutation({
    mutationFn: (payload: SsoLoginPayload) => authService.ssoLogin(payload),
    onSuccess: completeSession,
  });

  function logout() {
    clearSession();
  }

  return {
    user,
    isAuthenticated,
    logout,
    loginMutation,
    otpRequestMutation,
    otpVerifyMutation,
    passwordResetRequestMutation,
    passwordResetConfirmMutation,
    ssoMutation,
  };
}
