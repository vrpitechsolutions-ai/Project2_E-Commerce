
import { useMemo, useState } from "react";
import "./Treasury.css";

import {
  Landmark,
  Shield,
  QrCode,
  Eye,
  EyeOff
} from "lucide-react";

const money = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

const sources = [
  { id: "hdfc", icon: "landmark", name: "HDFC Bank Infinia Corporate", detail: "A/C **** 3410 | Instant NetBanking & UPI", badge: "Primary Source" },
  { id: "icici", icon: "shield", name: "ICICI Bank Sovereign Elite", detail: "A/C **** 4569 | Direct IMPS", badge: "Active" },
  { id: "upi", icon: "qr", name: "UPI 2.0 / BharatQR", detail: "Auto-debit mandate | Cap ₹1,00,000", badge: "Mandate" },
];

const initialTransactions = [
  { name: "Wallet Top-up via HDFC Infinia", detail: "RTGS: HDFC-INFINIA-3421", date: "Today, 14:15", amount: 50000, status: "Completed", type: "Added", icon: "▤" },
  { name: "Taj Palace Dining & Concierge", detail: "Premium Dining", date: "Yesterday, 21:30", amount: -18450, status: "Settled", type: "Spent", icon: "♜" },
  { name: "Cashback Accrual - Luxury Travel", detail: "Sovereign Partner", date: "27 Oct, 11:00", amount: 1250, status: "Credited", type: "Cashback", icon: "✧" },
  { name: "Oberoi Aviation Fuel Clearance", detail: "VIP Hangar Authorization", date: "24 Oct, 09:12", amount: -75000, status: "Settled", type: "Spent", icon: "✈" },
];

