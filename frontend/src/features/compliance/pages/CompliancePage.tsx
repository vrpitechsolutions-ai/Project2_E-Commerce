import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Archive, ArrowRight, ArrowUpRight, Award, BadgeCheck, Banknote, BellRing, Check, CheckCheck, CircleMinus,
  FileText, Fingerprint, Headset, History, KeyRound, Landmark, Mail, MessageSquare, MessageSquareText, PlaneTakeoff,
  Radio, ReceiptText, Settings, ShieldAlert, SlidersHorizontal, Waypoints, Webhook, X, Zap,
} from "lucide-react";
import "./compliance.css";

// Mock data. Move to a service file when the backend is ready.
const alerts = [
  { id: 1, cat: "Transactions", priority: "Normal", unread: true, Icon: Banknote, tone: "green",
    title: "RTGS Capital Transfer Cleared: ₹15,00,000.00 to Singhania Private Trust", tag: "SETTLED", time: "14 mins ago",
    text: "UTR UTIB000088921849182 cleared under 256-bit HSM Level 4 protocol. Sovereign Miles accrued: +3,000 pts.",
    meta: "RTGS Node #HYD-99 • Reserve Settlement", main: "View Receipt / UTR", other: "" },
  { id: 2, cat: "Security & AA", priority: "Critical", unread: true, Icon: ShieldAlert, tone: "red",
    title: "Security Alert: New Hardware Token YubiKey HSM Paired", tag: "CRITICAL AUTH", time: "1 hour ago",
    text: "FIDO2 WebAuthn credential registered from Frankfurt Corporate Gateway (IP 194.208.45.12). Multi-sig verified by secondary custodian key.",
    meta: "Security Clearance Level 5 • Multi-Factor HSM", main: "Review Audit Log", other: "Flag Suspicious" },
  { id: 3, cat: "Security & AA", priority: "Normal", unread: true, Icon: KeyRound, tone: "gold",
    title: "RBI Account Aggregator Consent Auto-Renewed", tag: "CONSENT ACTIVE", time: "3 hours ago",
    text: "Sahasra AA consent for HDFC Infinia Corporate Custody auto-renewed for 180 days with strict zero data retention clause.",
    meta: "Compliance ID #AA-IN-9081 • FIP Reconciled", main: "View Consent", other: "Manage Mandates" },
  { id: 4, cat: "Offers & Yield", priority: "Normal", unread: false, Icon: Award, tone: "blue",
    title: "Sovereign Yield Payout Credited: ₹1,42,800.00", tag: "Yield Alpha", time: "Yesterday at 18:45",
    text: "Monthly yield payout from Liquidity Vault Alpha deposited directly into your Sovereign Escrow Ledger. Tax deduction certificate generated.",
    meta: "Vault Alpha #VL-44 • 9.8% Annualized Sovereign Arbitrage", main: "View Treasury", other: "Download Advice" },
  { id: 5, cat: "Concierge & Support", priority: "Normal", unread: false, Icon: PlaneTakeoff, tone: "blue",
    title: "Concierge Desk: Private Falcon 8X Charter Slot Confirmed", tag: "VIP Approved", time: "28 Oct, 11:20",
    text: "Your flight slot BOM → LHR (VIP Terminal 2) is verified with executive immigration clearance. Ticket #TKT-8842.",
    meta: "Aviation Liaison • Capt. R. Mehra Dispatching", main: "Open Itinerary", other: "Chat Concierge" },
  { id: 6, cat: "Transactions", priority: "Normal", unread: false, Icon: ReceiptText, tone: "green",
    title: "Institutional Utility Clearing: Tata Power Penthouse Worli Settled", tag: "BBPS Automated", time: "27 Oct, 09:15",
    text: "BBPS automated direct sweep of ₹42,650.00 executed successfully. 2% cash rebate (₹853.00) credited to Sovereign Escrow.",
    meta: "Consumer ID #99210-449 • Auto-Sweep Protocol", main: "Tax Invoice (PDF)", other: "Details" },
];

const tabs = [["All", 18], ["Transactions", 6], ["Offers & Yield", 3], ["Security & AA", 5], ["Concierge & Support", 4]] as const;

