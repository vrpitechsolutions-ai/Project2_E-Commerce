import { useState } from "react";
import type { Settings } from "../services/settingsService";

export function ApiCredentials({ data }: { data: Settings }) {
  const [show, setShow] = useState(false);
  const max = Math.max(...data.apiCalls.map((c) => c.calls));
  const copy = (text: string) => navigator.clipboard.writeText(text);

  return (
    <section className="st-card" id="api">
      <h3>Institutional API Credentials <span className="st-tag green">Production Rail • Live</span></h3>
      <p>Cryptographic keys for ERP, SAP HANA, and automated treasury disbursement integrations.</p>

      <div className="st-keys">
        <div>
          <label htmlFor="clientId">Client public identifier</label>
          <div className="st-field">
            <input id="clientId" readOnly value={data.clientId} />
            <button onClick={() => copy(data.clientId)}>Copy</button>
          </div>
        </div>
        <div>
          <label htmlFor="secret">Live secret key (production)</label>
          <div className="st-field">
            <input id="secret" readOnly type={show ? "text" : "password"} value={data.secretKey} />
            <button onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
            <button onClick={() => copy(data.secretKey)}>Copy</button>
          </div>
        </div>
      </div>

      <h4>Daily API Calls (Last 7 Days)</h4>
      <div className="st-chart">
        {data.apiCalls.map((c) => (
          <div key={c.day}>
            <small>{c.calls}k</small>
            <span className={c.calls === max ? "peak" : ""} style={{ height: (c.calls / max) * 80 }} />
            <small>{c.day}</small>
          </div>
        ))}
      </div>
      <div className="st-stats">
        <span>Error Rate: <b>0.001%</b></span>
        <span>Uptime: <b>99.999%</b></span>
        <span>Active Webhooks: <b>12</b></span>
        <span>Clearance: <b>Instant (T+0)</b></span>
      </div>
    </section>
  );
}
