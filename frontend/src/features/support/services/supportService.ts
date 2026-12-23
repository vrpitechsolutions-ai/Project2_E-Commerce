// BACKEND TEAM: yeh mock API hai. Sirf is file ke functions ko fetch() se replace karna hai, UI nahi badlega.
import { tickets as seed, firstChat, type Message, type Priority, type Ticket } from "../data";

const extra: Ticket[] = seed.map((t, i) => ({ ...t, id: `#TKN-70${i}0-OLD`, status: "Resolved", date: `0${i + 1} Sep 2026` }));
let tickets: Ticket[] = [...seed, ...extra];
const chats: Record<string, Message[]> = { [seed[0].id]: firstChat };
let audit: string[] = [];
const log = (s: string) => { audit = [`${new Date().toLocaleString("en-IN")}: ${s}`, ...audit]; };

/** GET /api/tickets */
export async function listTickets() { return [...tickets]; }

/** POST /api/tickets  body: { subject, category, priority } */
export async function createTicket(input: { subject: string; category: string; priority: Priority }) {
  const t: Ticket = { ...input, id: `#TKN-${Date.now().toString().slice(-4)}-NEW`, status: "Open", date: "Today", desk: "Unassigned", icon: "bank" };
  tickets = [t, ...tickets];
  log(`${t.id} created`);
  return t;
}

/** PATCH /api/tickets/:id/escalate */
export async function escalateTicket(id: string) {
  tickets = tickets.map(t => t.id === id ? { ...t, priority: "High / Urgent", status: "In Progress" } : t);
  log(`${id} escalated`);
}

/** GET /api/tickets/:id/messages */
export async function listMessages(id: string) { return [...(chats[id] ?? [])]; }

/** POST /api/tickets/:id/messages  (multipart: text, file) */
export async function sendMessage(id: string, text: string, file?: File) {
  const time = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
  chats[id] = [...(chats[id] ?? []), { from: "me", time: `${time} IST`, text, file: file?.name }];
  log(`${id} par reply bheja`);
}

/** GET /api/audit-log */
export async function listAudit() { return [...audit]; }
