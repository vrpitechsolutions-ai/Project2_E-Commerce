import { type ReactNode, useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/app/queryClient";
import { registerAuthFailureListener } from "@/services/api/interceptors";
import { useAuthStore } from "@/features/auth/store/authStore";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    registerAuthFailureListener(() => {
      clearSession();
    });
  }, [clearSession]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
