export const formatINR = (amount: number) =>
  "₹" +
  Math.abs(amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  export const formatRupees = (amount: number) => "₹" + amount.toLocaleString("en-IN");
 


  export const formatRupees = (amount: number) => "₹" + amount.toLocaleString("en-IN");
