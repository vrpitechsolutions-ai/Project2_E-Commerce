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
        <div className="min-w-0">
          <h1 className="font-display text-xl font-semibold tracking-tight [overflow-wrap:anywhere] min-[240px]:text-2xl min-[360px]:text-3xl sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 [overflow-wrap:anywhere] min-[360px]:text-base">
            Welcome back, Vikramaditya. Here is your financial overview and concierge updates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 min-[360px]:gap-3">
          <button
            type="button"
            onClick={() => setMessage("Statement download is coming soon.")}
            className="flex w-full max-w-full items-center justify-center gap-2 rounded-full border-2 border-ink px-3 py-2 text-center text-xs font-semibold [overflow-wrap:anywhere] min-[240px]:w-auto min-[240px]:px-4 min-[240px]:py-2.5 min-[240px]:text-sm sm:px-5 sm:py-3 sm:text-base"
export default function DashboardHeader({ userName }: { userName?: string }) {
  const [message, setMessage] = useState("");
  const displayName = userName?.trim() || "Member";

  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-[11px] font-medium text-slate-500">
        Home › Dashboard › <span className="font-semibold text-slate-900">Overview</span>
      </nav>
      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 [overflow-wrap:anywhere] sm:text-[28px]">
            Dashboard
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 [overflow-wrap:anywhere]">
            Welcome back, {displayName}. Here is your financial overview and concierge updates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 min-[360px]:gap-3 sm:shrink-0 sm:flex-nowrap">
          <button
            type="button"
            onClick={() => setMessage("Statement download is coming soon.")}
            className="flex w-full max-w-full items-center justify-center gap-2 rounded-full border-2 border-ink px-3 py-2 text-center text-xs font-semibold [overflow-wrap:anywhere] min-[240px]:w-auto min-[240px]:px-4 min-[240px]:py-2.5 sm:text-sm"
          >
            <Download className="h-4 w-4 shrink-0" /> Download Statement
          </button>
          <button
            type="button"
            onClick={() => setMessage("New transfer is coming soon.")}
            className="flex w-full max-w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-3 py-2 text-center text-xs font-semibold shadow [overflow-wrap:anywhere] min-[240px]:w-auto min-[240px]:px-4 min-[240px]:py-2.5 min-[240px]:text-sm sm:px-5 sm:py-3 sm:text-base"
            className="flex w-full max-w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-3 py-2 text-center text-xs font-semibold shadow [overflow-wrap:anywhere] min-[240px]:w-auto min-[240px]:px-4 min-[240px]:py-2.5 sm:text-sm"
          >
            <Plus className="h-4 w-4 shrink-0" /> New Transfer
          </button>
        </div>
      </div>
      {message && (
        <p role="status" className="mt-3 text-sm text-gold-700">
          {message}
        </p>
      )}
    </div>
  );
}
