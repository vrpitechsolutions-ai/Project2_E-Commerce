import type { LucideIcon } from "lucide-react";

export type TransactionFilter = "All" | "Transfers" | "Merchant" | "Investments";

export type TransactionCategory = Exclude<TransactionFilter, "All">;

export type TransactionStatus = "Completed" | "Credited" | "Processing";

export type TransactionTone = "neutral" | "gold";

export interface TransactionItem {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  isCredit: boolean;
  account: string;
  status: TransactionStatus;
  category: TransactionCategory;
  tone: TransactionTone;
  icon: LucideIcon;
}
