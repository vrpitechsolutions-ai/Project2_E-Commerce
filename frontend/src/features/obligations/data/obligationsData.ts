import type {
  BillLineItem,
  ObligationCategory,
  ObligationTab,
  UpcomingDueItem,
} from "../types/obligation.types";

export const OBLIGATION_TABS: readonly ObligationTab[] = [
  "Bills & Recharges",
  "Check Balances",
  "History",
  "Payments & Transfers",
];

export const OBLIGATION_CATEGORIES: readonly ObligationCategory[] = [
  { id: "electricity", label: "Electricity", statusText: "1 Due", hasDot: true },
  { id: "water", label: "Water", statusText: "Paid" },
  { id: "gas", label: "Piped Gas", statusText: "1 In-Review" },
  { id: "broadband", label: "Broadband", statusText: "Auto-Swept" },
  { id: "insurance", label: "Insurance", statusText: "Annual" },
  { id: "loan-emi", label: "Loan EMI", statusText: "Direct Debit" },
  { id: "cards", label: "Cards", statusText: "Zero Balance" },
];

export const DISTRIBUTION_OPERATORS = [
  "Tata Power - Mumbai Distribution",
  "Adani Electricity Mumbai",
  "BESCOM Bengaluru",
  "BSES Rajdhani Delhi",
] as const;

export const BILLING_TARIFFS = [
  "High Tension Commercial / Luxury Residential",
  "Commercial Sovereign HT-II",
  "Residential Penthouse LT-I",
] as const;

export const ELECTRICITY_BILL_CHARGES: readonly BillLineItem[] = [
  { label: "Base Energy Charges (Tariff Slab 500+ kWh)", amount: "₹ 38,420.00" },
  { label: "Fuel Surcharge Adjustment (FSA Q3 Oct)", amount: "₹ 2,140.00" },
  { label: "Municipal Electricity Duty & State Cess", amount: "₹ 890.00" },
  {
    label: "Green Clean Energy Tariff (Solar Offset)",
    amount: "₹ 1,200.00",
    hasLeafIcon: true,
  },
];

export const UPCOMING_SOVEREIGN_DUES: readonly UpcomingDueItem[] = [
  {
    id: "tata-power-penthouse",
    categoryId: "electricity",
    title: "Tata Power - Penthouse",
    dueLabel: "DUE OCT 28 • URGENT",
    isUrgent: true,
    amount: "₹ 42,650.00",
    statusLabel: "Selected",
  },
  {
    id: "airtel-fiber-hq",
    categoryId: "broadband",
    title: "Airtel Fiber Gigabit - HQ",
    dueLabel: "Due Nov 02 • Leased Line",
    amount: "₹ 8,999.00",
    statusLabel: "Scheduled",
  },
  {
    id: "mahanagar-gas-estate",
    categoryId: "gas",
    title: "Mahanagar Gas - Estate",
    dueLabel: "Due Nov 05 • Bi-Monthly",
    amount: "₹ 4,210.00",
    statusLabel: "Pending",
  },
  {
    id: "hdfc-ergo-jet",
    categoryId: "insurance",
    title: "HDFC Ergo Private Jet Umbrella",
    dueLabel: "Due Nov 12 • Fleet Policy",
    amount: "₹ 1,45,000.00",
    statusLabel: "Direct Escrow",
  },
];
