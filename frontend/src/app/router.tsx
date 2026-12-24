import { Navigate, createBrowserRouter } from "react-router-dom";
import PlaceholderPage from "../components/common/PlaceholderPage";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { ForgotPasswordPage, LoginPage, RegisterPage } from "../features/auth";
import { DashboardPage, SectionPlaceholder } from "../features/dashboard";
import { CardsPage } from "../features/cards";
import { ReferralPage } from "../features/referrals";
import { ProfilePage } from "../features/services";
import { SupportLedgerPage } from "../features/support";
import { ROUTES } from "../utils/constants";
import Terms from "../components/common/Terms";

import { SupportLedgerPage } from "../features/support";

// Sections linked from the sidebar that don't have a page yet.
const dashboardSections = [
  { path: "treasury", title: "Treasury" },
  { path: "transfers", title: "Transfers" },
  { path: "investments", title: "Investments" },
  { path: "invoicing", title: "Invoicing" },
  { path: "analytics", title: "Analytics" },
  { path: "compliance", title: "Compliance" },
  { path: "settings", title: "Settings" },
];
import Terms from "../components/common/Terms";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { ForgotPasswordPage, LoginPage, ProtectedRoute, RegisterPage } from "../features/auth";
import { DashboardPage, SectionPlaceholder } from "../features/dashboard";
import { InvoicingPage } from "../features/invoicing";
import { ReferralPage } from "../features/referrals";
import { ProfilePage } from "../features/services";
import { SupportLedgerPage } from "../features/support";
import { ROUTES } from "../utils/constants";
import Terms from "../components/common/Terms";
import { FlightsPage } from "../features/flights";



const dashboardSections = [
  { path: "treasury", title: "Treasury" },
  { path: "transfers", title: "Transfers" },
  { path: "cards", title: "Cards" },
  { path: "investments", title: "Investments" },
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
      { path: "invoicing", element: <InvoicingPage /> },
      { path: "support-ledger", element: <SupportLedgerPage /> },
{ path: "flights", element: <FlightsPage /> },
      ...dashboardSections.map(({ path, title }) => ({
        path,
        element: <SectionPlaceholder title={title} />,
      })),
    ],
  },

  {
    element: <DashboardLayout />,
    children: [
      { path: ROUTES.services, element: <ProfilePage /> },
      { path: ROUTES.profile, element: <ProfilePage /> },
    ],
  },

  {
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
      { path: "cards", element: <CardsPage /> },
      { path: "referrals", element: <ReferralPage /> },
      { path: "support-ledger", element: <SupportLedgerPage /> },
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