export default function Treasury() {
  const [balance, setBalance] = useState(0);
  const [showBalance, setShowBalance] = useState(true);
  const [amount, setAmount] = useState("5000");
  const [source, setSource] = useState("hdfc");
  const [filter, setFilter] = useState("All");
  const [transactions, setTransactions] = useState(initialTransactions);
  const [autoReload, setAutoReload] = useState(true);
  const [modal, setModal] = useState("");
  const [withdraw, setWithdraw] = useState("");
  const [bank, setBank] = useState("");
  const [account, setAccount] = useState("");
  const [banks, setBanks] = useState(sources);
  const [notice, setNotice] = useState("");
  const [redeemed, setRedeemed] = useState(false);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  };

  const visibleTransactions = useMemo(
    () => filter === "All" ? transactions : transactions.filter(t => t.type === filter),
    [filter, transactions]
  );

  const addTransaction = (name: string, value: number, type: string) => {
    setTransactions(old => [{
      name,
      detail: "Sovereign Wallet Transaction",
      date: "Just now",
      amount: value,
      status: type === "Spent" ? "Settled" : "Completed",
      type,
      icon: type === "Spent" ? "↗" : "▤"
    }, ...old]);
  };

  const topUp = () => {
    const value = Number(amount);

    if (!value || value < 1 || value > 10000000)
      return showNotice("Enter a valid amount (maximum ₹1 crore).");

    setBalance(old => old + value);
    addTransaction(`Wallet Top-up via ${banks.find(b => b.id === source)?.name}`, value, "Added");
    showNotice(`${money(value)} added successfully.`);
  };

  const withdrawMoney = () => {
    const value = Number(withdraw);

    if (!value || value <= 0 || value > balance)
      return showNotice("Enter a valid amount within your wallet balance.");

    setBalance(old => old - value);
    addTransaction("Wallet Withdrawal to Bank", -value, "Spent");
    setModal("");
    setWithdraw("");
    showNotice("Withdrawal demo completed.");
  };

  const addBank = () => {
    if (!bank.trim() || !account.trim())
      return showNotice("Enter bank name and account details.");

    const id = `bank-${Date.now()}`;

    setBanks(old => [...old, {
      id,
      icon: "▥",
      name: bank,
      detail: account,
      badge: "New"
    }]);

    setSource(id);
    setBank("");
    setAccount("");
    setModal("");
    showNotice("Payment source added.");
  };

  const downloadStatement = () => {
    const rows = [
      ["Transaction", "Date", "Amount", "Status"],
      ...transactions.map(t => [t.name, t.date, t.amount, t.status])
    ];

    const csv = rows.map(row => row.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");

    link.href = url;
    link.download = "Treasury-Statement.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const redeem = () => {
    if (redeemed) return;

    setRedeemed(true);
    setBalance(old => old + 3450);
    addTransaction("Patron Rewards Redemption", 3450, "Cashback");
    showNotice("₹3,450 rewards credited.");
  };

  return (
    <div className="treasury">

      <header className="tr-heading">
        <div>
          <div className="heading-title">
            <h1>Sovereign Wallet &amp; Escrow Liquidity</h1>
            <span className="live">● Live Node</span>
          </div>

          <p>
            Instant NPCI 24/7 liquidity, multi-source top-ups, tiered<br />
            KYC custody, and automated cashbook accruals.
          </p>
        </div>

        <div className="tr-heading-actions">
          <button onClick={() => setAutoReload(!autoReload)}>
            ↻ Auto-Reload: {autoReload ? "Active" : "Inactive"} (Threshold ₹50,000)
          </button>

          <button onClick={downloadStatement}>
            ▤ Download Statement
          </button>
        </div>
      </header>

      <div className="tr-grid">
        <main className="tr-main">

          <section className="wallet">
            <div className="wallet-top">
              <strong>▣ &nbsp; Aureus Sovereign Wallet</strong>
              <small>● ACTIVE NODE &nbsp; AUR-WLT-98214</small>
            </div>

         <label>AVAILABLE WALLET BALANCE</label>

<div className="wallet-balance-display">
  <h2>
    {showBalance ? money(balance) : "₹••••••"}
  </h2>

  <button
    type="button"
    className="wallet-balance-toggle"
    onClick={() => setShowBalance(!showBalance)}
    aria-label={showBalance ? "Hide balance" : "Show balance"}
  >
    {showBalance ? (
      <EyeOff size={23} />
    ) : (
      <Eye size={23} />
    )}
  </button>
</div>

            <span className="liquidity">
              ◉ 300% RBI Escrow Backing • T+0 Instant Liquidity
            </span>

            <div className="limits">
              <div>
                Daily Limit <b>₹15,14,750 / ₹20,00,000</b>
                <i><span style={{ width: "76%" }} /></i>
              </div>

              <div>
                Monthly Cumulative Spend <b>₹12,40,800.00</b>
                <i><span style={{ width: "48%" }} /></i>
              </div>
            </div>

            <div className="wallet-actions">
              <button
                className="gold"
                onClick={() => document.getElementById("topup")?.scrollIntoView({ behavior: "smooth" })}
              >
                ＋ Add Money
              </button>

              <button className="outline" onClick={() => setModal("withdraw")}>
                ⇧ Withdraw to Bank
              </button>

              <span>◉ Auto-Sweep Rules</span>
            </div>
          </section>

          <section className="tr-card" id="topup">
            <div className="card-heading">
              <div>
                <h2>Instant Top-Up &amp; Liquidity Load</h2>
                <p>Immediate credit via RBI-authorized real-time clearing rails.</p>
              </div>

              <span className="tag">T+0 Clearing</span>
            </div>

            <label className="tr-label">Specify Top-up Amount</label>

            <div className="amount-field">
              ₹ <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
              <small>INR</small>
            </div>

            <label className="tr-label">Quick Presets:</label>

            <div className="presets">
              {[500, 1000, 2000, 5000, 10000].map(n =>
                <button
                  className={Number(amount) === n ? "chosen" : ""}
                  key={n}
                  onClick={() => setAmount(String(n))}
                >
                  ₹{n.toLocaleString("en-IN")}
                </button>
              )}
            </div>

            <button className="custom" onClick={() => setAmount("")}>
              Custom Amount
            </button>

            <label className="tr-label source-label">
              Select Authorized Custody Liquidity Source
            </label>

            <div className="sources">
              {banks.map(b => (
                <button
                  key={b.id}
                  className={`source ${source === b.id ? "selected" : ""}`}
                  onClick={() => setSource(b.id)}
                >
                  <span className={`radio ${source === b.id ? "radio-selected" : ""}`} />

               <span className="source-icon">
 {b.icon === "landmark" ? (
    <Landmark size={21} />
  ) : b.icon === "shield" ? (
    <Shield size={21} />
  ) : (
    <QrCode size={21} />
  )}
</span>

                  <span className="source-info">
                    <b>{b.name}</b>
                    <small>{b.detail}</small>
                  </span>

                  <span className="source-tag">{b.badge}</span>
                </button>
              ))}
            </div>

            <button className="add-source" onClick={() => setModal("bank")}>
              ⊕ &nbsp; Add New Payment Source
            </button>

            <button className="proceed" onClick={topUp}>
              ♙ &nbsp; Proceed to Add {money(Number(amount) || 0)}
            </button>

            <p className="security">
              256-BIT HARDWARE SECURITY MODULE (HSM) VERIFICATION • ZERO TRANSACTION CHARGES
            </p>
          </section>

          <section className="tr-card transaction-card">
            <div className="transaction-heading">
              <div>
                <h2>Recent Wallet Transactions</h2>
                <p>Real-time settlement stream with T+0 hash stamps.</p>
              </div>

              <div className="transaction-actions">
                <div className="filters">
                  {["All", "Added", "Spent", "Cashback"].map(f => (
                    <button
                      key={f}
                      className={filter === f ? "active" : ""}
                      onClick={() => setFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>

              <button
  className="view-all"
  onClick={() => setFilter("All")}>
  <span className="view-all-text">View All</span>
  <span className="view-all-arrow">→</span>
</button>
              </div>
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Transaction Particulars</th>
                    <th>Timestamp</th>
                    <th>Volume</th>
                    <th>Escrow Status</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleTransactions.map((t, i) => (
                    <tr key={i}>
                      <td>
                        <b>{t.icon} &nbsp; {t.name}</b>
                        <small>{t.detail}</small>
                      </td>

                      <td>{t.date}</td>

                      <td className={t.amount >= 0 ? "positive" : ""}>
                        {t.amount >= 0 ? "+" : "-"}
                        {money(Math.abs(t.amount))}
                      </td>

                      <td>
                        <span className="status">{t.status}</span>
                      </td>
                    </tr>
                  ))}

                  {!visibleTransactions.length && (
                    <tr>
                      <td colSpan={4}>No transactions found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="table-footer">
              Showing {visibleTransactions.length} of {transactions.length} Sovereign Escrow Ledger Records
            </p>
          </section>

        </main>

        <aside className="tr-side">

          <section className="tr-card kyc">
            <h2>KYC &amp; Custody Clearance Level</h2>

            <div className="standing">
              <small>CURRENT STANDING</small>

              <div className="standing-row">
                <svg viewBox="0 0 24 24" width="23" height="23">
                  <path
                    d="M12 2L21 6V11C21 16 17 20 12 22C7 20 3 16 3 11V6L12 2Z"
                    fill="#806515"
                  />
                  <path
                    d="M8 12L10.5 14.5L16 9"
                    stroke="white"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>

                <b>Tier 2: Verified Sovereign Patron</b>
              </div>
            </div>

            <div className="progress-text">
              Tier 3 Custody Readiness <b>75% Complete</b>
            </div>

            <div className="progress"><span /></div>

            <div className="kyc-item">
              🟢
              <div>
                <b>Aadhaar Biometric &amp; PAN Verification</b>
                <small>UIDAI &amp; NSDL cryptographically verified (Completed)</small>
              </div>
            </div>

            <div className="kyc-item">
              🟢
              <div>
                <b>Video KYC &amp; Liveness Telemetry</b>
                <small>Executive compliance officer certified (Completed)</small>
              </div>
            </div>

            <div className="kyc-item">
              🟡
              <div>
                <b>Board Resolution &amp; Entity POA Upload</b>
                <small>Required for Unlimited ₹1 Crore/day Tier 3 Custody</small>
              </div>
            </div>

            <p className="upgrade">
              Upgrade to Sovereign Infinite (Tier 3) for unlimited monthly load limits and zero counterparty escrow thresholds.
            </p>

            <button className="navy-button" onClick={() => setModal("kyc")}>
              ♙ Complete Enterprise KYC
            </button>
          </section>

          <section className="tr-card rewards">
            <div className="reward-head">
              <b>♛ PATRON REWARDS</b>
              <small>Tier 2 Multiplier<br />1.5x</small>
            </div>

            <p>Total Lifetime Cashback Earned</p>
            <h2>₹34,850.00 <span>✧</span></h2>

            <div className="reward-stats">
              <div>
                <small>This Month</small>
                <b>₹3,450.00</b>
                <small>+18% vs last month</small>
              </div>

              <div>
                <small>Redeemable Balance</small>
                <b>₹8,250.00</b>
                <small>Patron Loyalty</small>
              </div>
            </div>

            <button
              className="gold full"
              disabled={redeemed}
              onClick={redeem}
            >
              {redeemed ? "Rewards Redeemed" : "✧ Redeem to Wallet"}
            </button>

            <button
              className="custom full"
              onClick={() => showNotice("Gold conversion is not connected yet.")}
            >
              ♢ Convert to Sovereign Gold Bullion
            </button>
          </section>

          <section className="tr-card protection">
            <h2 className="protection-title">
              <span className="protection-icon">
                <svg viewBox="0 0 24 24" width="20" height="20">
                  <path
                    d="M12 2L21 6V11C21 16 17 20 12 22C7 20 3 16 3 11V6L12 2Z"
                    fill="#E5C367"
                  />
                  <path
                    d="M8 12L10.5 14.5L16 9"
                    stroke="#142B4A"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              RBI Mandated Escrow Protection
            </h2>

            <p>
              All wallet balances are held in 100% liquid statutory custody with Tier-1 scheduled commercial banks under Section 4 of the Payment and Settlement Systems Act, 2007.
            </p>

           <ul className="protection-list">
  <li>
    <span className="protection-check">♧</span>
    <span>Level 4 Hardware Security Module (HSM)</span>
  </li>
  <li>
    <span className="protection-check">♧</span>
    <span>Zero-day Fraud Protection Guarantee</span>
  </li>
  <li>
    <span className="protection-check">☑</span>
    <span>Instant Auto-Refund Guarantee on failed rails</span>
  </li>
</ul>

            <div className="auditor">
              Auditor: Deloitte Trustee <b>Attested: 24-Oct-2024</b>
            </div>
          </section>

        </aside>
      </div>

      {modal && (
        <div className="modal-bg" onClick={() => setModal("")}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setModal("")}>
              ×
            </button>

            <h2>
              {modal === "withdraw"
                ? "Withdraw to Bank"
                : modal === "bank"
                  ? "Add Payment Source"
                  : "Enterprise KYC Verification"}
            </h2>

            {modal === "withdraw" && (
              <>
                <p>Available Balance: {money(balance)}</p>
                <label>Withdrawal Amount</label>

                <input
                  type="number"
                  value={withdraw}
                  onChange={e => setWithdraw(e.target.value)}
                  placeholder="Enter amount"
                />

                <button className="navy-button" onClick={withdrawMoney}>
                  Confirm Withdrawal
                </button>
              </>
            )}

            {modal === "bank" && (
              <>
                <label>Bank Name</label>

                <input
                  value={bank}
                  onChange={e => setBank(e.target.value)}
                  placeholder="Enter bank name"
                />

                <label>Account Details</label>

                <input
                  value={account}
                  onChange={e => setAccount(e.target.value)}
                  placeholder="Account details"
                />

                <button className="navy-button" onClick={addBank}>
                  Add Payment Source
                </button>
              </>
            )}

            {modal === "kyc" && (
              <>
                <p>Complete the pending documents for Tier 3 custody.</p>
                <p>○ Board Resolution &amp; Entity POA Upload</p>
                <p>○ Corporate authorization documents</p>

                <button
                  className="navy-button"
                  onClick={() => {
                    setModal("");
                    showNotice("KYC submission requires backend integration.");
                  }}
                >
                  Continue Verification
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {notice && (
        <div className="tr-toast">
          {notice}
          <button onClick={() => setNotice("")}>×</button>
        </div>
      )}

    </div>
  );
}
