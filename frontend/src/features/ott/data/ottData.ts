export type BillingCycle = "monthly" | "quarterly" | "yearly";

export type SuiteCategory = "all" | "intelligence" | "media";

export interface OttPlan {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: Exclude<SuiteCategory, "all">;
  featured?: boolean;
  seatsLabel: string;
  features: string[];
  prices: Record<BillingCycle, number>;
}

export interface OttBundle {
  id: string;
  name: string;
  subtitle: string;
  saveBadge: string;
  ctaLabel: string;
  prices: Record<BillingCycle, number>;
  originalPrices: Record<BillingCycle, number>;
}

export const CYCLE_META: Record<
  BillingCycle,
  { label: string; unit: string; adj: string; days: number }
> = {
  monthly: { label: "Monthly", unit: "/mo", adj: "Monthly", days: 30 },
  quarterly: { label: "Quarterly", unit: "/qtr", adj: "Quarterly", days: 90 },
  yearly: { label: "Yearly", unit: "/yr", adj: "Yearly", days: 365 },
};

export const OTT_PLANS: OttPlan[] = [
  {
    id: "bloomberg",
    code: "B",
    name: "Bloomberg Professional",
    subtitle: "Terminal Intelligence Suite",
    category: "intelligence",
    featured: true,
    seatsLabel: "5 Concurrent Terminals",
    features: [
      "Live B-PIPE Direct Feed & Real-time Global Indices",
      "Instant Equity & FX execution desk integration",
      "Unlimited Sell-Side Equity Research dossiers",
    ],
    prices: { monthly: 17188, quarterly: 46200, yearly: 165000 },
  },
  {
    id: "ft-economist",
    code: "FT",
    name: "Financial Times & Economist",
    subtitle: "Syndicate C-Suite Access",
    category: "intelligence",
    seatsLabel: "10 Executive Accounts",
    features: [
      "Full Lex Column commentary & Big Read investigations",
      "Global Macro Economic dossiers & weekly print dispatch",
      "Unlimited Cross-Platform corporate library access",
    ],
    prices: { monthly: 2600, quarterly: 7000, yearly: 25000 },
  },
  {
    id: "apple-one",
    code: "A",
    name: "Apple One Premier",
    subtitle: "Enterprise & Family Tier",
    category: "media",
    seatsLabel: "6 C-Suite Seats",
    features: [
      "2TB iCloud Storage per seat with Private Relay",
      "Apple TV+ 4K HDR & Lossless Spatial Music",
      "Apple Arcade & Fitness+ Concierge integration",
    ],
    prices: { monthly: 3800, quarterly: 10220, yearly: 36500 },
  },
  {
    id: "netflix-disney",
    code: "N",
    name: "Netflix & Disney+ Suite",
    subtitle: "Executive Lounge Bundle",
    category: "media",
    seatsLabel: "4 Screens / 4K HDR",
    features: [
      "Simultaneous 4K Ultra HD streaming across 4 spaces",
      "Dolby Atmos spatial soundstage room calibration",
      "Zero commercial interruption with offline vault storage",
    ],
    prices: { monthly: 1925, quarterly: 5180, yearly: 18499 },
  },
  {
    id: "information-bof",
    code: "TI",
    name: "The Information & BoF",
    subtitle: "Prestige Insider Dossiers",
    category: "intelligence",
    seatsLabel: "3 Concurrent Logins",
    features: [
      "Proprietary Silicon Valley & Wall Street M&A scoops",
      "Exclusive invite-only global founder video briefings",
      "Executive database directory & direct Slack access",
    ],
    prices: { monthly: 4995, quarterly: 13440, yearly: 48000 },
  },
  {
    id: "youtube-spotify",
    code: "Y",
    name: "YouTube & Spotify HiFi",
    subtitle: "Corporate Executive Audio",
    category: "media",
    seatsLabel: "6 Registered Devices",
    features: [
      "Commercial-free YouTube with 4K offline screening",
      "Spotify Studio 24-bit/192kHz Hi-Res FLAC streaming",
      "Cross-device background listening & lossless car audio",
    ],
    prices: { monthly: 1350, quarterly: 3640, yearly: 12999 },
  },
];

export const OTT_BUNDLES: OttBundle[] = [
  {
    id: "trio-bundle",
    name: "The C-Suite Global Intelligence Trio",
    subtitle: "Bloomberg Professional + Financial Times Syndicate + The Information Executive.",
    saveBadge: "SAVE 28%",
    ctaLabel: "Upgrade to Trio Bundle ⚡",
    prices: { monthly: 20300, quarterly: 54600, yearly: 195000 },
    originalPrices: { monthly: 24780, quarterly: 66640, yearly: 237999 },
  },
  {
    id: "lifestyle-bundle",
    name: "The Ultramodern Family Lifestyle Bundle",
    subtitle: "Apple One Premier + Netflix Ultra-HD 4K + Spotify HiFi Studio Master.",
    saveBadge: "SAVE 22%",
    ctaLabel: "Upgrade to Lifestyle Bundle ⚡",
    prices: { monthly: 5420, quarterly: 14560, yearly: 52000 },
    originalPrices: { monthly: 7080, quarterly: 19039, yearly: 67998 },
  },
];

export const formatINRCompact = (value: number) =>
  `₹${value.toLocaleString("en-IN")}`;
