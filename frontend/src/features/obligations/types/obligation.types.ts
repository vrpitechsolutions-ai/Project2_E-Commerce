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
