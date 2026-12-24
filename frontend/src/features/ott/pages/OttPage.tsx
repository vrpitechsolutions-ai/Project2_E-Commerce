import React, { useEffect, useState } from "react";

type Category = "All" | "Financial Intelligence" | "Media & Entertainment";
type Billing = "Monthly" | "Quarterly" | "Yearly";
type Plan = { id: string; name: string; subtitle: string; short: string; price: number; seats: string; license: string; category: Category; features: string[] };

const FIN: Category = "Financial Intelligence";
const MEDIA: Category = "Media & Entertainment";
const plan = (id: string, name: string, subtitle: string, short: string, price: number, seats: string, license: string, category: Category, features: string[]): Plan =>
  ({ id, name, subtitle, short, price, seats, license, category, features });

const subscriptions: Plan[] = [
  plan("bbg", "Bloomberg Professional", "Terminal Intelligence Suite", "B", 165000, "5 Concurrent Terminals", "5 Seats", FIN, ["Live B-PIPE Direct Feed & Real-time Global Indices", "Instant Equity & FX execution desk integration", "Unlimited Sell-Side Equity Research dossiers"]),
  plan("ft", "Financial Times & Economist", "Syndicate C-Suite Access", "FT", 24999, "10 Executive Accounts", "10 Seats", FIN, ["Full Lex Column commentary & Big Read investigations", "Global Macro Economic dossiers & weekly print dispatch", "Unlimited Cross-Platform corporate library access"]),
  plan("apple", "Apple One Premier", "Enterprise & Family Tier", "A", 36500, "6 C-Suite Seats", "6 Seats", MEDIA, ["2TB iCloud Storage per seat with Private Relay", "Apple TV+ 4K HDR & Lossless Spatial Music", "Apple Arcade & Fitness+ Concierge integration"]),
  plan("nf", "Netflix & Disney+ Suite", "Executive Lounge Bundle", "N", 18499, "4 Screens / 4K HDR", "4 Screens", MEDIA, ["Simultaneous 4K Ultra HD streaming across 4 spaces", "Dolby Atmos spatial soundstage room calibration", "Zero commercial interruption with offline vault storage"]),
  plan("ti", "The Information & BoF", "Prestige Insider Dossiers", "TI", 48000, "3 Concurrent Logins", "3 Logins", FIN, ["Proprietary Silicon Valley & Wall Street M&A scoops", "Exclusive invite-only global founder video briefings", "Executive database directory & direct Slack access"]),
  plan("yt", "YouTube & Spotify HiFi", "Corporate Executive Audio", "Y", 12999, "6 Registered Devices", "6 Devices", MEDIA, ["Commercial-free YouTube with 4K offline screening", "Spotify Studio 24-bit/192kHz Hi-Res FLAC streaming", "Cross-device background listening & lossless car audio"]),
];

const bundles = [
  { ...plan("trio", "The C-Suite Global Intelligence Trio", "Bloomberg Professional + Financial Times Syndicate + The Information Executive.", "✦", 195000, "", "Bundle", FIN, []), old: 237999, save: 28, button: "Upgrade to Trio Bundle" },
  { ...plan("life", "The Ultramodern Family Lifestyle Bundle", "Apple One Premier + Netflix Ultra-HD 4K + Spotify HiFi Studio Master.", "✦", 52000, "", "Bundle", MEDIA, []), old: 67998, save: 22, button: "Upgrade to Lifestyle Bundle" },
];

// Monthly and Quarterly rates are placeholders. Use your real prices.
const rates = { Monthly: { factor: 1.25 / 12, days: 30, unit: "mo" }, Quarterly: { factor: 1.12 / 4, days: 90, unit: "qtr" }, Yearly: { factor: 1, days: 365, unit: "yr" } };
const money = (n: number) => "₹" + n.toLocaleString("en-IN");

