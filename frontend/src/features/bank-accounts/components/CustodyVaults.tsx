import { useState } from "react";
import { MoreVertical, Plus } from "lucide-react";
import type { Vault } from "../data";
 
type Props = {
  vaults: Vault[];
  primary: string;
  onAdd: () => void;
  onPrimary: (v: Vault) => void;
  onRemove: (last: string) => void;
};
 
export default function CustodyVaults({ vaults, primary, onAdd, onPrimary, onRemove }: Props) {
  const [menu, setMenu] = useState("");
  const [confirm, setConfirm] = useState("");
  return (
<section>
<div className="mb-3 flex flex-wrap items-center justify-between gap-2">
<h2 className="font-bold">Configured Custody Vaults <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 font-mono text-[10px]">{vaults.length} of 8 Linked</span></h2>
<p className="text-[11px] text-slate-500"><span className="text-emerald-500">●</span> Live Rail • Real-time Host-to-Host Sync</p>
</div>
<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {vaults.map((v) => (
<article key={v.last} className={`relative rounded-xl bg-gradient-to-br ${v.bg} p-4 text-white shadow-lg`}>
<div className="flex justify-between font-mono text-[10px] tracking-wider text-amber-200">{v.tag}<button aria-label={`${v.bank} options`} onClick={() => setMenu(menu === v.last ? "" : v.last)}><MoreVertical size={14} /></button></div>
                {menu === v.last && (
<div className="absolute right-3 top-10 z-10 rounded-lg bg-white py-1 text-left text-xs text-slate-800 shadow-xl">
<button className="block w-full px-4 py-2 text-left hover:bg-slate-100" onClick={() => { onPrimary(v); setMenu(""); }}>Set as primary</button>
<button className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50" onClick={() => { setConfirm(v.last); setMenu(""); }}>Remove</button>
</div>
                )}
<div className="hidden"></div>
<h3 className="font-bold">{v.bank}</h3>
<p className="text-[10px] text-white/60">{v.desk}</p>
<div className="mt-3 h-6 w-8 rounded bg-gradient-to-br from-yellow-200 to-yellow-500" />
<p className="mt-2 font-mono tracking-widest">•••• •••• {v.last}</p>
<div className="mt-2 flex justify-between gap-2 border-b border-white/10 pb-2 font-mono text-[10px]">
<span>IFSC:<br />{v.ifsc}</span><span className="text-right">{v.type}</span>
</div>
<div className="mt-2 flex items-end justify-between gap-2">
<p className="text-[11px] font-bold"><span className="block text-[9px] font-normal text-white/50">BENEFICIARY</span>{v.owner}</p>
<span className="max-w-[80px] rounded-full border border-white/20 bg-white/10 px-2 py-1 text-center text-[9px]">{primary === v.last ? "Primary Settlement" : v.status === "Primary Settlement" ? "Verified Mandate" : v.status}</span>
</div>
                {confirm === v.last && (
<div role="alertdialog" aria-label={`Remove ${v.bank}`} className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 rounded-xl border-t-4 border-red-600 bg-white p-4 text-center text-slate-900">
<p className="text-sm font-bold">Remove Bank Account?</p>
<p className="text-[11px] text-slate-600">Unlink <b>{v.bank} (•••• {v.last})</b>? Standing instructions and escrow sweeps will be paused.</p>
<button onClick={() => { setConfirm(""); onRemove(v.last); }} className="w-full rounded-full bg-red-600 py-2 text-xs font-bold text-white">Delete Account</button>
<button onClick={() => setConfirm("")} className="w-full rounded-full border border-slate-300 py-2 text-xs font-bold">Keep Account</button>
</div>
                )}
</article>
            ))}
<button onClick={onAdd} className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-amber-200 bg-white p-4 text-center">
<span className="rounded-full bg-amber-50 p-2 text-amber-700"><Plus size={18} /></span>
<b className="text-sm">Add New Bank Account</b>
<span className="text-[11px] text-slate-500">Link another institutional or domestic bank account for instant wire transfers.</span>
<span className="text-[11px] font-bold text-amber-700">Connect Vault →</span>
</button>
</div>
</section>
  );
}