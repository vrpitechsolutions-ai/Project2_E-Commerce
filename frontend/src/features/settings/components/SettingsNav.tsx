const groups = [
  { title: "System & Clearance", items: [
    { label: "Developer & APIs", id: "api" },
    { label: "Treasury Autopay", id: "autopay" },
    { label: "Settlement Banks", id: "banks" },
  ] },
  { title: "Governance & Security", items: [
    { label: "Multi-Sig Custody" }, { label: "IP Whitelist & Webhooks" },
    { label: "Compliance & BBPS" }, { label: "Notification Webhooks" },
  ] },
];

export function SettingsNav({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  return (
    <nav className="st-nav">
      {groups.map((g) => (
        <div key={g.title}>
          <h4>{g.title}</h4>
          {g.items.map((item) => (
            <button
              key={item.label}
              className={"id" in item && item.id === active ? "active" : ""}
              disabled={!("id" in item)}
              onClick={() => "id" in item && item.id && onSelect(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ))}
      <div className="st-card st-small">
        <strong>YubiKey HSM v5</strong>
        <p>Cryptographic physical key slot 1 paired. FIDO2 / WebAuthn ready.</p>
      </div>
    </nav>
  );
}
