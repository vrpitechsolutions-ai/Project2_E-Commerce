import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { getSettings, type Settings } from "../services/settingsService";
import "../settings.css";

const icons = {
  home: "M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  check: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v5M12 16h.01",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  autopay: "M4 4h16v14H4zM8 11l3 3 5-6M2 21h20",
  bank: "M3 6h18v13H3zM3 10h18M15 14h3",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
  network: "M12 3v18M4 7l16 10M20 7L4 17",
  building: "M5 21V8h14v13M9 8V4h6v4M9 13h6M9 17h6",
  bell: "M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4",
  copy: "M9 9h11v12H9zM5 15H4V3h11v2",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  refresh: "M4 12a8 8 0 1 0 3-6M4 4v5h5",
  bolt: "M13 2L5 14h6l-1 8 9-13h-6z",
  plane: "M10 4l2-1 2 7 7 3v2l-7-1-1 5 2 1v1l-3-1-3 1v-1l2-1-1-5-6 1v-2l7-3z",
  cloud: "M7 18a4 4 0 0 1 0-8 5 5 0 0 1 10 1 3.5 3.5 0 0 1 0 7zM10 14h5",
  gavel: "M13 3l7 7M10 6l7 7M15 8l-9 9M4 21h10",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  plus: "M12 5v14M5 12h14",
  badge: "M12 2l2.4 2.2 3.2-.2.6 3.2 2.7 1.8-1.3 3 1.3 3-2.7 1.8-.6 3.2-3.2-.2L12 22l-2.4-2.2-3.2.2-.6-3.2-2.7-1.8 1.3-3-1.3-3 2.7-1.8.6-3.2 3.2.2zM8.5 12l2.5 2.5 4.5-5",
};

