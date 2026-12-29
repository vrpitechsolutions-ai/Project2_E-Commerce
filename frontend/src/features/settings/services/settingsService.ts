// Mock data. Replace the body of getSettings() with an API call later.
export type Mandate = {
  id: number; name: string; tag: string; limit: string;
  schedule: string; active: boolean;
};
export type BankAccount = {
  id: number; name: string; tag: string; details: string; balance: string;
};
export type Settings = {
  clientId: string;
  secretKey: string;
  apiCalls: { day: string; calls: number }[];
  mandates: Mandate[];
  accounts: BankAccount[];
  primaryAccountId: number;
};

const mock: Settings = {
  clientId: "aur_live_client_8892109489201",
  secretKey: "sk_live_sovereign_DEMO_ONLY", // never put a real secret in frontend code
  apiCalls: [
    { day: "Mon", calls: 240 }, { day: "Tue", calls: 310 }, { day: "Wed", calls: 285 },
    { day: "Thu", calls: 410 }, { day: "Fri", calls: 390 }, { day: "Sat", calls: 110 },
    { day: "Sun", calls: 95 },
  ],
  mandates: [
    { id: 1, name: "Tata Power - Mumbai Distribution", tag: "BBPS Direct Sweep", limit: "₹1,50,000 / bill", schedule: "Next Debit: 02 Nov 2025 (Est. ₹42,650)", active: true },
    { id: 2, name: "Falcon Aviation Jet Fuel Escrow", tag: "RTGS Auto-Sweep", limit: "₹10,00,000 / month", schedule: "Next Debit: 15 Nov 2025 (Fixed Tranche)", active: true },
    { id: 3, name: "AWS & Sovereign Cloud Switzerland", tag: "International Multi-Currency FX", limit: "₹5,00,000 / month", schedule: "Next Debit: 01 Nov 2025 (Usage Metered)", active: true },
    { id: 4, name: "Singhania Family Office Legal Retainer", tag: "Escrow Custody Ledger", limit: "₹8,00,000 / quarter", schedule: "Scheduled: 01 Jan 2026 (Quarterly)", active: false },
  ],
  accounts: [
    { id: 1, name: "HDFC Bank - Infinia Corporate Custody", tag: "Corporate Custody", details: "A/C •••• 9410 | Nariman Point Financial Dist. | IFSC: HDFC0000060", balance: "₹1,84,20,400.00" },
    { id: 2, name: "ICICI Bank - Sovereign Elite Corporate Liquidity", tag: "Secondary Payroll Rail", details: "A/C •••• 4288 | BKC Mumbai | IFSC: ICIC0000004", balance: "₹92,45,000.00" },
    { id: 3, name: "Standard Chartered - Priority Private Global Multi-Currency", tag: "FX & International Clearing", details: "A/C •••• 3004 | Fort Mumbai & Singapore SGX Hub | SWIFT: SCBLINBB", balance: "$56,400.00 USD eq." },
  ],
  primaryAccountId: 1,
};

export async function getSettings(): Promise<Settings> {
  return mock;
}
