export type Cycle = "monthly" | "quarterly" | "yearly";
export type Category = "all" | "finance" | "media";

export interface Product {
  id: string;
  name: string;
  tagline: string;
  price: number; // yearly price
}

export interface Plan extends Product {
  category: Exclude<Category, "all">;
  mark: string;
  markClass: string;
  meta: [string, string];
  features: string[];
}

export interface Bundle extends Product {
  save: number;
  listPrice: number;
}

// Placeholder pricing for shorter cycles. Replace with real rates from the API.
export const cycles: Record<Cycle, { label: string; factor: number; unit: string; days: number }> = {
  monthly: { label: "Monthly", factor: 1.35 / 12, unit: "mo", days: 30 },
  quarterly: { label: "Quarterly", factor: 1.15 / 4, unit: "qtr", days: 90 },
  yearly: { label: "Yearly", factor: 1, unit: "yr", days: 365 },
};

export const priceFor = (yearly: number, cycle: Cycle) => Math.round(yearly * cycles[cycle].factor);

export const plans: Plan[] = [
  { id: "bloomberg", category: "finance", mark: "B", markClass: "bg-navy-950 text-gold-300", name: "Bloomberg Professional", tagline: "Terminal Intelligence Suite", price: 165000, meta: ["365 days", "5 terminals"], features: ["Live B-PIPE feed and global indices", "Equity and FX execution desk integration", "Unlimited sell-side equity research"] },
  { id: "ft", category: "finance", mark: "FT", markClass: "bg-amber-100 text-amber-900", name: "Financial Times & Economist", tagline: "Syndicate C-Suite Access", price: 24999, meta: ["12 months", "10 accounts"], features: ["Lex column and Big Read investigations", "Global macro dossiers and weekly print", "Cross-platform corporate library"] },
  { id: "apple", category: "media", mark: "A1", markClass: "bg-slate-900 text-white", name: "Apple One Premier", tagline: "Enterprise & Family Tier", price: 36500, meta: ["365 days", "6 seats"], features: ["2TB iCloud storage with Private Relay", "Apple TV+ 4K HDR and spatial music", "Apple Arcade and Fitness+"] },
  { id: "netflix", category: "media", mark: "N+", markClass: "bg-red-950 text-red-300", name: "Netflix & Disney+ Suite", tagline: "Executive Lounge Bundle", price: 18499, meta: ["365 days", "4 screens 4K"], features: ["4K Ultra HD across 4 screens", "Dolby Atmos spatial sound", "Ad-free with offline storage"] },
  { id: "info", category: "finance", mark: "TI", markClass: "bg-neutral-900 text-white", name: "The Information & BoF", tagline: "Prestige Insider Dossiers", price: 48000, meta: ["365 days", "3 logins"], features: ["Silicon Valley and Wall Street M&A scoops", "Invite-only founder video briefings", "Executive directory and Slack access"] },
  { id: "youtube", category: "media", mark: "YS", markClass: "bg-emerald-950 text-emerald-300", name: "YouTube & Spotify HiFi", tagline: "Corporate Executive Audio", price: 12999, meta: ["365 days", "6 devices"], features: ["Ad-free YouTube with offline viewing", "24-bit Hi-Res FLAC streaming", "Background play and lossless car audio"] },
];

export const bundles: Bundle[] = [
  { id: "trio", name: "The C-Suite Global Intelligence Trio", tagline: "Bloomberg Professional, Financial Times Syndicate and The Information.", price: 195000, listPrice: 237999, save: 28 },
  { id: "lifestyle", name: "The Ultramodern Family Lifestyle Bundle", tagline: "Apple One Premier, Netflix 4K and Spotify HiFi.", price: 52000, listPrice: 67998, save: 22 },
];
