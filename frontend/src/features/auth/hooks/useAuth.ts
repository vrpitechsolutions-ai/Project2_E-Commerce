import { useMutation } from "@tanstack/react-query";
import { authService } from "../services/authService";
import { useAuthStore } from "../store/authStore";

export function useAuth() {
  const setUser = useAuthStore((s) => s.setUser);

  const login = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      if (data.user) setUser(data.user);
    },
  });
  const register = useMutation({ mutationFn: authService.register });
  const forgotPassword = useMutation({ mutationFn: authService.forgotPassword });

  return { login, register, forgotPassword };
}
