import { useEffect, useState } from "react";
// @ts-ignore - CSS imports are handled by the Vite bundler.
import "./EliteClub.css";

const AVAILABLE_POINTS = 34850;
const REDEMPTION_VALUE = 17425;

export default function EliteClub() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const closeModal = () => {
    setIsModalOpen(false);
    setIsConfirmed(false);
  };

  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  return (
    <section className="elite-club">
      <div className="elite-card">
        <div className="elite-top">
          <span className="elite-badge">✨ Aura Elite Club</span>
          <span className="elite-tier">Metal Sovereign</span>
        </div>

        <h2 className="points-heading">
          {AVAILABLE_POINTS.toLocaleString("en-IN")} Pts Available
        </h2>

        <p className="cash-label">Approximate cash redemption value:</p>

        <h3 className="cash-value">₹{REDEMPTION_VALUE.toLocaleString("en-IN")}.00</h3>

        <div className="privilege-box">
          <span className="privilege-label">
            Privilege
            <br />
            Tier
          </span>

          <strong>2.5% Unlimited Cashback</strong>
        </div>

        <button type="button" className="redeem-btn" onClick={() => setIsModalOpen(true)}>
          Redeem Points <span aria-hidden="true">→</span>
        </button>
      </div>

      {isModalOpen && (
        <div className="redeem-overlay" onClick={closeModal}>
          <div
            className="redeem-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="redeem-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={closeModal}
              aria-label="Close dialog"
            >
              ×
            </button>

            {isConfirmed ? (
              <>
                <div className="success-icon" aria-hidden="true">
                  ✓
                </div>
                <h2 id="redeem-title">Request confirmed!</h2>
                <p>
                  This is a frontend demo. No points have been deducted and no cash redemption has
                  taken place.
                </p>
                <button type="button" className="confirm-btn done-btn" onClick={closeModal}>
                  Done
                </button>
              </>
            ) : (
              <>
                <span className="modal-badge">Aura Elite Club</span>

                <h2 id="redeem-title">Redeem your points</h2>

                <p className="modal-description">
                  Review your available rewards before continuing.
                </p>

                <div className="modal-details">
                  <div>
                    <span>Available points</span>
                    <strong>{AVAILABLE_POINTS.toLocaleString("en-IN")} Pts</strong>
                  </div>

                  <div>
                    <span>Redemption value</span>
                    <strong>₹{REDEMPTION_VALUE.toLocaleString("en-IN")}.00</strong>
                  </div>
                </div>

                <p className="demo-note">
                  Demo only — this will not process a real redemption.
                </p>

                <div className="modal-actions">
                  <button type="button" className="cancel-btn" onClick={closeModal}>
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="confirm-btn"
                    onClick={() => setIsConfirmed(true)}
                  >
                    Confirm
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
