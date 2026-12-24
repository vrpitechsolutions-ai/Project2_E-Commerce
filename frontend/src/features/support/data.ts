export type Status = "Open" | "In Progress" | "Resolved";
export type Priority = "High / Urgent" | "Medium" | "Low";
export type IconKey = "lock" | "card" | "bank" | "tax" | "air";

export interface Ticket {
  id: string; subject: string; category: string; priority: Priority;
  status: Status; date: string; desk: string; icon: IconKey;
}
export interface Message {
  from: "me" | "agent"; time: string; text: string; file?: string; note?: string;
}

export const tickets: Ticket[] = [
  { id: "#TKN-8821-VLT", subject: "Inbound Cross-Border Escrow Verification delay", category: "Wire & High-Value Transfers", priority: "High / Urgent", status: "In Progress", date: "Today 14:20", desk: "Zurich Desk", icon: "lock" },
  { id: "#TKN-8794-CRD", subject: "Sovereign Black Metal card emergency re-issue", category: "Cards & Vault Access", priority: "High / Urgent", status: "Open", date: "Yesterday 19:45", desk: "Concierge Travel", icon: "card" },
  { id: "#TKN-8640-FXE", subject: "Gold Reserve Tranche allocation confirmation", category: "Treasury & Bullion", priority: "Medium", status: "Resolved", date: "22 Oct 2026", desk: "Custody Vault", icon: "bank" },
  { id: "#TKN-8512-TAX", subject: "Institutional Q3 audited tax exemption affidavit", category: "Compliance & Invoicing", priority: "Low", status: "Resolved", date: "18 Oct 2026", desk: "Legal Escrow", icon: "tax" },
  { id: "#TKN-8499-AIR", subject: "Private aviation charter escrow pre-authorization", category: "Concierge & Lifestyle", priority: "Medium", status: "Resolved", date: "14 Oct 2026", desk: "Aviation Escrow", icon: "air" },
];

export const firstChat: Message[] = [
  { from: "me", time: "14:20 IST", file: "remittance_swift_receipt.pdf", text: "We are expecting an inbound SWIFT transfer of CHF 1,200,000 from Banque Cantonale de Genève to our Aureus Vault custody account. Please confirm custodian pre-clearance and verify if the intermediary correspondent node requires further KYC attestation." },
  { from: "agent", time: "15:02 IST", note: "Expected vault credit window confirmed for 16:30 IST today.", text: "Good afternoon, Mr. Singhania. Our Zurich desk has initiated bilateral pre-matching with Banque Cantonale de Genève. Custodian affidavit SHA-256 verification is currently underway with the correspondent desk." },
];
