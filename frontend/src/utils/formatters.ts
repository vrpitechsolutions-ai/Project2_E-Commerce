export const formatINR = (amount: number) =>
  "₹" +
  Math.abs(amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
