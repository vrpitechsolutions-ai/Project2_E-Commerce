import type { BankAccount } from "../services/settingsService";

type Props = { accounts: BankAccount[]; primaryId: number; onSelect: (id: number) => void };

export function BankAccounts({ accounts, primaryId, onSelect }: Props) {
  return (
    <section className="st-card" id="banks">
      <div className="st-head">
        <div>
          <h3>Settlement Bank Accounts &amp; Default Rails</h3>
          <p>Designate default accounts for inward treasury sweeps and outbound high-value clearing.</p>
        </div>
        <span className="st-tag green">All 3 Nodes Encrypted via NPCI</span>
      </div>

      {accounts.map((a) => (
        <label key={a.id} className={`st-row st-account ${a.id === primaryId ? "selected" : ""}`}>
          <input type="radio" name="primary" checked={a.id === primaryId} onChange={() => onSelect(a.id)} />
          <div className="st-grow">
            <strong>{a.name}</strong>{" "}
            <span className="st-tag">{a.id === primaryId ? "Primary Clearing Account" : a.tag}</span>
            <p>{a.details}</p>
          </div>
          <div className="st-balance">
            <small>AVAILABLE TREASURY</small>
            <b>{a.balance}</b>
          </div>
        </label>
      ))}
    </section>
  );
}
