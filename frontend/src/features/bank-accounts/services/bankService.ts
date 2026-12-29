import { initialVaults, type Vault } from "../data";

// Abhi dummy data. Java API aane par yahan fetch call lagana.
export const getVaults = (): Vault[] => initialVaults;

export function downloadMandates(vaults: Vault[]) {
  const rows = [["Bank", "Last digits", "IFSC", "Type"], ...vaults.map((v) => [v.bank, v.last, v.ifsc, v.type])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
  a.download = "mandates.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
