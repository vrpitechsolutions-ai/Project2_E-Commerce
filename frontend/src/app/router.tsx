import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "@/features/auth";
import { ROUTES } from "@/utils/constants";

export const router = createBrowserRouter([
  { path: ROUTES.LOGIN, element: <LoginPage /> },
  { path: "*", element: <Navigate to={ROUTES.LOGIN} replace /> },
]);
