import { useMutation } from "@tanstack/react-query";
import { authService, type AuthResponse } from "../services/authService";
import { useAuthStore } from "../store/authStore";

function persistSession(data: AuthResponse) {
  if (data.access_token) localStorage.setItem("access_token", data.access_token);
  if (data.refresh_token) localStorage.setItem("refresh_token", data.refresh_token);
}

export function useAuth() {
  const setUser = useAuthStore((s) => s.setUser);

  const login = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      persistSession(data);
      if (data.user) setUser(data.user);
    },
  });
  const register = useMutation({
    mutationFn: authService.register,
    onSuccess: (data) => {
      persistSession(data);
      if (data.user) setUser(data.user);
    },
  });
  const forgotPassword = useMutation({ mutationFn: authService.forgotPassword });

  return { login, register, forgotPassword };
}
