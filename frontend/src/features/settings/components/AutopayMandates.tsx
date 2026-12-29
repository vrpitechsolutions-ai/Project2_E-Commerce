import type { Mandate } from "../services/settingsService";

export function AutopayMandates({ mandates, onToggle }: { mandates: Mandate[]; onToggle: (id: number) => void }) {
  return (
    <section className="st-card" id="autopay">
      <div className="st-head">
        <div>
          <h3>Treasury Autopay &amp; Recurring Mandates</h3>
          <p>Automated clearance rules for high-voltage utilities, cloud infrastructure, and syndicate retainers.</p>
        </div>
        <button className="st-btn gold">+ Add New Autopay Mandate</button>
      </div>

      {mandates.map((m) => (
        <div className="st-row" key={m.id}>
          <div className="st-grow">
            <strong>{m.name}</strong> <span className="st-tag">{m.tag}</span>
            {!m.active && <span className="st-tag red">Paused</span>}
            <p>Threshold: Max {m.limit} • {m.schedule}</p>
          </div>
          <button
            role="switch"
            aria-checked={m.active}
            aria-label={`Autopay for ${m.name}`}
            className="st-switch"
            onClick={() => onToggle(m.id)}
          />
          <button className="st-btn">Edit Limit</button>
        </div>
      ))}
    </section>
  );
}
