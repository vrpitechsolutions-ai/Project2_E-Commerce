
export interface InvoicingOverview {
  cards: PaymentCard[];
  bankAccounts: BankAccountDetails[];
  cart: CartItem[];
  recentTransactions: Transaction[];
}

export interface PaymentCard {
  cardId: string;
  maskedPan: string;
  cardType: string;
  status: string;
  createdAt: Date;
}

export interface BankAccountDetails {
  accountId: string;
  currency: string;
  balance: string;
}

export interface CartItem {
  id: number;
  productSku: string;
  productName: string;
  unitPrice: string;
  quantity: number;
  totalPrice: string;
}

export interface Transaction {
  txId: string;
  title: string;
  subtitle: string | null;
  amount: string;
  amountDisplay: string;
  isCredit: boolean;
  category: string;
  status: string;
  createdAt: Date;
}

export interface CheckoutPreview {
  baseAmount: number;
  charges: number;
  rebate: number;
  totalPayable: number;
}
