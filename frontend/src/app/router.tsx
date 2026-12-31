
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

import Treasury from "../features/dashboard/Treasury/Treasury";
import { BankAccounts } from "../features/bank-accounts";
import BuyProductsPage from "../features/buy-products/BuyProductsPage";
import { CardsPage } from "../features/cards";
import CompliancePage from "../features/compliance/pages/CompliancePage";
import { DashboardPage, SectionPlaceholder } from "../features/dashboard";
import { FlightsPage } from "../features/flights";
import { ObligationsPage } from "../features/obligations";
import OttSubscriptionsPage from "../features/ott/pages/OttSubscriptionsPage";
import { ReferralPage } from "../features/referrals";
import { ProfilePage } from "../features/services";
import ChatPage from "../features/chat/ChatPage";
import { SettingsPage } from "../features/settings";
import { SupportLedgerPage } from "../features/support";

import { ROUTES } from "../utils/constants";

// Dashboard sections without dedicated pages
const dashboardSections = [
  { path: "transfers", title: "Transfers" },
  { path: "investments", title: "Investments" },
  { path: "analytics", title: "Analytics" },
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
      { index: true, element: <DashboardPage /> },
      { path: "bank-accounts", element: <BankAccounts /> },
      { path: "referrals", element: <ReferralPage /> },
      { path: "cards", element: <CardsPage /> },
      { path: "ott", element: <OttSubscriptionsPage /> },
      { path: "buy-products", element: <BuyProductsPage /> },
      { path: "invoicing", element: <ObligationsPage /> },
      { path: "obligations", element: <ObligationsPage /> },
      { path: "support-ledger", element: <SupportLedgerPage /> },
      { path: "flights", element: <FlightsPage /> },
      { path: "compliance", element: <CompliancePage /> },
      { path: "chat", element: <ChatPage /> },
      { path: "settings", element: <SettingsPage /> },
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

  // Terms and placeholder pages
  { path: ROUTES.terms, element: <Terms /> },
  { path: ROUTES.support, element: <PlaceholderPage title="Support" /> },
  { path: ROUTES.security, element: <PlaceholderPage title="Security" /> },
  { path: ROUTES.privacy, element: <PlaceholderPage title="Privacy Policy" /> },
  { path: ROUTES.compliance, element: <PlaceholderPage title="Compliance Status" /> },
  { path: ROUTES.rbiDisclosure, element: <PlaceholderPage title="RBI Disclosure" /> },

  { path: "*", element: <Navigate to={ROUTES.login} replace /> },
]);
