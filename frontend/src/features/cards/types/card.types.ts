export type CardTheme = "obsidian" | "navy" | "gold" | "emerald";

export interface CardMetric {
  label: string;
  value: string;
  subtext: string;
  accent?: "emerald" | "gold" | "default";
}

export interface CreditCardIssuance {
  id: string;
  name: string;
  tierBadge: string;
  tierTone: "gold" | "slate";
  issuingPartner: string;
  theme: CardTheme;
  brandTopLeft: string;
  brandTopRight: string;
  lastFour: string;
  cardholder: string;
  networkLabel: string;
  materialCaption: string;
  metrics: [CardMetric, CardMetric, CardMetric];
  highlights: [string, string];
  annualFeeRange: string;
  privileges: string[];
  issuingBank: string;
  minIncome: string;
  materialCraft: string;
  defaultCompared: boolean;
  benefitsSummary: string[];
}

export interface CardFilterState {
  annualFeeRanges: string[];
  privilegeTypes: string[];
  issuingBanks: string[];
  minIncome: string;
  materials: string[];
}
