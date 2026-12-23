import { useEffect, useState } from "react";
import { History, Plus } from "lucide-react";
import TicketList from "../components/TicketList";
import TicketChat from "../components/TicketChat";
import Modal from "../../../components/ui/Modal";
import * as api from "../services/supportService";
import type { Message, Priority, Ticket } from "../data";

export default function SupportLedger() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [modal, setModal] = useState<"new" | "audit" | null>(null);
  const [audit, setAudit] = useState<string[]>([]);
  const ticket = tickets.find(t => t.id === selected);

  const refresh = async () => setTickets(await api.listTickets());
  useEffect(() => {
    api.listTickets().then(list => {
      setTickets(list);
      setSelected(list[0]?.id ?? null);
    });
  }, []);
  useEffect(() => {
    setMessages([]);
    if (selected) api.listMessages(selected).then(setMessages);
  }, [selected]);

  // Mobile par ticket tap karne se neeche chat tak scroll
  const selectTicket = (id: string) => {
    setSelected(id);
    if (!window.matchMedia("(min-width: 1024px)").matches)
      setTimeout(() => document.getElementById("ticket-chat")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const openAudit = async () => { setAudit(await api.listAudit()); setModal("audit"); };
  const create = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = await api.createTicket({ subject: String(f.get("subject")), category: String(f.get("category")), priority: f.get("priority") as Priority });
    await refresh();
    setSelected(t.id);
    setModal(null);
  };

  return (
    <div className="flex min-h-full flex-col bg-[#f7f8fc]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
        <div>
          <p className="text-[11px] text-slate-500">Home › My Services › <b className="text-slate-800">Sovereign Support & Concierge</b> › <b className="text-[#8a6d1d]">Ticket History & Management</b></p>
          <h1 className="mt-2 text-xl font-bold text-slate-900">Support Inquiries & Vault Tickets</h1>
          <p className="text-xs text-slate-500">Track institution-grade resolution updates, private concierge communications, and escalation protocols.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={openAudit} className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold"><History size={14} />Audit Log</button>
          <button onClick={() => setModal("new")} className="flex items-center gap-2 rounded-full bg-[#d4af55] px-4 py-2 text-xs font-bold"><Plus size={14} />New Ticket +</button>
        </div>
      </div>

      <div className={`grid flex-1 grid-cols-1 content-start gap-3 p-2 sm:p-4 lg:p-6 ${ticket ? "lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]" : ""}`}>
        <TicketList tickets={tickets} selected={selected} onSelect={selectTicket} />
        {ticket && <TicketChat key={ticket.id} ticket={ticket} messages={messages} onClose={() => setSelected(null)}
          onSend={async (text, file) => { await api.sendMessage(ticket.id, text, file); setMessages(await api.listMessages(ticket.id)); }}
          onEscalate={async () => { await api.escalateTicket(ticket.id); await refresh(); }} />}
      </div>

      {modal === "audit" && (
        <Modal title="Audit Log" onClose={() => setModal(null)}>
          {audit.length ? <ul className="space-y-2 text-xs">{audit.map((a, i) => <li key={i}>{a}</li>)}</ul> : <p className="text-xs">Abhi koi activity nahi hai.</p>}
        </Modal>
      )}
      {modal === "new" && (
        <Modal title="New Ticket" onClose={() => setModal(null)}>
          <form onSubmit={create} className="space-y-3 text-sm">
            <input name="subject" required placeholder="Subject" className="w-full rounded-lg border p-2" />
            <input name="category" required placeholder="Category" className="w-full rounded-lg border p-2" />
            <select name="priority" aria-label="Priority" className="w-full rounded-lg border p-2"><option>Medium</option><option>Low</option><option>High / Urgent</option></select>
            <button className="w-full rounded-full bg-[#d4af55] py-2 font-bold">Create Ticket</button>
          </form>
        </Modal>
      )}
    </div>
  );
}