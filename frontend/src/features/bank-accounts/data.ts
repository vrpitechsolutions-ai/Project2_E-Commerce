import { ArrowLeftRight, BadgeCheck, Network, PieChart } from "lucide-react";

export const stats = [
  { label: "Total Linked Accounts", Icon: Network, value: "4 Active Rails", note: "✓ 100% Mandate Compliance" },
  { label: "Primary Settlement", Icon: BadgeCheck, value: "HDFC Sovereign", note: "Instant RTGS · Fort, Mumbai" },
  { label: "Monthly Escrow Limit", Icon: PieChart, value: "₹ 5,00,00,000", note: "● Unrestricted KYC 3 Tier" },
  { label: "Auto-Sweep Protocol", Icon: ArrowLeftRight, value: "Active", note: "7.25% p.a. · Overnight sovereign repo tranche" },
];

export const initialVaults = [
  { tag: "SOVEREIGN CUSTODY", bank: "HDFC Bank", desk: "Private Banking Rail", last: "412", ifsc: "HDFC0000060", type: "Current Escrow", owner: "VIKRAMADITYA SINGHANIA", status: "Primary Settlement", bg: "from-[#1c2a4d] to-[#0f1a33]" },
  { tag: "WEALTH MANAGEMENT", bank: "ICICI Bank", desk: "Nariman Point Vault", last: "882", ifsc: "ICIC0000004", type: "Sovereign Tranche Vault", owner: "VIKRAMADITYA SINGHANIA", status: "Verified Mandate", bg: "from-[#0f4a33] to-[#07291c]" },
  { tag: "BURGUNDY PRIVATE", bank: "Axis Bank", desk: "Colaba Corporate Desk", last: "6591", ifsc: "UTIB0000008", type: "Corporate Treasury", owner: "SINGHANIA HOLDINGS LLP", status: "E-Mandate Active", bg: "from-[#5c1526] to-[#330a15]" },
];


export type Vault = (typeof initialVaults)[number];
export const gold = "bg-gradient-to-r from-[#c9a14a] to-[#e2c374] text-[#1b1b1b] shadow-md";
