import type { CardFilterState, CreditCardIssuance } from "../types/card.types";

export const ANNUAL_FEE_OPTIONS = [
  "Free / Nil",
  "₹2,500 - ₹10,000",
  "₹10,000 - ₹50,000",
  "Ultra-Luxe > ₹50,000",
] as const;

export const PRIVILEGE_TYPE_OPTIONS = [
  "Aviation & Air Miles",
  "5X Uncapped Rewards",
  "Luxury Golf & Concierge",
  "Cash Rebate & Ledger Credits",
  "Sovereign Metal Hardware",
] as const;

export const ISSUING_BANK_OPTIONS = [
  "Aureus Sovereign Bespoke",
  "HDFC Bank Sovereign",
  "American Express",
  "Axis Burgundy Private",
  "ICICI Bank Wealth",
] as const;

export const MIN_INCOME_OPTIONS = [
  "₹25L+ Annually",
  "₹50L+ Annually",
  "₹1 Cr+ Annually",
  "UHNW Accredited",
] as const;

export const CARD_MATERIAL_OPTIONS = [
  "Titanium & Tungsten",
  "24K Gold Plated",
  "Obsidian Black Metal",
  "Hybrid Recycled Ocean Polymer",
] as const;

export const DEFAULT_CARD_FILTERS: CardFilterState = {
  annualFeeRanges: ["₹10,000 - ₹50,000", "Ultra-Luxe > ₹50,000"],
  privilegeTypes: [
    "Aviation & Air Miles",
    "5X Uncapped Rewards",
    "Sovereign Metal Hardware",
  ],
  issuingBanks: [
    "Aureus Sovereign Bespoke",
    "HDFC Bank Sovereign",
    "American Express",
    "Axis Burgundy Private",
    "ICICI Bank Wealth",
  ],
  minIncome: "₹1 Cr+ Annually",
  materials: [
    "Titanium & Tungsten",
    "24K Gold Plated",
    "Obsidian Black Metal",
  ],
};

export const SOVEREIGN_RAILS = [
  "HDFC Fort Branch (Private Banking)",
  "Aureus Sovereign Custody",
  "Axis Burgundy Private Desk",
  "ICICI Wealth Treasury",
] as const;

