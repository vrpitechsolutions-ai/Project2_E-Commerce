export interface ParsedQr {
  vpa: string;
  claimedName: string | null;
  amountPaise: string | null;
  currency: "INR";
}

export interface PaymentInput {
  scanId: number;
  accountId: number;
  amountPaise: string;
}

export interface Profile {
  id: number;
  public_id: string;
  full_name: string;
  display_name: string | null;
  vpa: string | null;
  membership_tier: string | null;
  membership_name: string | null;
  status: string;
  kyc_status: string;
  kyc_tier: number;
  daily_limit_paise: string;
  monthly_limit_paise: string;
}

export interface Wallet {
  id: number;
  name: string;
  vault_ref: string | null;
  balance_paise: string;
  hold_paise: string;
  available_paise: string;
  status: string;
}

export interface ScanRow {
  id: number;
  raw_payload: string | null;
  merchant_id: number | null;
  merchant_name: string | null;
  merchant_vpa: string | null;
  merchant_verified: boolean | null;
  result_transaction_id: number | null;
  payment_status: string | null;
  scanned_at: Date;
}

export interface PaymentRow {
  id: number;
  txn_ref: string;
  account_id: number;
  amount_paise: string;
  counterparty_name: string | null;
  counterparty_ref: string | null;
  status: string;
  related_id: number | null;
  related_type: string | null;
  rail: string | null;
  created_at: Date;
}