function Icon({ name, size = 16 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

const mandateIcons = ["bolt", "plane", "cloud", "gavel"] as const;
const accountTags = ["Primary Clearing Account", "Secondary Payroll Rail", "FX & International Clearing"];
const STORE = "aureus-settings";

type Popup = { kind: "limit"; id: number } | { kind: "mandate" } | { kind: "account" } | null;

function download(name: string, content: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function SettingsPage() {
  const [data, setData] = useState<Settings | null>(null);
  const [active, setActive] = useState("api");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [popup, setPopup] = useState<Popup>(null);
  const [log, setLog] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    getSettings().then((fresh) => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}");
        setData({ ...fresh, ...saved });
      } catch {
        setData(fresh);
      }
    });
  }, []);

  if (!data) return <p>Loading...</p>;

  const record = (action: string) => setLog((old) => [...old, `"${new Date().toISOString()}","${action.replace(/"/g, '""')}"`]);
  const change = (next: Settings, action: string) => {
    setData(next);
    setDirty(true);
    record(action);
    setMessage(`${action}. Click Save Configuration to keep it.`);
  };
  const goTo = (id: string) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };
  const copy = (text: string) => navigator.clipboard.writeText(text).then(() => setMessage("Copied"));

  const save = () => {
    const { mandates, accounts, primaryAccountId } = data;
    try {
      localStorage.setItem(STORE, JSON.stringify({ mandates, accounts, primaryAccountId }));
      setDirty(false);
      record("Configuration saved");
      setMessage("Saved in this browser");
    } catch {
      setMessage("Could not save in this browser");
    }
  };
  const exportLog = () => download("audit-log.csv", ["Time,Action", ...log].join("\n"));
  const regenerate = () => {
    if (!window.confirm("Replace the current secret key with a new sample key?")) return;
    const random = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    setData({ ...data, secretKey: `sk_demo_${random}` });
    record("Sample secret key regenerated");
    setMessage("New sample key created (not saved, resets on refresh)");
  };
  const toggle = (id: number) => {
    const m = data.mandates.find((x) => x.id === id)!;
    change({ ...data, mandates: data.mandates.map((x) => (x.id === id ? { ...x, active: !x.active } : x)) },
      `${m.name} ${m.active ? "paused" : "resumed"}`);
  };
  const setPrimary = (id: number) =>
    change({ ...data, primaryAccountId: id }, `Primary account set to ${data.accounts.find((a) => a.id === id)!.name}`);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const money = (value: string) => `₹${Number(value).toLocaleString("en-IN")}`;
    const nextId = (list: { id: number }[]) => Math.max(0, ...list.map((x) => x.id)) + 1;

    if (popup?.kind === "limit") {
      const limit = `${money(get("limit"))} / bill`;
      const name = data.mandates.find((m) => m.id === popup.id)!.name;
      change({ ...data, mandates: data.mandates.map((m) => (m.id === popup.id ? { ...m, limit } : m)) },
        `${name} limit changed to ${limit}`);
    } else if (popup?.kind === "mandate") {
      const date = new Date(get("date")).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
      const mandate = {
        ...data.mandates[0],
        id: nextId(data.mandates), name: get("name"), tag: get("tag"), active: true,
        limit: `${money(get("limit"))} / bill`,
        schedule: `Next Debit: ${date} (Est. ${money(get("estimate"))})`,
      };
      change({ ...data, mandates: [...data.mandates, mandate] }, `Mandate added: ${mandate.name}`);
    } else if (popup?.kind === "account") {
      const account = {
        ...data.accounts[0],
        id: nextId(data.accounts), name: get("name"), tag: "Settlement Account",
        details: `A/C •••• ${get("last4")} | IFSC: ${get("ifsc").toUpperCase()}`, balance: "₹0.00",
      };
      change({ ...data, accounts: [...data.accounts, account] }, `Account linked: ${account.name}`);
    }
    setPopup(null);
  };

  const navItem = (id: string, icon: keyof typeof icons, label: string, badge?: ReactNode) => (
    <button className={active === id ? "active" : ""} onClick={() => goTo(id)}>
      <Icon name={icon} /> {label} {badge}
    </button>
  );
  const peak = Math.max(...data.apiCalls.map((c) => c.calls));

  return (
    <div className="st-page">
      <nav className="st-crumbs">
        <Icon name="home" size={14} /> Home <i>/</i> Platform Administration <i>/</i>
        <b>Settings &amp; Sovereign Protocols</b>
      </nav>

      <header className="st-header">
        <div className="st-title">
          <h1>Institutional Settings &amp; Developer<br />Rails</h1>
          <p>Configure multi-currency clearance APIs, automated treasury e-mandates, and verified sovereign settlement accounts.</p>
        </div>
        <div className="st-actions">
          <button className="st-btn pill outline" onClick={exportLog}>
            <Icon name="download" /> Audit Logs Export
          </button>
          <button className="st-btn pill gold" onClick={save}>
            <Icon name="check" /> {dirty ? "Save Configuration •" : "Save Configuration"}
          </button>
        </div>
      </header>

      <div className="st-notice">
        <span className="st-ico">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" />
          </svg>
        </span>
        <div className="st-grow">
          <div className="st-between">
            <b>SECURITY NOTICE: HARDWARE SECURITY MODULE (HSM) LEVEL 4 ENFORCED</b>
            <span>Audit Sync: Today at 04:15 UTC</span>
          </div>
          Any API secret regeneration or Autopay threshold elevation (&gt; ₹5,00,000) mandates Multi-Signature
          biometric approval by Patron Custodian. Cryptographic tamper protection is actively monitoring this session.
        </div>
      </div>

      <div className="st-layout">
        <aside className="st-nav">
          <h4>System &amp; Clearance</h4>
          {navItem("api", "code", "Developer & APIs", <em className="dot" />)}
          {navItem("autopay", "autopay", "Treasury Autopay",
            <em className="st-tag gold">{data.mandates.filter((m) => m.active).length} Active</em>)}
          {navItem("banks", "bank", "Settlement Banks", <em className="st-tag">✓ {data.accounts.length}</em>)}
          <h4>Governance &amp; Security</h4>
          <button disabled><Icon name="lock" /> Multi-Sig Custody</button>
          <button disabled><Icon name="network" /> IP Whitelist &amp; Webhooks</button>
          <button disabled><Icon name="building" /> Compliance &amp; BBPS</button>
          <button disabled><Icon name="bell" /> Notification Webhooks</button>
          <div className="st-card st-yubi">
            <b><Icon name="badge" size={17} /> YubiKey HSM v5</b>
            <p>Cryptographic physical key slot 1 paired. FIDO2 / WebAuthn ready.</p>
            <code>ID: YBK-9022-L4</code>
          </div>
        </aside>

        <div className="st-content">
          <section id="api" className="st-card api">
            <div className="api-head">
              <div>
                <h3>Institutional API Credentials <span className="api-live">● Production Rail • Live</span></h3>
                <p>Cryptographic keys for ERP, SAP HANA, and automated treasury disbursement integrations.</p>
              </div>
              <span className="api-tls">TLS 1.3 • PGP Enforced</span>
            </div>

            <div className="api-keys">
              <div>
                <div className="api-label"><b>CLIENT PUBLIC IDENTIFIER</b></div>
                <div className="api-field">
                  <span>{data.clientId}</span>
                  <button title="Copy" onClick={() => copy(data.clientId)}><Icon name="copy" /></button>
                </div>
              </div>
              <div>
                <div className="api-label">
                  <b>LIVE SECRET KEY<br />(PRODUCTION)</b>
                  <small>Rate Limit: 10,000<br />req/min</small>
                </div>
                <div className="api-field">
                  <span>{show ? data.secretKey : "sk_live_sovereign_" + "•".repeat(24)}</span>
                  <button title="Show or hide" onClick={() => setShow(!show)}><Icon name="eye" /></button>
                  <button title="Copy" onClick={() => copy(data.secretKey)}><Icon name="copy" /></button>
                  <button title="Regenerate" onClick={regenerate}><Icon name="refresh" /></button>
                </div>
              </div>
            </div>

            <div className="api-box">
              <div className="api-head plain">
                <div>
                  <b>Daily API Calls &amp; Latency Telemetry (Last 7 Days)</b>
                  <p>Aggregate Volume: <strong>1.84M Calls</strong> • Global Average Latency: <em>24ms</em></p>
                </div>
                <div className="api-legend"><i /> Volume <i className="gold" /> Peak Load</div>
              </div>
              <div className="api-chart">
                {data.apiCalls.map((c) => (
                  <div key={c.day} className={c.calls === peak ? "peak" : c.calls < 150 ? "low" : ""}>
                    <small>{c.calls}k{c.calls === peak && " ★"}</small>
                    <span style={{ height: c.calls < 150 ? c.calls * 0.22 : 47 }} />
                    <label>{c.day}</label>
                  </div>
                ))}
              </div>
              <div className="api-stats">
                <div>Error Rate:<br /><code className="ok">0.001%</code></div>
                <div>Uptime Rail:<br /><code>99.999%</code></div>
                <div>Active Webhooks: <code>12<br />Endpoints</code></div>
                <div>Clearance Window: <code>Instant<br />(T+0)</code></div>
              </div>
            </div>
          </section>

          <section id="autopay" className="st-card ap">
            <div className="ap-head">
              <div>
                <h3>Treasury Autopay &amp; Recurring Mandates</h3>
                <p>Automated clearance rules for high-voltage utilities, cloud infrastructure, and syndicate retainers.</p>
              </div>
              <button className="ap-add" onClick={() => setPopup({ kind: "mandate" })}>
                <Icon name="plus" /> + Add New Autopay Mandate
              </button>
            </div>

            {data.mandates.map((m, i) => {
              const [when, note = ""] = m.schedule.split(" (");
              const [label, date] = when.split(": ");
              return (
                <div className={m.active ? "ap-row" : "ap-row paused"} key={m.id}>
                  <span className="ap-icon"><Icon name={mandateIcons[i % 4]} /></span>
                  <div className="ap-info">
                    <div className="ap-title">
                      <b>{m.name}</b>
                      <span className="ap-tag">{m.tag}</span>
                      {!m.active && <span className="ap-paused">PAUSED</span>}
                    </div>
                    <div className="ap-meta">
                      <div>Threshold: <code>Max ₹<br />{m.limit.replace("₹", "")}</code></div>
                      <i>•</i>
                      <div className="ap-debit">
                        <span className="ap-date">{label}: <strong>{date}</strong></span>
                        {note && <span>({note.replace("₹", "₹ ")}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="ap-actions">
                    <button role="switch" aria-checked={m.active} aria-label={m.name} className="st-switch" onClick={() => toggle(m.id)} />
                    {!m.active && <button className="ap-btn resume" onClick={() => toggle(m.id)}>Resume</button>}
                    <button className="ap-btn" onClick={() => setPopup({ kind: "limit", id: m.id })}>Edit Limit</button>
                    {m.active && (
                      <button className="ap-receipt" title="Statement"
                        onClick={() => download(`statement-${m.id}.txt`, `SAMPLE STATEMENT\n\n${m.name}\nLimit: ${m.limit}\n${m.schedule}`)}>
                        <Icon name="receipt" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>

          <section id="banks" className="st-card bk">
            <div className="bk-head">
              <div>
                <h3>Settlement Bank Accounts &amp; Default Rails</h3>
                <p>Designate default accounts for inward treasury sweeps and outbound high-value clearing.</p>
              </div>
              <span className="bk-secure">
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="11" fill="currentColor" />
                  <path d="M7 12l3.5 3.5L17 9" fill="none" stroke="#fff" strokeWidth="3" />
                </svg>
                <span>All {data.accounts.length} Nodes Encrypted<br />via NPCI</span>
              </span>
            </div>

            {data.accounts.map((a, i) => {
              const primary = a.id === data.primaryAccountId;
              const rupee = a.balance.startsWith("₹");
              return (
                <div className={primary ? "bk-row selected" : "bk-row"} key={a.id}>
                  <input type="radio" name="primary" aria-label={a.name} checked={primary} onChange={() => setPrimary(a.id)} />
                  <div className="bk-info">
                    <div className="bk-title">
                      <b>{a.name}</b>
                      <span className="bk-tag">{primary ? accountTags[0] : i === 0 ? a.tag : accountTags[i] ?? a.tag}</span>
                    </div>
                    <code>{a.details}</code>
                  </div>
                  <div className="bk-balance">
                    <small>AVAILABLE TREASURY</small>
                    {rupee ? (
                      <b>₹<br />{a.balance.slice(1)}</b>
                    ) : (
                      <b>{a.balance.replace(" USD eq.", "")}<br />USD eq.</b>
                    )}
                  </div>
                  {primary ? (
                    <span className="bk-lock"><Icon name="lock" /></span>
                  ) : (
                    <button className="bk-set" onClick={() => setPrimary(a.id)}>Set as<br />Primary</button>
                  )}
                </div>
              );
            })}

            <button className="bk-add" onClick={() => setPopup({ kind: "account" })}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M10 8H7a4 4 0 0 0 0 8h3M14 8h3a4 4 0 0 1 4 4M8 12h8M18 15v6M15 18h6" />
              </svg>
              + Link Another Sovereign Bank Account
            </button>
          </section>
        </div>
      </div>

      <footer className="st-footer">
        <div className="st-footer-left">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 10V8a6 6 0 0 1 12 0v2h2v12H4V10zm3 0h6V8a3 3 0 0 0-6 0z" />
          </svg>
          <p>256-BIT ENCRYPTION • RBI LICENSED CUSTODIAN PARTNER • HSM LEVEL 4 PROTECTED • BBPS &amp; NPCI CERTIFIED • SYSTEM ACTIVE: 99.999% SLA</p>
        </div>
        <p className="st-footer-right">© 2025 Aureus Reserve SA. Geneva • Mumbai • London.<br />All Sovereign Rights Reserved.</p>
      </footer>

      {popup && (
        <div className="st-overlay">
          <form className="st-modal" onSubmit={submit}>
            {popup.kind === "limit" && (
              <>
                <h3>Edit limit</h3>
                <label>New limit per bill (₹)<input name="limit" type="number" min="1" max="500000" required autoFocus /></label>
                <p>Limits above ₹5,00,000 need Multi-Signature approval.</p>
              </>
            )}
            {popup.kind === "mandate" && (
              <>
                <h3>Add autopay mandate</h3>
                <label>Name<input name="name" required autoFocus /></label>
                <label>Category<input name="tag" required /></label>
                <label>Limit per bill (₹)<input name="limit" type="number" min="1" max="500000" required /></label>
                <label>Next debit date<input name="date" type="date" required /></label>
                <label>Estimated amount (₹)<input name="estimate" type="number" min="1" required /></label>
              </>
            )}
            {popup.kind === "account" && (
              <>
                <h3>Link bank account</h3>
                <label>Bank and account name<input name="name" required autoFocus /></label>
                <label>Last 4 digits of account<input name="last4" pattern="[0-9]{4}" maxLength={4} required /></label>
                <label>IFSC code<input name="ifsc" pattern="[A-Za-z]{4}0[A-Za-z0-9]{6}" maxLength={11} required /></label>
              </>
            )}
            <div className="st-modal-actions">
              <button type="button" className="st-btn" onClick={() => setPopup(null)}>Cancel</button>
              <button type="submit" className="st-btn gold">Confirm</button>
            </div>
          </form>
        </div>
      )}

      {message && <button className="st-toast" role="status" onClick={() => setMessage("")}>{message} ✕</button>}
    </div>
  );
}