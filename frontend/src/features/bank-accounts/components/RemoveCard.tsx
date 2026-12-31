import { ShieldAlert, Trash2 } from "lucide-react";
import type { Vault } from "../data";

type Props = { vault: Vault; onKeep: () => void; onDelete: () => void };

export default function RemoveCard({ vault, onKeep, onDelete }: Props) {
  return (
                <div className="rounded-xl border border-t-4 border-red-200 border-t-red-600 bg-white p-4 shadow-lg">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-red-100 p-2 text-red-600"><ShieldAlert size={18} /></span>
                    <div><h3 className="text-sm font-bold">Remove Bank Account?</h3><p className="break-all font-mono text-[10px] text-red-600">MANDATE_TERMINATION_REQUEST</p></div>
                  </div>
                  <p className="mt-3 rounded-lg border border-red-100 bg-red-50 p-3 text-[11px]">Are you sure you want to unlink <b>{vault.bank} (•••• {vault.last})</b>? Active corporate standing instructions and automated escrow sweeps linked to this rail will be paused immediately.</p>
                  <p className="mt-3 border-b border-slate-100 pb-3 text-[11px] text-slate-500">This action is audited and logged in your compliance trail.</p>
                  <div className="mt-3 flex flex-wrap justify-between gap-2">
                    <button onClick={onKeep} className="rounded-full border border-slate-300 px-5 py-2 text-xs font-bold">Keep Account</button>
                    <button onClick={onDelete} className="flex items-center gap-1 rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white"><Trash2 size={13} /> Delete Account</button>
                  </div>
                </div>
  );
}