const channels = [
  { Icon: Mail, name: "Patron Custody Email", info: "v.singhania@aureus.sg", status: "ONLINE" },
  { Icon: Fingerprint, name: "Hardware Security Key", info: "YubiKey 5Ci (NFC/USB-C)", status: "PAIRED" },
  { Icon: MessageSquare, name: "Encrypted SMS Gateway", info: "+91 98820 •••••", status: "ACTIVE" },
  { Icon: Webhook, name: "Private Family Office API", info: "TLS 1.3 Webhook Node", status: "RELAYING" },
];

const metaIcons = [Waypoints, ShieldAlert, BadgeCheck, Landmark, Headset, Zap];

export default function CompliancePage() {
  const [items, setItems] = useState(alerts);
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("All");
  const [selected, setSelected] = useState<number[]>([]);
  const [focus, setFocus] = useState(false);
  const [message, setMessage] = useState("");
  const [modal, setModal] = useState<"" | "details" | "channels" | "history">("");
  const [current, setCurrent] = useState(alerts[0]);
  const [off, setOff] = useState<string[]>([]);
  const navigate = useNavigate();

  const visible = items.filter((a) =>
    (tab === "All" || a.cat === tab) &&
    (priority === "All" || a.priority === priority) &&
    (!focus || a.priority === "Critical") &&
    `${a.title} ${a.text} ${a.meta}`.toLowerCase().includes(query.toLowerCase()));
  const allChecked = visible.length > 0 && visible.every((a) => selected.includes(a.id));

  const download = (a: (typeof alerts)[number]) => {
    const file = new Blob([`SAMPLE DOCUMENT\n\n${a.title}\n${a.time}\n\n${a.text}\n\n${a.meta}`], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = `alert-${a.id}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const onAction = (what: string) => {
    const a = alerts.find((x) => x.main === what || x.other === what);
    if (what === "Tax Invoice (PDF)" || what === "Download Advice") download(a!);
    else if (what === "Manage Mandates") navigate("../settings");
    else if (what === "Flag Suspicious") {
      setItems(items.map((x) => (x.id === 2 ? { ...x, tag: "FLAGGED" } : x)));
      setMessage("Alert flagged as suspicious (this screen only)");
    } else if (["Alert settings", "Alert channels", "Dispatch topology"].includes(what)) setModal("channels");
    else if (what === "Historical ledger") setModal("history");
    else if (a && what !== "Chat Concierge") {
      setCurrent(a);
      setModal("details");
      markRead(a.id);
    } else setMessage(`${what} needs the backend to be connected`);
  };
  const remove = (ids: number[]) => {
    setItems(items.filter((a) => !ids.includes(a.id)));
    setSelected(selected.filter((id) => !ids.includes(id)));
  };
  const markRead = (id?: number) =>
    setItems(items.map((a) => (id === undefined || a.id === id ? { ...a, unread: false } : a)));

  return (
    <div className="nt">
      <div className="nt-crumbs">Home › Platform Administration › <b>Notifications &amp; Dispatches</b></div>
      <header className="nt-head">
        <div>
          <h1>Notifications &amp; Security Alerts</h1>
          <p>Real-time dispatch log, cryptographic security telemetry, sovereign transactions, and concierge advisory.</p>
        </div>
        <div className="nt-inline">
          <button className="nt-btn nt-pill" onClick={() => markRead()}><CheckCheck size={16} /> Mark all as read</button>
          <button className="nt-btn nt-pill" aria-label="Alert settings" onClick={() => onAction("Alert settings")}><Settings size={16} /></button>
        </div>
      </header>

      <div className="nt-card">
        <div className="nt-inline">
          {tabs.map(([name, count]) => (
            <button key={name} className={tab === name ? "nt-tab on" : "nt-tab"} onClick={() => setTab(name)}>
              {name} <span>{count}</span>
            </button>
          ))}
        </div>
        <div className="nt-inline nt-filters">
          <input type="search" placeholder="Filter title, UTR, node..." value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="All">All Priorities</option>
            <option>Critical</option>
            <option>Normal</option>
          </select>
        </div>
        <div className="nt-bar nt-select">
          <label className="nt-inline">
            <input type="checkbox" checked={allChecked} onChange={() => setSelected(allChecked ? [] : visible.map((a) => a.id))} />
            <b className="sel-label">Select all visible alerts</b>
            <i className="sel-dot" />
            <span className="sel-count">Displaying {visible.length} of 18 alerts</span>
          </label>
          <div className="nt-inline">
            <button className="nt-btn" disabled={!selected.length} onClick={() => remove(selected)}><Archive size={13} /> Archive Selected</button>
            <button className="nt-link" onClick={() => { setTab("All"); setQuery(""); setPriority("All"); }}>Clear Filter</button>
          </div>
        </div>
      </div>

      <div className="nt-grid">
        <div className="nt-col">
          {visible.map(({ Icon, ...a }) => {
            const MetaIcon = metaIcons[a.id - 1];
            return (
              <article className={`nt-card nt-alert alert-${a.id}`} key={a.id}>
                <i className={a.unread ? "nt-dot" : "nt-dot read"} />
                <input type="checkbox" aria-label={`Select ${a.title}`} checked={selected.includes(a.id)}
                  onChange={() => setSelected(selected.includes(a.id) ? selected.filter((i) => i !== a.id) : [...selected, a.id])} />
                <span className={`nt-icon tone-${a.tone}`}><Icon size={19} /></span>
                <div className="nt-body">
                  <div className="nt-title"><h3>{a.title}</h3><span className={`nt-tag tone-${a.tone}`}>{a.tag}</span></div>
                  <small>{a.time}</small>
                  <p>
                    {a.id === 1 ? (
                      <>
                        UTR <code className="nt-utr">UTIB000088921849182</code> cleared under 256-bit HSM Level 4 protocol.
                        <br />
                        Sovereign Miles accrued: <span className="nt-pts">+3,000 pts.</span>
                      </>
                    ) : a.id === 5 ? (
                      <>
                        Your flight slot BOM → LHR (VIP Terminal 2) is verified with executive immigration clearance.
                        Ticket <code className="nt-utr">#TKT-8842</code>.
                      </>
                    ) : (
                      a.text
                    )}
                  </p>
                  <div className="nt-bar nt-foot">
                    <div className="nt-meta"><MetaIcon size={14} /><code>{a.meta}</code></div>
                    <div className="nt-actions">
                      <button className={a.tone === "red" ? "nt-btn nt-pill nt-danger" : "nt-btn nt-pill nt-soft"} onClick={() => onAction(a.main)}>
                        {a.id === 6 && <FileText size={13} />}
                        {a.main}
                        {a.id === 1 && <ArrowUpRight size={13} />}
                        {a.id === 2 && <ShieldAlert size={13} />}
                      </button>
                      {a.other && (
                        <button className={a.tone === "red" ? "nt-link nt-link-danger" : a.id === 5 ? "nt-link nt-link-strong" : "nt-link"}
                          onClick={() => onAction(a.other)}>
                          {a.id === 5 && <MessageSquareText size={15} />}
                          <span className="nt-stack">{a.other}</span>
                        </button>
                      )}
                      {a.id === 1 && (
                        <>
                          <button className="nt-link" aria-label="Mark as read" onClick={() => markRead(a.id)}><Check size={15} /></button>
                          <button className="nt-link" aria-label="Archive" onClick={() => remove([a.id])}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M3 3h18v5H3zM5 8v13h14V8M12 11v6M9 14l3 3 3-3" />
                            </svg>
                          </button>
                        </>
                      )}
                      {a.id === 2 && <button className="nt-link" aria-label="Dismiss" onClick={() => remove([a.id])}><X size={15} /></button>}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          <div className="nt-card nt-done">
            <div className="done-icon"><BellRing size={34} fill="currentColor" /></div>
            <h2>All Cleared &amp; Up to Date</h2>
            <p>There are no pending dispatches or security notices requiring your immediate physical attention. All 256-bit HSM and treasury rails are operating smoothly.</p>
            <div className="done-actions">
              <button className="done-btn" onClick={() => onAction("Alert channels")}>Configure Alert Channels</button>
              <button className="done-btn done-btn-blue" onClick={() => onAction("Historical ledger")}>View Historical Ledger <History size={14} /></button>
            </div>
          </div>
        </div>

        <aside className="nt-col">
          <div className="nt-card">
            <div className="nt-side">
              <span className="nt-icon tone-navy"><CircleMinus size={18} /></span>
              <div><b>Executive Focus Mode</b><small>Suppress non-critical dispatches</small></div>
              <button role="switch" aria-checked={focus} aria-label="Executive Focus Mode" className="nt-switch" onClick={() => setFocus(!focus)} />
            </div>
            <p>When active, only HSM multi-sig requests and emergency liquidity alerts bypass silent routing.</p>
          </div>

          <div className="nt-card nt-channels">
            <div className="nt-channels-head"><b><Radio size={17} /> Dispatch Channels</b><code>{channels.length - off.length} of 4 ACTIVE</code></div>
            {channels.map(({ Icon, name, info, status }) => (
              <div className="nt-side" key={name}>
                <Icon size={15} />
                <div><b>{name}</b><small>{info}</small></div>
                <span className={off.includes(name) ? "nt-tag tone-red" : "nt-tag tone-green"}>{off.includes(name) ? "OFF" : status}</span>
              </div>
            ))}
            <button className="nt-btn nt-wide" onClick={() => onAction("Dispatch topology")}><SlidersHorizontal size={13} /> Edit Dispatch Topology</button>
          </div>

          <div className="nt-card tel">
            <div className="tel-row">
              <b className="tel-title"><i /> Security Telemetry</b>
              <code className="tel-gold">HSM L4</code>
            </div>
            <div className="tel-stats">
              <div><span>Monthly<br />Dispatches</span><strong>1,482</strong><em className="tel-gold">100% Delivery SLA</em></div>
              <div><span>Blocked<br />Anomalies</span><strong>0</strong><em className="tel-green">Zero Infringements</em></div>
            </div>
            <div className="tel-hash">
              <div className="tel-row"><code>Ledger Root Hash:</code><code className="tel-gold">SHA-256</code></div>
              <p>e3b0c44298fc1c149afbf4c8996fb92427ae41e4</p>
            </div>
            <div className="tel-row tel-foot"><span>Audited by Deloitte Haskins</span><b>ISO 27001 Certified</b></div>
          </div>

          <div className="nt-card nt-side nt-help">
            <span className="nt-icon tone-gold"><Headset size={18} /></span>
            <div>
              <b>Need Bespoke Routing?</b>
              <p>Your dedicated patron liaison officer is available 24/7 for custom multi-sig approvals and sovereign treasury escrows.</p>
              <button className="nt-link nt-link-gold" onClick={() => onAction("Secure voice")}>Connect via Secure Signal Voice <ArrowRight size={13} /></button>
            </div>
          </div>
        </aside>
      </div>

      {modal && (
        <div className="nt-overlay" onClick={() => setModal("")}>
          <div className="nt-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            {modal === "details" && (
              <>
                <h3>{current.title}</h3>
                <small>{current.time}</small>
                <p>{current.text}</p>
                <p><code>{current.meta}</code></p>
              </>
            )}
            {modal === "channels" && (
              <>
                <h3>Alert Channels</h3>
                {channels.map((c) => (
                  <label className="nt-option" key={c.name}>
                    <input type="checkbox" checked={!off.includes(c.name)}
                      onChange={() => setOff(off.includes(c.name) ? off.filter((n) => n !== c.name) : [...off, c.name])} />
                    {c.name}
                  </label>
                ))}
              </>
            )}
            {modal === "history" && (
              <>
                <h3>Archived Alerts</h3>
                {items.length === alerts.length && <p>Nothing archived yet.</p>}
                {alerts.filter((a) => !items.some((i) => i.id === a.id)).map((a) => (
                  <div className="nt-option" key={a.id}>
                    <span>{a.title}</span>
                    <button className="nt-btn" onClick={() => setItems([...items, a].sort((x, y) => x.id - y.id))}>Restore</button>
                  </div>
                ))}
              </>
            )}
            <button className="nt-btn" onClick={() => setModal("")}>Close</button>
          </div>
        </div>
      )}

      {message && <button className="nt-toast" role="status" onClick={() => setMessage("")}><FileText size={14} /> {message} ✕</button>}
    </div>
  );
}