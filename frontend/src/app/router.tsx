
import { Navigate, createBrowserRouter } from "react-router-dom";

import PlaceholderPage from "../components/common/PlaceholderPage";
import Terms from "../components/common/Terms";
import DashboardLayout from "../components/layouts/DashboardLayout";

import {
  ForgotPasswordPage,
  LoginPage,
  ProtectedRoute,
  RegisterPage,
} from "../features/auth";

import {
  DashboardPage,
  SectionPlaceholder,
} from "../features/dashboard";

import Treasury from "../features/dashboard/Treasury/Treasury";
import { ReferralPage } from "../features/referrals";
import { ProfilePage } from "../features/services";
import { SupportLedgerPage } from "../features/support";
import { ROUTES } from "../utils/constants";

// Dashboard sidebar sections
const dashboardSections = [
  { path: "transfers", title: "Transfers" },
  { path: "cards", title: "Cards" },
  { path: "investments", title: "Investments" },
  { path: "invoicing", title: "Invoicing" },
  { path: "analytics", title: "Analytics" },
  { path: "compliance", title: "Compliance" },
  { path: "settings", title: "Settings" },
];

export const router = createBrowserRouter([
  // Authentication routes
  {
    path: ROUTES.login,
    element: <LoginPage />,
  },
  {
    path: ROUTES.register,
    element: <RegisterPage />,
  },
  {
    path: ROUTES.forgotPassword,
    element: <ForgotPasswordPage />,
  },

  // Treasury standalone route
  {
    path: "/treasury",
    element: <Treasury />,
  },

  // Protected dashboard routes
  {
    path: ROUTES.dashboard,
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "referrals",
        element: <ReferralPage />,
      },
      {
        path: "support-ledger",
        element: <SupportLedgerPage />,
      },
      {
        path: "treasury",
        element: <Treasury />,
      },

      ...dashboardSections.map(({ path, title }) => ({
        path,
        element: <SectionPlaceholder title={title} />,
      })),
    ],
  },

  // Profile and services
  {
    element: <DashboardLayout />,
    children: [
      {
        path: ROUTES.services,
        element: <ProfilePage />,
      },
      {
        path: ROUTES.profile,
        element: <ProfilePage />,
      },
    ],
  },

  // Terms and information pages
  {
    path: ROUTES.terms,
    element: <Terms />,
  },
  {
    path: ROUTES.support,
    element: <PlaceholderPage title="Support" />,
  },
  {
    path: ROUTES.security,
    element: <PlaceholderPage title="Security" />,
  },
  {
    path: ROUTES.privacy,
    element: <PlaceholderPage title="Privacy Policy" />,
  },
  {
    path: ROUTES.compliance,
    element: <PlaceholderPage title="Compliance Status" />,
  },
  {
    path: ROUTES.rbiDisclosure,
    element: <PlaceholderPage title="RBI Disclosure" />,
  },

  // Fallback route
  {
    path: "*",
    element: <Navigate to={ROUTES.login} replace />,
  },
]);