const OTTSubscriptionsPage: React.FC = () => {
  const [billing, setBilling] = useState<Billing>("Yearly");
  const [category, setCategory] = useState<Category>("All");
  const [selectedId, setSelectedId] = useState("bbg");
  const [keycard, setKeycard] = useState(true);
  const [liaison, setLiaison] = useState(true);
  const [voucher, setVoucher] = useState(true);
  const [code, setCode] = useState("");
  const [autoDebit, setAutoDebit] = useState(true);
  const [dialog, setDialog] = useState<"review" | "change" | "bespoke" | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const all: Plan[] = [...subscriptions, ...bundles];
  const current = all.find(p => p.id === selectedId)!;
  const price = (n: number) => Math.round(n * rates[billing].factor);
  const base = price(current.price);
  const keycardPrice = keycard ? 8500 : 0;
  const discount = voucher ? Math.round(base * 0.1) : 0;
  const total = base + keycardPrice - discount;
  const visible = subscriptions.filter(p => category === "All" || p.category === category);

  const select = (p: Plan) => {
    setSelectedId(p.id);
    setDialog(null);
    setNotice(p.name + " selected.");
  };
  const applyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().toUpperCase() !== "PATRON_ELITE_10") return setNotice("Invalid voucher code.");
    setVoucher(true);
    setCode("");
  };

  const rows = (
    <>
      <div className="ott-row"><span>Base Subscription Subtotal</span><b>{money(base)}</b></div>
      <div className="ott-row"><span>Multi-Token Hardware Keycards</span><b>{money(keycardPrice)}</b></div>
      <div className="ott-row"><span>Priority Technical Liaison</span><b>{liaison ? "Complimentary" : "Not added"}</b></div>
      <div className="ott-row"><span>Institutional Rebate (10%)</span><b>−{money(discount)}</b></div>
      <div className="ott-row grand"><span>Grand Total</span><b>{money(total)}</b></div>
    </>
  );

  return (
    <div className="ott-page">
      <style>{css}</style>

      <div className="ott-breadcrumb">Home › Marketplace & Concierge › Buy Products › <b>OTT & Platform Subscriptions</b></div>

      <div className="ott-heading">
        <div>
          <h1>Executive Streaming & Platform Subscriptions</h1>
          <p>Institutional and bespoke digital access suites with direct vault settlement, multi-seat allocation, and zero-fee corporate billing.</p>
        </div>
        <button className="ott-debit" aria-pressed={autoDebit} onClick={() => setAutoDebit(!autoDebit)}>⚡ Direct Ledger<br />Auto-Debit{autoDebit ? "" : " (off)"}</button>
        <div className="ott-status"><small>ASSIGNED<br />SEATS</small><strong>24 Active</strong></div>
        <div className="ott-status"><small>VAULT DIRECT<br />DEBIT</small><strong className="ott-green">{autoDebit ? <>Enabled<br />(Tier 1)</> : "Disabled"}</strong></div>
      </div>

      <div className="ott-layout">
        <div className="ott-left">
          <section className="ott-hero">
            <div className="ott-hero-text">
              <span className="ott-badge">✪ EXCLUSIVE PATRON PASSES</span>
              <h2>Curated Intelligence & Entertainment Portfolios</h2>
              <p>Consolidated enterprise billing with direct multi-tenant provisioning. Zero foreign exchange markups on international publications.</p>
              <ul><li>4K HDR & Lossless Spatial Audio</li><li>Direct Bloomberg B-PIPE & FT Feeds</li><li>Zero-markup Corporate Settlement</li></ul>
            </div>
            <div className="ott-billing">
              <div>
                {(["Monthly", "Quarterly", "Yearly"] as Billing[]).map(b => (
                  <button key={b} className={billing === b ? "active" : ""} onClick={() => setBilling(b)}>{b}</button>
                ))}
              </div>
              <button className="ott-saving" onClick={() => setBilling("Yearly")}>✨ Save up to 35% + 15,000 Sovereign Miles</button>
            </div>
          </section>

          <div className="ott-filters">
            {(["All", FIN, MEDIA] as Category[]).map(c => (
              <button key={c} className={category === c ? "ott-btn dark" : "ott-btn"} onClick={() => setCategory(c)}>
                {c === "All" ? "All Institutional Access" : c === FIN ? "Financial Intelligence (BBG & FT)" : c}
              </button>
            ))}
            <span>Displaying: <b>{visible.length} Institutional Suites</b></span>
          </div>

          <div className="ott-grid">
            {visible.map(p => (
              <article key={p.id} className={selectedId === p.id ? "ott-card selected" : "ott-card"}>
                {p.id === "bbg" && <div className="ott-best">INSTITUTIONAL TIER • BEST VALUE</div>}
                <div className="ott-head"><i>{p.short}</i><div><h3>{p.name}</h3><small>{p.subtitle}</small></div></div>
                <div className="ott-price">{money(price(p.price))} <small>/ {rates[billing].unit}</small></div>
                <div className="ott-chips"><span>Validity: {rates[billing].days} Days</span><span>{p.seats}</span></div>
                <ul>{p.features.map(f => <li key={f}>{f}</li>)}</ul>
                <button className={selectedId === p.id ? "ott-btn dark" : "ott-btn"} onClick={() => select(p)}>{selectedId === p.id ? "Active in Checkout" : "Select Plan →"}</button>
              </article>
            ))}
          </div>

          <div className="ott-filters">
            <div><h2>Sovereign Syndicate Bundles</h2><small>Consolidated access packages engineered for executive family offices and fund principals.</small></div>
            <button className="ott-btn" onClick={() => setDialog("bespoke")}>Request Bespoke Corporate Suite ↗</button>
          </div>

          <div className="ott-grid bundles">
            {bundles.map(b => (
              <article key={b.id} className={selectedId === b.id ? "ott-card selected" : "ott-card"}>
                <div className="ott-chips"><span className="ott-green">SAVE {b.save}%</span><span>Single Tax Invoice</span></div>
                <h3>{b.name}</h3>
                <small>{b.subtitle}</small>
                <div className="ott-price">{money(price(b.price))} <s>{money(price(b.old))}</s></div>
                <small className="ott-green">+10,000 Sovereign Points</small>
                <button className="ott-btn dark" onClick={() => select(b)}>{selectedId === b.id ? "Active in Checkout" : b.button + " ⚡"}</button>
              </article>
            ))}
          </div>
        </div>

        <aside className="ott-summary">
          <div className="ott-between ott-label"><span>SETTLEMENT VOUCHER</span><code>#SUB-8821-OTT</code></div>
          <h3>Custody Ledger Order Summary</h3>
          <p>Direct institutional execution via patron custody account.</p>

          <div className="ott-product">
            <i>{current.short}</i>
            <div>
              <div className="ott-between"><b>{current.name}</b><button className="ott-link" onClick={() => setDialog("change")}>Change</button></div>
              <small>{billing} Corporate License ({current.license})</small>
              <div className="ott-price">{money(base)}.00</div>
            </div>
            <small className="ott-duration">Duration: {rates[billing].days} Days Direct Feed <span className="ott-green">• Instant Provisioning</span></small>
          </div>

          <h4>BESPOKE ADD-ONS</h4>
          <label className="ott-addon">
            <input type="checkbox" checked={keycard} onChange={() => setKeycard(!keycard)} />
            <div><div className="ott-between"><b>Encrypted Multi-Token Keycard</b><b>+ ₹8,500</b></div><small>Hardware FIDO2 biometric security keys (Pack of 5).</small></div>
          </label>
          <label className="ott-addon">
            <input type="checkbox" checked={liaison} onChange={() => setLiaison(!liaison)} />
            <div><div className="ott-between"><b>Priority 24/7 Technical Liaison</b><b className="ott-green">Complimentary</b></div><small>Dedicated desk for Patron Tier #8821 terminals.</small></div>
          </label>

          <h4>{voucher ? "PRIVILEGE VOUCHER APPLIED" : "PRIVILEGE VOUCHER"}</h4>
          {voucher ? (
            <div className="ott-voucher ott-between">
              <div><code>🏷 PATRON_ELITE_10</code><small>-10% Institutional Rebate Active</small></div>
              <button className="ott-link" onClick={() => setVoucher(false)}>Remove</button>
            </div>
          ) : (
            <form className="ott-form" onSubmit={applyVoucher}>
              <input value={code} onChange={e => setCode(e.target.value)} placeholder="Enter voucher code" />
              <button className="ott-btn">Apply</button>
            </form>
          )}

          <div className="ott-totals">{rows}</div>
          <button className="ott-btn dark ott-wide" onClick={() => setDialog("review")}>Review Subscription Order →</button>
        </aside>
      </div>

      <footer>256-BIT ENCRYPTION • SECURE SETTLEMENT • 24/7 CONCIERGE SUPPORT<span>RBI LICENSED CUSTODIAN PARTNER • AUREUS RESERVE DISCLOSURES • SYSTEM PROTOCOL V4.9</span></footer>

      {dialog && (
        <div className="ott-overlay" onClick={() => setDialog(null)}>
          <div className="ott-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <button className="ott-link" onClick={() => setDialog(null)}>Close</button>
            {dialog === "review" && <>
              <h3>{current.name}</h3>
              <p>{billing} license{autoDebit ? ", paid by ledger auto-debit" : ""}</p>
              {rows}
              <button className="ott-btn dark ott-wide" onClick={() => { setDialog(null); setNotice("Order confirmed (demo)."); }}>Confirm Order</button>
            </>}
            {dialog === "change" && <>
              <h3>Change plan</h3>
              {all.map(p => <button key={p.id} className="ott-btn ott-wide" onClick={() => select(p)}>{p.name} · {money(price(p.price))}</button>)}
            </>}
            {dialog === "bespoke" && <form onSubmit={e => { e.preventDefault(); setDialog(null); setNotice("Request sent (demo)."); }}>
              <h3>Bespoke Corporate Suite</h3>
              <div className="ott-form"><input required type="email" placeholder="Work email" /><button className="ott-btn dark">Send</button></div>
            </form>}
          </div>
        </div>
      )}
      {notice && <div className="ott-toast" role="status">{notice}</div>}
    </div>
  );
};

