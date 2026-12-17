import { Navigate, createBrowserRouter } from "react-router-dom";
import PlaceholderPage from "../components/common/PlaceholderPage";
import { ForgotPasswordPage, LoginPage, RegisterPage } from "../features/auth";
import { ROUTES } from "../utils/constants";
import  DashboardPage  from "../features/dashboard/pages/DashboardPage";
export const router = createBrowserRouter([
  { path: ROUTES.login, element: <LoginPage /> },
  { path: ROUTES.register, element: <RegisterPage /> },
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
  { path: ROUTES.dashboard, element: <DashboardPage /> },


  // Please check with the Placeholders 
  { path: ROUTES.support, element: <PlaceholderPage title="Support" /> },
  { path: ROUTES.security, element: <PlaceholderPage title="Security" /> },
  { path: ROUTES.privacy, element: <PlaceholderPage title="Privacy Policy" /> },
  { path: ROUTES.terms, element: <PlaceholderPage title="Terms of Service" /> },
  { path: ROUTES.compliance, element: <PlaceholderPage title="Compliance Status" /> },
  { path: ROUTES.rbiDisclosure, element: <PlaceholderPage title="RBI Disclosure" /> },

  { path: "*", element: <Navigate to={ROUTES.login} replace /> },
]);
