
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";
import { useAuthStore } from "../store/authStore";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  return user ? <>{children}</> : <Navigate to={ROUTES.login} replace />;
export default function ProtectedRoute({
  children,
}: {
  children: ReactNode;
}) {
  const user = useAuthStore((state) => state.user);

  console.log("PROTECTED ROUTE CHECK:", {
    user,
    sessionUser: sessionStorage.getItem("aura_auth_user"),
    currentPath: window.location.pathname,
  });

  if (!user) {
    return <Navigate to={ROUTES.login} replace />;
  }

  return <>{children}</>;
}
