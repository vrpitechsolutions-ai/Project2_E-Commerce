import { BedDouble, Landmark, Laptop, Plane } from "lucide-react";
import type { TransactionFilter, TransactionItem } from "../types/transaction.types";

export const TRANSACTION_FILTERS: readonly TransactionFilter[] = [
  "All",
  "Transfers",
  "Merchant",
  "Investments",
];

export const TOTAL_CLEARED_RECORDS = 68;

export const RECENT_TRANSACTIONS: readonly TransactionItem[] = [
  {
    id: "tx-taj-hotels",
    title: "Taj Luxury Hotels & Palaces",
    subtitle: "Hospitality & Dining • Today, 2:15 PM",
    amount: "-₹ 34,500.00",
    isCredit: false,
    account: "Axis Reserve •• 4120",
    status: "Completed",
    category: "Merchant",
    tone: "neutral",
    icon: BedDouble,
  },
  {
    id: "tx-sovereign-dividend",
    title: "Sovereign Vault Dividend",
    subtitle: "Wealth Credit • Yesterday",
    amount: "+₹ 1,25,000.00",
    isCredit: true,
    account: "Direct Accrual",
    status: "Credited",
    category: "Investments",
    tone: "gold",
    icon: Landmark,
  },
  {
    id: "tx-apple-bkc",
    title: "Apple Flagship Store BKC",
    subtitle: "Electronics • Oct 24",
    amount: "-₹ 1,89,900.00",
    isCredit: false,
    account: "Metal Sovereign •• 8821",
    status: "Completed",
    category: "Merchant",
    tone: "neutral",
    icon: Laptop,
  },
  {
    id: "tx-aura-aviation",
    title: "Aura Concierge Aviation",
    subtitle: "Flight Booking • Oct 22",
    amount: "-₹ 52,400.00",
    isCredit: false,
    account: "Private Charter Escrow",
    status: "Processing",
    category: "Transfers",
    tone: "neutral",
    icon: Plane,
  },
];