const css = `
.ott-page{width:100%;min-height:100vh;padding:22px 24px;background:#f8f9fb;color:#172033;font:12px/1.5 Inter,Arial,sans-serif}
.ott-page *{box-sizing:border-box}
.ott-page button{font:inherit;cursor:pointer}
.ott-page small{display:block;font-size:10px;color:#7f8998}
.ott-page h1{font-size:26px;line-height:1.25;margin:0 0 6px}
.ott-page h2{font-size:18px;margin:0 0 4px}
.ott-page h3{font-size:15px;line-height:1.35;margin:4px 0}
.ott-page h4{font-size:10px;letter-spacing:.4px;color:#737d8b;margin:18px 0 8px}
.ott-page .ott-green{color:#2f7d58}
.ott-breadcrumb{color:#7f8998;margin-bottom:14px}
.ott-heading{display:flex;flex-wrap:wrap;align-items:center;gap:20px;margin-bottom:22px}
.ott-heading>div:first-child{flex:1;min-width:280px}
.ott-page .ott-debit{border:1px solid #cfe8da;background:#eaf5ed;color:#2f7d58;border-radius:30px;padding:8px 16px;text-align:left;font-weight:600}
.ott-status{text-align:right}.ott-status strong{display:block;font-size:14px}
.ott-layout{display:grid;grid-template-columns:minmax(0,1fr) 410px;gap:22px;align-items:start}
.ott-left{min-width:0}
.ott-hero{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px;min-height:450px;padding:28px;border-radius:16px;color:#fff;background:linear-gradient(135deg,#0a1440,#102a78)}
.ott-hero-text{flex:1;min-width:220px;max-width:300px}
.ott-hero h2{font-size:24px;line-height:1.3;margin:18px 0 12px}
.ott-hero p{color:#c5d4ec}
.ott-hero ul{list-style:"✦  ";padding-left:14px;color:#f7dc9a;font-weight:600}
.ott-hero li{margin-top:16px}
.ott-badge{display:inline-block;padding:7px 12px;border:1px solid #668ebd;border-radius:25px;color:#ffe19a;font-weight:700;font-size:10px}
.ott-billing{width:270px;max-width:100%;padding:8px;border-radius:16px;background:#ffffff14}
.ott-billing>div{display:flex}
.ott-billing button{flex:1;border:0;background:none;color:#fff;border-radius:25px;padding:8px}
.ott-billing button.active{background:#fff;color:#0b1b3a;font-weight:700}
.ott-billing .ott-saving{width:100%;margin-top:8px;background:#ffffff26;color:#ffe6a5;font-size:10px}
.ott-filters{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:22px 0 14px}
.ott-page .ott-btn{border:1px solid #cfd4dd;background:#fff;color:#172033;border-radius:30px;padding:9px 15px;font-weight:600}
.ott-page .ott-btn.dark{background:#0b1b3a;border-color:#0b1b3a;color:#fff}
.ott-page .ott-wide{width:100%;margin-top:10px;padding:13px}
.ott-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.ott-grid.bundles{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.ott-card{display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:14px}
.ott-card.selected{border:2px solid #b9944d}
.ott-card>.ott-btn{margin-top:auto}
.ott-card ul{padding-left:16px;color:#4b5565;font-size:11px}
.ott-card li{margin-bottom:8px}
.ott-best{background:#c99a2e;color:#fff;border-radius:6px;padding:5px 8px;font-size:9px;font-weight:700}
.ott-head{display:flex;gap:9px}
.ott-page i{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:9px;background:#101d3a;color:#e8c477;font-style:normal;font-weight:700}
.ott-price{font-size:22px;font-weight:700}.ott-price small{display:inline}.ott-price s{font-size:12px;color:#98a0ad}
.ott-chips{display:flex;gap:6px}.ott-chips span{background:#eef1f8;border-radius:6px;padding:5px 8px;font-size:10px}
.ott-summary{width:100%;padding:20px;background:#fff;border:1px solid rgba(197,198,207,.6);border-radius:16px;box-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1)}
.ott-summary>p{color:#8a929f;margin:0 0 16px;border-bottom:1px solid #edf0f3;padding-bottom:12px}
.ott-summary h3{font-size:18px}
.ott-between{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.ott-label{font-size:10px;color:#737d8b}.ott-label code{color:#8a6d32;font-weight:700}
.ott-product{display:grid;grid-template-columns:36px minmax(0,1fr);gap:4px 10px;padding:14px;border:1px solid #e9ecf1;border-radius:12px;background:#f7f9fb}
.ott-duration{grid-column:1/-1;margin-top:6px}
.ott-page .ott-link{border:0;background:none;padding:0;color:#8a6d32;font-weight:700}
.ott-addon{display:flex;gap:10px;padding:12px;margin-bottom:8px;border:1px solid #edf0f3;border-radius:10px;cursor:pointer}
.ott-addon input{accent-color:#0b1b3a;width:15px;height:15px;flex:none}
.ott-addon>div{flex:1}
.ott-voucher{align-items:center;background:#fff8e8;border:1px solid #f3e6c4;border-radius:8px;padding:12px}
.ott-totals{margin-top:16px;border-top:1px solid #edf0f3;padding-top:8px}
.ott-row{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:5px 0;color:#667085}
.ott-row b{color:#172033;white-space:nowrap}
.ott-row.grand{border-top:1px solid #e9edf2;margin-top:8px;padding-top:12px;font-weight:700;color:#172033;font-size:14px}
.ott-row.grand b{font-size:22px}
.ott-form{display:flex;gap:8px}.ott-form input{flex:1;min-width:0;padding:9px;border:1px solid #cfd4dd;border-radius:8px}
.ott-page footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-top:28px;font-size:10px;color:#8a929f}
.ott-overlay{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:#0008}
.ott-modal{width:min(420px,100%);max-height:85vh;overflow:auto;padding:20px;border-radius:16px;background:#fff}
.ott-modal>.ott-link{float:right}
.ott-toast{position:fixed;right:20px;bottom:20px;z-index:1001;padding:12px 18px;border-radius:10px;background:#0b1b3a;color:#fff}
@media(max-width:1180px){.ott-layout{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.ott-page{padding:12px}}
`;

export default OTTSubscriptionsPage;