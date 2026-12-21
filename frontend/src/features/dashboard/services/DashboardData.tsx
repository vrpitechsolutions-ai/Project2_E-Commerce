export const spending = [
  { label: "Luxury & Travel", percent: 42, amount: 116256, color: "#0f1f44" },
  { label: "Lifestyle & Boutiques", percent: 28, amount: 77504, color: "#cfa64d" },
  { label: "Utilities & Corporate", percent: 18, amount: 49824, color: "#1e3366" },
  { label: "Private Equity / Yield", percent: 12, amount: 33216, color: "#10b981" },
];

export const formatINR = (n: number) =>
  "₹" + Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
