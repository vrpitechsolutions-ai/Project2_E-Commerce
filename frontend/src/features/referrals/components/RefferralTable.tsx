import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { formatINR } from "../../../utils/formatters";
import type { Referral, ReferralStatus } from "../types/types";

const PAGE_SIZE = 5;

type Tab = "All" | "Credited" | "In Review" | "Pending";
const tabs: Tab[] = ["All", "Credited", "In Review", "Pending"];
const tabStatus: Record<Exclude<Tab, "All">, ReferralStatus> = {
  Credited: "Credited",
  "In Review": "In Review",
  Pending: "Pending KYC",
};

const statusStyles: Record<ReferralStatus, string> = {
  Credited: "bg-emerald-50 text-emerald-700",
  "Pending KYC": "bg-amber-50 text-amber-700",
  "In Review": "bg-blue-50 text-blue-700",
  "Declined/Expired": "bg-red-50 text-red-600",
};

const avatarStyles: Record<ReferralStatus, string> = {
  Credited: "bg-blue-100 text-ink",
  "Pending KYC": "bg-amber-100 text-amber-800",
  "In Review": "bg--100 text-ink",
  "Declined/Expired": "bg-red-100 text-red-700",
};

const actionLabel: Record<ReferralStatus, string> = {
  Credited: "View Details",
  "Pending KYC": "Remind Peer",
  "In Review": "Track Status",
  "Declined/Expired": "Re-issue",
};

const initialsOf = (name: string) => {
  const parts = name.split(" ").filter(Boolean);
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

function downloadCsv(rows: Referral[]) {
  const header = ["Member", "UID", "Date Sent", "Status", "Reward"];
  const lines = rows.map((r) => [r.name, r.uid, r.date, r.status, String(r.reward)].join(","));
  const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "referrals.csv";
  link.click();
  URL.revokeObjectURL(url);
}

interface ReferralTableProps {
  referrals: Referral[];
  onAction: (message: string) => void;
}

export default function ReferralTable({ referrals, onAction }: ReferralTableProps) {
  const [tab, setTab] = useState<Tab>("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const countFor = (t: Tab) =>
    t === "All" ? referrals.length : referrals.filter((r) => r.status === tabStatus[t]).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return referrals.filter(
      (r) =>
        (tab === "All" || r.status === tabStatus[tab]) &&
        (!q || `${r.name} ${r.uid}`.toLowerCase().includes(q)),
    );
  }, [referrals, tab, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t);
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === t ? "bg-ink text-white" : "text-slate-600 hover:text-ink"
              }`}
            >
              {t} ({countFor(t)})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-11 min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search referrals..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => downloadCsv(filtered)}
            className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Export Ledger
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left">
          <thead className="bg-blue-50 text-xs uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-6 py-4 font-semibold">Member name &amp; ID</th>
              <th className="px-3 py-4 font-semibold">Date sent</th>
              <th className="px-3 py-4 font-semibold">Status</th>
              <th className="px-3 py-4 text-right font-semibold">Reward amount</th>
              <th className="px-6 py-4 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                  No referrals match your search.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${avatarStyles[r.status]}`}>
                      {initialsOf(r.name)}
                    </span>
                    <div>
                      <p className="font-semibold">{r.name}</p>
                      <p className="font-mono text-xs text-slate-500">UID •••• {r.uid}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-slate-700">{r.date}</td>
                <td className="px-3 py-4">
                  <span className={`whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium ${statusStyles[r.status]}`}>
                    {r.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right font-semibold">{formatINR(r.reward)}</td>
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onAction(`${actionLabel[r.status]} is coming soon.`)}
                    className={`whitespace-nowrap font-semibold hover:underline ${
                      r.status === "Pending KYC" ? "text-gold-700" : "text-ink"
                    }`}
                  >
                    {actionLabel[r.status]}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-blue-50/50 px-4 py-4 text-sm sm:px-6">
        <p className="text-slate-600">
          Showing {rows.length} of {filtered.length} total member invitations
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-medium disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={currentPage === pageCount}
            onClick={() => setPage(currentPage + 1)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-medium disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}