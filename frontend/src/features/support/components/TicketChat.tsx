import { useState } from "react";
import { X, Shield, Printer, Phone, Mail, Paperclip, Send, Lock, FileText, Sparkles, Network } from "lucide-react";
import { type Message, type Ticket } from "../data";
import { priorityStyle } from "./TicketList";
import { useAuthStore } from "../../auth/store/authStore";


export default function TicketChat({ ticket, messages, onClose, onSend, onEscalate }: {
  ticket: Ticket; messages: Message[]; onClose: () => void;
  onSend: (text: string, file?: File) => void; onEscalate: () => void;
}) {
  const isFirst = ticket.id === "#TKN-8821-VLT";
  const [file, setFile] = useState<File>();
  const [text, setText] = useState("");

  const send = () => {
    if (!text.trim() && !file) return;
    onSend(text.trim(), file);
    setText("");
    setFile(undefined);
  };

  return (
    <aside id="ticket-chat" className="flex min-w-0 scroll-mt-20 flex-col rounded-2xl border border-slate-200 bg-white shadow-lg lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto">
      <header className="border-b border-slate-100 p-4">
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
          <span className="w-12 rounded bg-[#0e1a38] p-1.5 font-mono text-white">{ticket.id}</span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-amber-700">{ticket.status}</span>
          <span className={`rounded-full border px-2 py-1 ${priorityStyle[ticket.priority]}`}>{ticket.priority}</span>
          <button onClick={onEscalate} className="ml-auto flex items-center gap-1 rounded-lg border px-2 py-1 text-red-700"><Shield size={12} />Escalate</button>
          <button aria-label="Print" onClick={() => window.print()}><Printer size={14} /></button>
          <button aria-label="Close" onClick={onClose}><X size={16} /></button>
        </div>
        <h2 className="mt-3 text-base font-bold text-slate-900">{ticket.subject}</h2>
        <p className="mt-2 text-[11px] text-slate-500">
          {isFirst ? <>Wire & Bullion • Expected: CHF 1,200,000 • <span className="font-semibold text-amber-700">Target: Today 16:30 IST</span></> : ticket.category}
        </p>
      </header>
      
      <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 p-3">
        {/* <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-300 text-xs font-bold">DR</div> */}
        <div className="relative shrink-0">
  <img src="/images/devendra.jpg" alt="Devendra Rathore" className="h-8 w-8 rounded-full object-cover" />
  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
</div>
        <div className="mr-auto">
          <p className="text-xs font-semibold">Devendra Rathore <span className="rounded bg-amber-100 px-1.5 text-[10px] text-amber-700">Liaison</span></p>
          <p className="text-[10px] text-slate-500">Senior Client Director • SLA &lt; 2 hrs</p>
        </div>
        <a aria-label="Call" href="tel:+910000000000" className="rounded-full border bg-white p-2"><Phone size={13} /></a>
        <a aria-label="Email" href="mailto:liaison@example.com" className="rounded-full border bg-white p-2"><Mail size={13} /></a>
      </div>

      <div className="max-h-[460px] min-h-[140px] flex-1 space-y-3 overflow-y-auto p-4 text-xs leading-relaxed">
        {messages.map((m, i) => (
          <div key={i}>
            <div className={`rounded-xl p-3 ${m.from === "me" ? "ml-8 bg-[#0e1a38] text-white" : "mr-8 border border-slate-200"}`}>
              <p className="mb-1 flex justify-between text-[10px]">
                <b className={m.from === "me" ? "text-amber-300" : ""}>{m.from === "me" ? `${useAuthStore.getState().user?.name || "You"} (You)` : "Devendra Rathore"}</b>
                <span className="opacity-60">{m.time}</span>
              </p>
              <p>{m.text}</p>
              {m.file && <p className="mt-2 flex items-center gap-2 rounded-lg bg-white/10 p-2 font-mono text-[10px]"><FileText size={12} />{m.file} </p>}
              {m.note && <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-[11px] text-emerald-800">{m.note}</p>}
            </div>
            {isFirst && i === 0 && <p className="mt-3 flex gap-2 rounded-xl border bg-slate-50 p-2 text-[10px] text-slate-500"><Sparkles size={12} />14:25 IST: Assigned to Devendra Rathore • Sovereign Tier 1 SLA Applied</p>}
            {isFirst && i === 1 && <p className="mt-3 flex gap-2 rounded-xl border bg-slate-50 p-2 text-[10px] text-slate-600"><Network size={14} />15:40 IST: Intermediary clearance verified via RTGS gateway. Awaiting final tranche sign-off. TXID #BCG-77491</p>}
          </div>
        ))}
      </div>

      <footer className="border-t border-slate-100 p-3">
        <div className="flex gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <textarea rows={2} value={text} onChange={e => setText(e.target.value)} placeholder="Type confidential message or instructions to concierge liaison..." className="w-full resize-none bg-transparent text-xs outline-none" />
          <label className="h-fit cursor-pointer" aria-label="Attach file">
            <Paperclip size={14} />
            <input type="file" className="sr-only" onChange={e => { setFile(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
        {file && <p className="mt-2 text-[11px]">Attached: {file.name} <button onClick={() => setFile(undefined)} className="text-red-600">Remove</button></p>}
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="flex items-center gap-1 font-mono text-[10px] text-slate-400"><Lock size={11} />256-bit encrypted direct liaison channel • PGP Signed</p>
          <button onClick={send} className="flex items-center gap-2 rounded-full bg-[#d4af55] px-4 py-2 text-xs font-bold">Send Reply <Send size={12} /></button>
        </div>
      </footer>
    </aside>
  );
}