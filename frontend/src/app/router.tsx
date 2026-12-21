import { Navigate, createBrowserRouter } from "react-router-dom";
import PlaceholderPage from "../components/common/PlaceholderPage";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { ForgotPasswordPage, LoginPage, RegisterPage } from "../features/auth";
import { DashboardPage, EliteClub } from "../features/dashboard";
import { ROUTES } from "../utils/constants";

export const router = createBrowserRouter([
  { path: ROUTES.login, element: <LoginPage /> },
  { path: ROUTES.register, element: <RegisterPage /> },
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },

  {
    path: ROUTES.dashboard,
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "treasury", element: null },
      { path: "transfers", element: null },
      { path: "cards", element: null },
      { path: "investments", element: null },
      { path: "invoicing", element: null },
      { path: "analytics", element: null },
      { path: "compliance", element: null },
      { path: "settings", element: null },
    ],
  },

  // Please check with the Placeholders 
  { path: ROUTES.support, element: <PlaceholderPage title="Support" /> },
  { path: ROUTES.security, element: <PlaceholderPage title="Security" /> },
  { path: ROUTES.privacy, element: <PlaceholderPage title="Privacy Policy" /> },
  { path: ROUTES.terms, element: <PlaceholderPage title="Terms of Service" /> },
  { path: ROUTES.compliance, element: <PlaceholderPage title="Compliance Status" /> },
  { path: ROUTES.rbiDisclosure, element: <PlaceholderPage title="RBI Disclosure" /> },
  { path: ROUTES.eliteClub, element: <EliteClub /> },

  { path: "*", element: <Navigate to={ROUTES.login} replace /> },
]);
