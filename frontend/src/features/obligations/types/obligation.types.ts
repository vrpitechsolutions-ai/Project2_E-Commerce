export type ObligationTab =
  | "Bills & Recharges"
  | "Check Balances"
  | "History"
  | "Payments & Transfers";

export type CategoryId =
  | "electricity"
  | "water"
  | "gas"
  | "broadband"
  | "insurance"
  | "loan-emi"
  | "cards";

export interface ObligationCategory {
  id: CategoryId;
  label: string;
  statusText: string;
  hasDot?: boolean;
}

export interface BillLineItem {
  label: string;
  amount: string;
  hasLeafIcon?: boolean;
}

export interface UpcomingDueItem {
  id: string;
  categoryId: CategoryId;
  title: string;
  dueLabel: string;
  isUrgent?: boolean;
  amount: string;
  statusLabel: string;
}

export type AccountGroup = "all" | "corporate" | "savings";

export interface LinkedBankAccount {
  id: string;
  monogram: string;
  monogramBg: string;
  bankName: string;
  tierBadge: string;
  tierBadgeClass: string;
  subBadge?: string;
  subBadgeClass?: string;
  accountMask: string;
  ifscOrDesk: string;
  branch: string;
  syncedAgo: string;
  balance: string;
  balanceNote: string;
  fxNote?: string;
  group: "corporate" | "savings";
  hasStatement?: boolean;
}

export interface LiquidityDistributionItem {
  label: string;
  amount: string;
  percent: number;
  color: string;
}

export interface SweepInflowItem {
  id: string;
  title: string;
  meta: string;
  amount: string;
  tone: "emerald" | "amber" | "teal";
}

export interface LedgerTransactionRecord {
  id: string;
  monogram?: string;
  monogramBg?: string;
  beneficiary: string;
  subtext: string;
  category: string;
  categoryTone: "slate" | "teal" | "indigo" | "amber";
  timestamp: string;
  status: "Settled" | "In Escrow";
  amount: string;
  isCredit: boolean;
  refId: string;
  specBeneficiary: string;
  specSub: string;
  consumerOrRefLabel: string;
  consumerOrRefValue: string;
  consumerOrRefTag?: string;
  paidVia: string;
  bankUtr: string;
  npciRef: string;
  cashbackYield: string;
}

export type TransferMode =
  | "To Bank / RTGS"
  | "To UPI / VPA"
  | "To Contact / Escrow"
  | "Self Transfer / Sweep";

export type ClearanceProtocol = "RTGS" | "NEFT" | "IMPS 24×7";

export interface FrequentBeneficiary {
  id: string;
  name: string;
  org: string;
  avatarUrl: string;
  bankName: string;
  branch: string;
  ifsc: string;
  accountMask: string;
  entityName: string;
}



