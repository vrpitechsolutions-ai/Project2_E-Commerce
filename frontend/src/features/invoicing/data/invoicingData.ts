export type ServiceMode = "mobile" | "dth";

export type PlanCategory = "Popular (Trending)" | "Data Booster" | "Truly Unlimited" | "5G Speed";

export type PlanSort = "High Validity" | "Lowest Price" | "5G Speed";

export interface SubscriberLine {
  id: string;
  label: string;
  identifier: string;
  mode: ServiceMode;
  operator: string;
  operatorShort: string;
  circle: string;
  shortOperator: string;
  icon: "star" | "smartphone" | "tv" | "globe";
}

export interface TariffPlan {
  id: string;
  mode: ServiceMode;
  price: number;
  validityLabel: string;
  validityDays: number;
  category: PlanCategory;
  isFeatured?: boolean;
  featuredLabel?: string;
  badges: Array<{ label: string; tone: "emerald" | "slate" | "gold" }>;
  specs: Array<{ icon: "zap" | "phone" | "message" | "wifi" | "globe" | "layers"; text: string }>;
  footerNote: string;
  cashbackAmount?: number;
  is5G: boolean;
}

export interface SettlementSource {
  id: string;
  name: string;
  subtitle: string;
  icon: "vault" | "card" | "bank";
}

export const SERVICE_OPERATORS: Record<ServiceMode, Array<{ operator: string; operatorShort: string; circle: string; shortOperator: string }>> = {
  mobile: [
    {
      operator: "Airtel 5G Plus",
      operatorShort: "at",
      circle: "Mumbai & Western India Circle",
      shortOperator: "Airtel 5G (Mumbai)",
    },
    {
      operator: "Jio True 5G",
      operatorShort: "Jio",
      circle: "Mumbai & Pan-India Sovereign",
      shortOperator: "Jio 5G (Mumbai)",
    },
    {
      operator: "Vodafone Idea VIP",
      operatorShort: "Vi",
      circle: "Mumbai Enterprise Circle",
      shortOperator: "Vi VIP (Mumbai)",
    },
  ],
  dth: [
    {
      operator: "Tata Play Binge+",
      operatorShort: "TP",
      circle: "4K Ultra HD Private Villa",
      shortOperator: "Tata Play (4K DTH)",
    },
    {
      operator: "Airtel Xstream DTH",
      operatorShort: "at",
      circle: "Multi-Room Residence Feed",
      shortOperator: "Airtel DTH (4K)",
    },
  ],
};

export const INITIAL_SUBSCRIBER_LINES: SubscriberLine[] = [
  {
    id: "line-self",
    label: "Vikramaditya (Self)",
    identifier: "+91 98201 99241",
    mode: "mobile",
    operator: "Airtel 5G Plus",
    operatorShort: "at",
    circle: "Mumbai & Western India Circle",
    shortOperator: "Airtel 5G (Mumbai)",
    icon: "star",
  },
  {
    id: "line-cs",
    label: "C-Suite Satellite Line",
    identifier: "+91 98110 44210",
    mode: "mobile",
    operator: "Jio True 5G",
    operatorShort: "Jio",
    circle: "Delhi NCR & Sovereign Roaming",
    shortOperator: "Jio 5G (Delhi NCR)",
    icon: "smartphone",
  },
  {
    id: "line-dth",
    label: "Prive Villa DTH (Tata Play)",
    identifier: "ID: 1084 9201 32",
    mode: "dth",
    operator: "Tata Play Binge+",
    operatorShort: "TP",
    circle: "4K Ultra HD Private Villa",
    shortOperator: "Tata Play (4K DTH)",
    icon: "tv",
  },
  {
    id: "line-yacht",
    label: "Yacht Roaming eSIM",
    identifier: "+44 7700 900122",
    mode: "mobile",
    operator: "Airtel 5G Plus",
    operatorShort: "at",
    circle: "Global Maritime & EU/UK Circle",
    shortOperator: "Airtel Global eSIM",
    icon: "globe",
  },
];

export const PLAN_CATEGORIES: PlanCategory[] = [
  "Popular (Trending)",
  "Data Booster",
  "Truly Unlimited",
  "5G Speed",
];

export const PLAN_SORTS: PlanSort[] = ["High Validity", "Lowest Price", "5G Speed"];

