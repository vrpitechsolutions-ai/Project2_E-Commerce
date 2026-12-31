import { ChevronRight, Download, Plus } from "lucide-react";
import { gold } from "../data";

type Props = { onExport: () => void; onAdd: () => void };

export default function PageHeader({ onExport, onAdd }: Props) {
  return (
      <header className="flex flex-col gap-4 bg-white px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <nav className="flex flex-wrap items-center gap-1 text-[11px] text-slate-500">
            Home <ChevronRight size={12} /> Treasury & Custody <ChevronRight size={12} />
            <b className="text-slate-900">Linked Bank Accounts</b>
          </nav>
          <h1 className="mt-2 text-2xl font-bold">Linked Bank Accounts & Custody Rails</h1>
          <p className="mt-1 max-w-md text-xs text-slate-500">Manage institutional settlement mandates, primary disbursement accounts, and escrow clearance rails with real-time liquidity sweeping.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button onClick={onExport} className="flex items-center justify-center gap-2 rounded-full border border-slate-800 px-4 py-2.5 text-xs font-semibold"><Download size={14} /> Export Mandates</button>
          <button onClick={onAdd} className={`flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold ${gold}`}><Plus size={14} /> Add Bank Account</button>
        </div>
      </header>
  );
}
