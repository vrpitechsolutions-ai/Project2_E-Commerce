import {
    BarChart3, CreditCard, FileText, Landmark, LayoutDashboard, Plane, Settings, ShieldCheck,
    Smartphone, Gift, Tv, TrendingUp, ArrowLeftRight, type LucideIcon,
  } from "lucide-react";
  
  export const navItems: { label: string; icon: LucideIcon }[] = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Treasury", icon: Landmark },
    { label: "Transfers", icon: ArrowLeftRight },
    { label: "Cards", icon: CreditCard },
    { label: "Investments", icon: TrendingUp },
    { label: "Invoicing", icon: FileText },
    { label: "Analytics", icon: BarChart3 },
    { label: "Compliance", icon: ShieldCheck },
    { label: "Settings", icon: Settings },
  ];
  
  export const services = [
    { label: "Recharge", sub: "Mobile & Fastag", icon: Smartphone },
    { label: "Tickets", sub: "Aviation & Events", icon: Plane },
    { label: "OTT", sub: "Entertainment", icon: Tv },
    { label: "Credit Cards", sub: "Sovereign Metal", icon: CreditCard, badge: "Bill Due" },
    { label: "Gift Cards", sub: "Luxury Boutiques", icon: Gift },
  ];
  
  export const spending = [
    { label: "Luxury & Travel", percent: 42, amount: 116256, color: "#0f1f44" },
    { label: "Lifestyle & Boutiques", percent: 28, amount: 77504, color: "#cfa64d" },
    { label: "Utilities & Corporate", percent: 18, amount: 49824, color: "#1e3366" },
    { label: "Private Equity / Yield", percent: 12, amount: 33216, color: "#10b981" },
  ];
  
  export type TxType = "Transfers" | "Merchant" | "Investments";
  export interface Transaction {
    id: number; name: string; meta: string; account: string;
    amount: number; status: "Completed" | "Credited" | "Processing"; type: TxType;
  }
  
  export const transactions: Transaction[] = [
    { id: 1, name: "Taj Luxury Hotels & Palaces", meta: "Hospitality & Dining • Today, 2:15 PM", account: "Axis Reserve •• 4120", amount: -34500, status: "Completed", type: "Merchant" },
    { id: 2, name: "Sovereign Vault Dividend", meta: "Wealth Credit • Yesterday", account: "Direct Accrual", amount: 125000, status: "Credited", type: "Investments" },
    { id: 3, name: "Apple Flagship Store BKC", meta: "Electronics • Oct 24", account: "Metal Sovereign •• 8821", amount: -189900, status: "Completed", type: "Merchant" },
    { id: 4, name: "Aura Concierge Aviation", meta: "Flight Booking • Oct 22", account: "Private Charter Escrow", amount: -52400, status: "Processing", type: "Transfers" },
  ];
  
  export const formatINR = (n: number) =>
    "₹" + Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  