export const TARIFF_PLANS: TariffPlan[] = [
  {
    id: "mobile-3999",
    mode: "mobile",
    price: 3999,
    validityLabel: "365 Days Validity",
    validityDays: 365,
    category: "Popular (Trending)",
    isFeatured: true,
    featuredLabel: "PATRON CHOICE",
    badges: [
      { label: "UNLIMITED 5G", tone: "emerald" },
      { label: "1-YR DISNEY+ & PRIME", tone: "slate" },
      { label: "VIP PRIORITY ROUTING", tone: "slate" },
    ],
    specs: [
      { icon: "zap", text: "2.5 GB / Day High Speed" },
      { icon: "phone", text: "Unlimited Voice (National)" },
      { icon: "message", text: "100 SMS / Day" },
      { icon: "wifi", text: "Tier 1 Bandwidth Priority" },
    ],
    footerNote: "Includes ₹ 199.95 Sovereign Vault rebate",
    cashbackAmount: 199.95,
    is5G: true,
  },
  {
    id: "mobile-1499",
    mode: "mobile",
    price: 1499,
    validityLabel: "84 Days Validity",
    validityDays: 84,
    category: "Truly Unlimited",
    badges: [
      { label: "TRULY UNLIMITED", tone: "slate" },
      { label: "APOLLO 24/7", tone: "slate" },
    ],
    specs: [
      { icon: "wifi", text: "3.0 GB / Day 5G Data" },
      { icon: "zap", text: "Zero Roaming Surcharge" },
    ],
    footerNote: "Standard executive allocation",
    cashbackAmount: 74.95,
    is5G: true,
  },
  {
    id: "mobile-999",
    mode: "mobile",
    price: 999,
    validityLabel: "30 Days Global Roaming",
    validityDays: 30,
    category: "5G Speed",
    badges: [{ label: "100+ COUNTRIES", tone: "slate" }],
    specs: [
      { icon: "globe", text: "10 GB Data (US, UK, UAE, EU)" },
      { icon: "phone", text: "500 Mins Outgoing + Free Incoming" },
    ],
    footerNote: "Seamless partner handshake",
    cashbackAmount: 49.95,
    is5G: true,
  },
  {
    id: "mobile-499",
    mode: "mobile",
    price: 499,
    validityLabel: "Bulk Data Add-on",
    validityDays: 0,
    category: "Data Booster",
    badges: [{ label: "NO EXPIRY", tone: "gold" }],
    specs: [
      { icon: "layers", text: "50 GB Bulk High-Speed Data (Carried over indefinitely)" },
    ],
    footerNote: "Instant bandwidth stack",
    cashbackAmount: 24.95,
    is5G: false,
  },
  {
    id: "dth-6499",
    mode: "dth",
    price: 6499,
    validityLabel: "365 Days 4K Suite",
    validityDays: 365,
    category: "Popular (Trending)",
    isFeatured: true,
    featuredLabel: "PATRON CHOICE",
    badges: [
      { label: "4K DOLBY ATMOS", tone: "emerald" },
      { label: "ALL SPORTS & GLOBAL NEWS", tone: "slate" },
    ],
    specs: [
      { icon: "wifi", text: "420+ HD & 4K Live Channels" },
      { icon: "zap", text: "Multi-TV Villa Mirroring (3 Boxes)" },
      { icon: "layers", text: "14 Integrated OTT Suites" },
      { icon: "phone", text: "Dedicated Engineer Dispatch" },
    ],
    footerNote: "Includes ₹ 324.95 Sovereign Vault rebate",
    cashbackAmount: 324.95,
    is5G: true,
  },
  {
    id: "dth-2199",
    mode: "dth",
    price: 2199,
    validityLabel: "90 Days Executive Pack",
    validityDays: 90,
    category: "Truly Unlimited",
    badges: [
      { label: "ULTRA HD", tone: "slate" },
      { label: "ZERO ADS DVR", tone: "slate" },
    ],
    specs: [
      { icon: "wifi", text: "310+ Regional & International Feeds" },
      { icon: "layers", text: "Cloud Recording 250 Hrs" },
    ],
    footerNote: "Standard residence allocation",
    cashbackAmount: 109.95,
    is5G: false,
  },
];

export const SETTLEMENT_SOURCES: SettlementSource[] = [
  {
    id: "escrow",
    name: "Aureus Sovereign Escrow",
    subtitle: "Avail: ₹ 4,85,250.00",
    icon: "vault",
  },
  {
    id: "metal-card",
    name: "HDFC Sovereign Metal Card",
    subtitle: "•••• 4120",
    icon: "card",
  },
  {
    id: "rtgs",
    name: "Institutional NetBanking / RTGS",
    subtitle: "RBI Direct Routing",
    icon: "bank",
  },
];

export const DEFAULT_REBATE_CODE = "PATRON_TELECOM_200";
export const REBATE_DISCOUNT_AMOUNT = 200;
