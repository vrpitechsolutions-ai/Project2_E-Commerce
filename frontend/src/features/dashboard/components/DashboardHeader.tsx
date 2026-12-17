import { useState } from "react";
import { Download, Plus } from "lucide-react";

export default function DashboardHeader() {
  const [message, setMessage] = useState("");

  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-sm font-medium text-slate-600">
        Home › Dashboard › <span className="text-ink">Overview</span>
      </nav>
      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-slate-600">Welcome back, Vikramaditya. Here is your financial overview and concierge updates.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setMessage("Statement download is coming soon.")} className="flex items-center gap-2 rounded-full border-2 border-ink px-5 py-3 font-semibold">
            <Download className="h-4 w-4" /> Download Statement
          </button>
          <button onClick={() => setMessage("New transfer is coming soon.")} className="flex items-center gap-2 rounded-full bg-gold-400 px-5 py-3 font-semibold shadow">
            <Plus className="h-4 w-4" /> New Transfer
          </button>
        </div>
      </div>
      {message && <p role="status" className="mt-3 text-sm text-gold-700">{message}</p>}
    </div>
  );
}
