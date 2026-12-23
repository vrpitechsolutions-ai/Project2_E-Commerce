import { Navigate, createBrowserRouter } from "react-router-dom";
import PlaceholderPage from "../components/common/PlaceholderPage";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { ForgotPasswordPage, LoginPage, ProtectedRoute, RegisterPage } from "../features/auth";
import { DashboardPage, SectionPlaceholder } from "../features/dashboard";
import { ReferralPage } from "../features/referrals";
import { ForgotPasswordPage, LoginPage, RegisterPage } from "../features/auth";
import { DashboardPage, SectionPlaceholder } from "../features/dashboard";
import { ProfilePage } from "../features/services";
import { ROUTES } from "../utils/constants";
import Terms from "../components/common/Terms";

const dashboardSections = [
  { path: "treasury", title: "Treasury" },
  { path: "transfers", title: "Transfers" },
  { path: "cards", title: "Cards" },
  { path: "investments", title: "Investments" },
  { path: "invoicing", title: "Invoicing" },
  { path: "analytics", title: "Analytics" },
  { path: "compliance", title: "Compliance" },
  { path: "settings", title: "Settings" },
];


// Sections linked from the sidebar that don't have a page yet.
const dashboardSections = [
  { path: "treasury", title: "Treasury" },
  { path: "transfers", title: "Transfers" },
  { path: "cards", title: "Cards" },
  { path: "investments", title: "Investments" },
  { path: "invoicing", title: "Invoicing" },
  { path: "analytics", title: "Analytics" },
  { path: "compliance", title: "Compliance" },
  { path: "settings", title: "Settings" },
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
      { path: "referrals", element: <ReferralPage /> },
    element: <DashboardLayout />,
    children: [
      { path: ROUTES.services, element: <ProfilePage /> },
      { path: ROUTES.profile, element: <ProfilePage /> },
    ],
  },

  {
    path: ROUTES.dashboard,
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      ...dashboardSections.map(({ path, title }) => ({
        path,
        element: <SectionPlaceholder title={title} />,
      })),
    ],
  },

  { path: ROUTES.terms, element: <Terms /> },


  // Placeholder pages for header and footer links
  { path: ROUTES.support, element: <PlaceholderPage title="Support" /> },
  { path: ROUTES.security, element: <PlaceholderPage title="Security" /> },
  { path: ROUTES.privacy, element: <PlaceholderPage title="Privacy Policy" /> },
  { path: ROUTES.compliance, element: <PlaceholderPage title="Compliance Status" /> },
  { path: ROUTES.rbiDisclosure, element: <PlaceholderPage title="RBI Disclosure" /> },

  { path: "*", element: <Navigate to={ROUTES.login} replace /> },
]);