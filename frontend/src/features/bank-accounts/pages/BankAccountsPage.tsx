import { useState } from "react";
import { Layers } from "lucide-react";
import LinkAccountForm from "../components/LinkAccountForm";
import StatCards from "../components/StatCards";
import CustodyVaults from "../components/CustodyVaults";
import PageHeader from "../components/PageHeader";
import DualSign from "../components/DualSign";
import Footer from "../components/Footer";
import { downloadMandates, getVaults } from "../services/bankService";
 
export default function BankAccountsPage() {
  const [vaults, setVaults] = useState(getVaults);
  const [primary, setPrimary] = useState("412");
  const [showForm, setShowForm] = useState(true);
  const [blank, setBlank] = useState(false);
  const [toast, setToast] = useState("");
  const main = vaults.find((v) => v.last === primary);
 
  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };
  const openForm = () => {
    setShowForm(true);
    setTimeout(() => document.getElementById("link-form")?.scrollIntoView({ behavior: "smooth" }), 50);
  };
  const closeForm = () => { setShowForm(false); setBlank(true); };
  const link = (accNo: string, ifsc: string, kind: string, makePrimary: boolean) => {
    const last = accNo.slice(-4);
    if (vaults.some((v) => v.last === last || accNo.endsWith(v.last))) return notify("Ye account pehle se linked hai");
    if (vaults.length >= 8) return notify("Maximum 8 accounts");
    setVaults([...vaults, { ...getVaults()[0], tag: "NEW RAIL", bank: ifsc.slice(0, 4) + " Bank", desk: kind, last, ifsc, type: kind, status: "Verified Mandate" }]);
    if (makePrimary) setPrimary(last);
    closeForm();
    notify("Account link ho gaya");
  };
  const remove = (last: string) => {
    const rest = vaults.filter((v) => v.last !== last);
    setVaults(rest);
    if (primary === last) setPrimary(rest[0]?.last ?? "");
    notify("Account remove ho gaya");
  };
  const exportCsv = () => {
    downloadMandates(vaults);
    notify("Mandates export ho gaye");
  };
 
 
  return (
<div className="min-h-full bg-[#f7f8fd] text-slate-900">
<PageHeader onExport={exportCsv} onAdd={openForm} />
 
      <main className="space-y-6 p-4 sm:p-6">
<StatCards total={vaults.length} primaryBank={main?.bank ?? "None"} />
<CustodyVaults vaults={vaults} primary={primary} onAdd={openForm}
          onPrimary={(v) => { setPrimary(v.last); notify(`${v.bank} primary set`); }}
          onRemove={remove} />
<section>
<div className="mb-4 flex flex-wrap justify-between gap-2 border-b border-slate-200 pb-3">
<h2 className="flex items-center gap-2 font-bold"><Layers size={16} className="text-amber-700" /> Interactive Modal & Compliance Prototypes</h2>
<span className="text-[11px] text-slate-500">Production Ready Component Sandbox</span>
</div>
<div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
            {showForm ? <LinkAccountForm blank={blank} onClose={closeForm} onLink={link} /> : <div />}
 
            <div className="space-y-4">
<DualSign />
</div>
</div>
</section>
</main>
 
      {toast && <div role="status" className="fixed bottom-4 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2 text-xs text-white shadow-lg">{toast}</div>}
 
      <Footer />
</div>
  );
}