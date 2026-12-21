import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";
import { useAuthStore } from "../store/authStore";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const hasToken = Boolean(localStorage.getItem("access_token"));
  return user || hasToken ? <>{children}</> : <Navigate to={ROUTES.login} replace />;
}
