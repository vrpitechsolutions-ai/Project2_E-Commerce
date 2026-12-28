import { Navigate, createBrowserRouter } from "react-router-dom";
import PlaceholderPage from "../components/common/PlaceholderPage";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { ForgotPasswordPage, LoginPage, ProtectedRoute, RegisterPage } from "../features/auth";
import { DashboardPage, SectionPlaceholder } from "../features/dashboard";
import { ROUTES } from "../utils/constants";
import CompliancePage from "../features/compliance/pages/CompliancePage";
import { SettingsPage } from "../features/settings";

// Sections linked from the sidebar that don't have a page yet.
const dashboardSections = [
  { path: "treasury", title: "Treasury" },
  { path: "transfers", title: "Transfers" },
  { path: "cards", title: "Cards" },
  { path: "investments", title: "Investments" },
  { path: "invoicing", title: "Invoicing" },
  { path: "analytics", title: "Analytics" },
  
];

export const router = createBrowserRouter([
  { path: ROUTES.login, element: <LoginPage /> },
  { path: ROUTES.register, element: <RegisterPage /> },
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },

  {
    path: ROUTES.dashboard,
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "compliance", element: <CompliancePage /> },
      { path: "settings", element: <SettingsPage /> },
      ...dashboardSections.map(({ path, title }) => ({
        path,
        element: <SectionPlaceholder title={title} />,
      })),
    ],
  },

  // Placeholder pages for header and footer links
  { path: ROUTES.support, element: <PlaceholderPage title="Support" /> },
  { path: ROUTES.security, element: <PlaceholderPage title="Security" /> },
  { path: ROUTES.privacy, element: <PlaceholderPage title="Privacy Policy" /> },
  { path: ROUTES.terms, element: <PlaceholderPage title="Terms of Service" /> },
  { path: ROUTES.compliance, element: <PlaceholderPage title="Compliance Status" /> },
  { path: ROUTES.rbiDisclosure, element: <PlaceholderPage title="RBI Disclosure" /> },

  { path: "*", element: <Navigate to={ROUTES.login} replace /> },
]);