export const SOVEREIGN_CARDS: CreditCardIssuance[] = [
  {
    id: "aureus-centurion-black",
    name: "Aureus Sovereign Centurion Black",
    tierBadge: "Ultra-Luxe Sovereign",
    tierTone: "gold",
    issuingPartner: "Aureus Reserve x American Express",
    theme: "obsidian",
    brandTopLeft: "AUREUS",
    brandTopRight: "CENTURION",
    lastFour: "8821",
    cardholder: "VIKRAMADITYA S.",
    networkLabel: "AMEX RAIL",
    materialCaption: "OBSIDIAN BLACK METAL • 24G TUNGSTEN CORE",
    metrics: [
      {
        label: "ANNUAL FEE",
        value: "₹1,50,000 + Taxes",
        subtext: "Waived on ₹50L spend",
        accent: "emerald",
      },
      {
        label: "REWARD MULTIPLIER",
        value: "10% Sovereign Points",
        subtext: "Aviation & Fine Dining",
        accent: "gold",
      },
      {
        label: "FOREX MARKUP",
        value: "0% Zero FX Fee",
        subtext: "Global spend parity",
        accent: "emerald",
      },
    ],
    highlights: [
      "Unlimited international lounge + concierge companion passes across 1,400+ airports.",
      "Dedicated private banker liaison 24/7 with zero-queue private aviation booking.",
    ],
    annualFeeRange: "Ultra-Luxe > ₹50,000",
    privileges: ["Aviation & Air Miles", "Sovereign Metal Hardware"],
    issuingBank: "Aureus Sovereign Bespoke",
    minIncome: "₹1 Cr+ Annually",
    materialCraft: "Obsidian Black Metal",
    defaultCompared: true,
    benefitsSummary: [
      "Direct 1:1 Sovereign Point transfer to Emirates Skywards, Singapore KrisFlyer & British Airways.",
      "Complimentary private chauffeur airport transfers (12x/year globally).",
      "₹5 Cr comprehensive global travel & emergency medical evacuation cover.",
    ],
  },
  {
    id: "infinia-reserve-metal",
    name: "Infinia Reserve Sovereign Metal",
    tierBadge: "Private Tier",
    tierTone: "slate",
    issuingPartner: "HDFC Sovereign Private",
    theme: "navy",
    brandTopLeft: "HDFC BANK",
    brandTopRight: "INFINIA RESERVE",
    lastFour: "4192",
    cardholder: "VIKRAMADITYA S.",
    networkLabel: "VISA INFINITE",
    materialCaption: "BRUSHED TITANIUM CORE • LASER ENGRAVED",
    metrics: [
      {
        label: "ANNUAL FEE",
        value: "₹12,500 + Taxes",
        subtext: "Waived on ₹10L spend",
        accent: "emerald",
      },
      {
        label: "REWARD MULTIPLIER",
        value: "5X Reward Points",
        subtext: "Up to 33.3% Return",
        accent: "gold",
      },
      {
        label: "AIR MILES PARITY",
        value: "1:1 Direct Transfer",
        subtext: "Singapore & Emirates",
        accent: "default",
      },
    ],
    highlights: [
      "Unlimited worldwide Priority Pass lounge access with complimentary guest privileges.",
      "ITC Hotels Executive Club Membership + 1+1 buffet privileges across luxury dining.",
    ],
    annualFeeRange: "₹10,000 - ₹50,000",
    privileges: ["Aviation & Air Miles", "5X Uncapped Rewards"],
    issuingBank: "HDFC Bank Sovereign",
    minIncome: "₹1 Cr+ Annually",
    materialCraft: "Titanium & Tungsten",
    defaultCompared: true,
    benefitsSummary: [
      "5 Reward Points per ₹150 spent across retail, travel, and institutional concierge.",
      "Zero-cap SmartBuy multiplier up to 10X on luxury stays and flights.",
      "Complimentary Club Marriott membership for the first year.",
    ],
  },
  {
    id: "magnus-burgundy-gold",
    name: "Magnus Burgundy Sovereign Gold",
    tierBadge: "Bespoke Metallurgy",
    tierTone: "gold",
    issuingPartner: "Axis Burgundy Private",
    theme: "gold",
    brandTopLeft: "AXIS BURGUNDY",
    brandTopRight: "MAGNUS GOLD",
    lastFour: "7714",
    cardholder: "VIKRAMADITYA S.",
    networkLabel: "MASTERCARD WORLD",
    materialCaption: "24K GOLD PLATED • GUILLOCHE ARCHITECTURE",
    metrics: [
      {
        label: "ANNUAL FEE",
        value: "₹30,000 + Taxes",
        subtext: "Waived for Burgundy Elite",
        accent: "emerald",
      },
      {
        label: "EDGE MILES RATE",
        value: "35 Miles / ₹200",
        subtext: "Luxury Travel Desk",
        accent: "gold",
      },
      {
        label: "VIP AIRPORT ESCORT",
        value: "8 Services / Year",
        subtext: "Tarmac & Immigrations",
        accent: "default",
      },
    ],
    highlights: [
      "8 complimentary VIP airport meet & greet services with curbside assistance.",
      "Concierge golf privileges across 40+ premier championship greens worldwide.",
    ],
    annualFeeRange: "₹10,000 - ₹50,000",
    privileges: ["Aviation & Air Miles", "Luxury Golf & Concierge"],
    issuingBank: "Axis Burgundy Private",
    minIncome: "₹1 Cr+ Annually",
    materialCraft: "24K Gold Plated",
    defaultCompared: true,
    benefitsSummary: [
      "5:4 EDGE Rewards transfer ratio to 18+ international airline and hotel partners.",
      "Zero forex markup on international burgundy concierge bookings.",
      "Dedicated 24/7 Burgundy Private wealth & travel concierge.",
    ],
  },
  {
    id: "icici-emeralde-private",
    name: "ICICI Emeralde Sovereign Private",
    tierBadge: "Wealth Tier",
    tierTone: "slate",
    issuingPartner: "ICICI Bank Wealth",
    theme: "emerald",
    brandTopLeft: "ICICI WEALTH",
    brandTopRight: "EMERALDE METAL",
    lastFour: "5389",
    cardholder: "VIKRAMADITYA S.",
    networkLabel: "VISA SIGNATURE",
    materialCaption: "EMERALD SMOKED TITANIUM • MATTE PVD FINISH",
    metrics: [
      {
        label: "ANNUAL FEE",
        value: "₹12,000 + Taxes",
        subtext: "Waived on ₹15L spend",
        accent: "emerald",
      },
      {
        label: "UNCAPPED REWARDS",
        value: "4 Points / ₹100",
        subtext: "Zero Point Expiry",
        accent: "gold",
      },
      {
        label: "FOREX CHARGE",
        value: "1.5% Low FX",
        subtext: "Low international fee",
        accent: "default",
      },
    ],
    highlights: [
      "Unlimited spa and domestic airport lounge access with dedicated fast-track security.",
      "Comprehensive ₹3 Cr air accident insurance with sovereign medical repatriation.",
    ],
    annualFeeRange: "₹10,000 - ₹50,000",
    privileges: ["5X Uncapped Rewards", "Sovereign Metal Hardware"],
    issuingBank: "ICICI Bank Wealth",
    minIncome: "₹1 Cr+ Annually",
    materialCraft: "Titanium & Tungsten",
    defaultCompared: false,
    benefitsSummary: [
      "Unlimited Taj Epicure membership privileges and EazyDiner Prime access.",
      "Zero cancellation fee protection up to ₹12,000 on domestic & international flights.",
      "4 unlimited golf rounds/lessons per month at premier Indian courses.",
    ],
  },
];
