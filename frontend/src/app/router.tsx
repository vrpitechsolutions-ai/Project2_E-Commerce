import { Navigate, createBrowserRouter } from "react-router-dom";

import PlaceholderPage from "../components/common/PlaceholderPage";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { ForgotPasswordPage, LoginPage, ProtectedRoute, RegisterPage } from "../features/auth";
import { DashboardPage, SectionPlaceholder } from "../features/dashboard";
import { BankAccounts } from "../features/bank-accounts";
import Terms from "../components/common/Terms";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { ForgotPasswordPage, LoginPage, ProtectedRoute, RegisterPage } from "../features/auth";
import BuyProductsPage from "../features/buy-products/BuyProductsPage";
import { CardsPage } from "../features/cards";
import CompliancePage from "../features/compliance/pages/CompliancePage";
import { DashboardPage, SectionPlaceholder } from "../features/dashboard";
import { FlightsPage } from "../features/flights";
import { InvoicingPage } from "../features/invoicing";
import OttSubscriptionsPage from "../features/ott/pages/OttSubscriptionsPage";
import { ReferralPage } from "../features/referrals";
import { ProfilePage } from "../features/services";
import { SettingsPage } from "../features/settings";
import { SupportLedgerPage } from "../features/support";
import { ROUTES } from "../utils/constants";

// Dashboard sections without dedicated pages
const dashboardSections = [
  { path: "treasury", title: "Treasury" },
  { path: "transfers", title: "Transfers" },
  { path: "investments", title: "Investments" },
  { path: "analytics", title: "Analytics" },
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
  // Authentication
  { path: ROUTES.login, element: <LoginPage /> },
  { path: ROUTES.register, element: <RegisterPage /> },
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
  { path: ROUTES.login, element: <LoginPage /> },
  { path: ROUTES.register, element: <RegisterPage /> },
  { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },

  // AUTHENTICATION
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

  // Protected dashboard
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
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "referrals",
        element: <ReferralPage />,
      },
      {
        path: "cards",
        element: <CardsPage />,
      },
      {
        path: "ott",
        element: <OttSubscriptionsPage />,
      },
      {
        path: "buy-products",
        element: <BuyProductsPage />,
      },
      {
        path: "invoicing",
        element: <InvoicingPage />,
      },
      {
        path: "support-ledger",
        element: <SupportLedgerPage />,
      },
      {
        path: "flights",
        element: <FlightsPage />,
      },

      { index: true, element: <DashboardPage /> },
      { path: "referrals", element: <ReferralPage /> },
      { path: "cards", element: <CardsPage /> },
      { path: "ott", element: <OttSubscriptionsPage /> },
      { path: "buy-products", element: <BuyProductsPage /> },
      { path: "invoicing", element: <InvoicingPage /> },
      { path: "support-ledger", element: <SupportLedgerPage /> },
      { path: "flights", element: <FlightsPage /> },
      { path: "compliance", element: <CompliancePage /> },
      { path: "settings", element: <SettingsPage /> },
      ...dashboardSections.map(({ path, title }) => ({
        path,
        element: <SectionPlaceholder title={title} />,
      })),
    ],
  },

  // Profile and services
  // Placeholder pages for header and footer links
  { path: ROUTES.support, element: <PlaceholderPage title="Support" /> },
  { path: ROUTES.security, element: <PlaceholderPage title="Security" /> },
  { path: ROUTES.privacy, element: <PlaceholderPage title="Privacy Policy" /> },
  { path: ROUTES.terms, element: <PlaceholderPage title="Terms of Service" /> },
  { path: ROUTES.compliance, element: <PlaceholderPage title="Compliance Status" /> },
  { path: ROUTES.rbiDisclosure, element: <PlaceholderPage title="RBI Disclosure" /> },

  { path: "*", element: <Navigate to={ROUTES.login} replace /> },
  // PROFILE AND SERVICES
  {
    element: <DashboardLayout />,
    children: [
      { path: ROUTES.services, element: <ProfilePage /> },
      { path: ROUTES.profile, element: <ProfilePage /> },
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