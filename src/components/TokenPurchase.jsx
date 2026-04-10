import { useState, useEffect } from "react";
import { getAdminSettings, getTokenBalance, addTokens, saveTransaction } from "../utils/storage";
import { genId } from "../utils/format";

export default function TokenPurchase({ user, onClose, onBalanceUpdate }) {
  const [packages, setPackages] = useState([]);
  const [balance, setBalance] = useState(0);
  const [purchasing, setPurchasing] = useState(null);

  useEffect(() => {
    getAdminSettings().then((s) => setPackages(s.tokenPackages || []));
    getTokenBalance(user?.id).then(setBalance);
  }, [user]);

  async function purchase(pkg) {
    setPurchasing(pkg.id);
    // Simulate payment (in production, this would go through Stripe)
    await new Promise((r) => setTimeout(r, 1000));
    await addTokens(user.id, pkg.tokens);
    await saveTransaction({
      id: genId(),
      userId: user.id,
      userName: user.name,
      type: "purchase",
      amount: pkg.price,
      tokensAdded: pkg.tokens,
      packageName: pkg.name,
      timestamp: new Date().toISOString(),
    });
    const newBal = await getTokenBalance(user.id);
    setBalance(newBal);
    if (onBalanceUpdate) onBalanceUpdate(newBal);
    setPurchasing(null);
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card animate-in" style={{ maxWidth: 520 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h3 style={{ fontSize: 20, fontWeight: 700 }}>Purchase Tokens</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose} style={{ fontSize: 18 }}>&times;</button>
        </div>

        {/* Current balance */}
        <div className="card" style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20, borderTop: "3px solid var(--accent)", padding: 20 }}>
          <div style={{ fontSize: 32 }}>{"\uD83D\uDCB0"}</div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>Current Balance</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, color: "var(--accent)" }}>{balance} <span style={{ fontSize: 14, color: "var(--muted)", fontWeight: 400 }}>tokens</span></div>
          </div>
        </div>

        {/* Packages */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          {packages.map((pkg) => (
            <div key={pkg.id} className="card card-hover" style={{ textAlign: "center", padding: 20, cursor: "pointer", border: "1px solid var(--border)" }}
              onClick={() => !purchasing && purchase(pkg)}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--accent)", marginBottom: 4 }}>
                ${pkg.price} <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 400 }}>AUD</span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{pkg.name}</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "var(--teal)", marginBottom: 4 }}>{pkg.tokens}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>tokens</div>
              <button className="btn btn-primary btn-sm" disabled={purchasing === pkg.id}
                style={{ marginTop: 12, width: "100%" }}>
                {purchasing === pkg.id ? "Processing..." : "Purchase"}
              </button>
            </div>
          ))}
        </div>

        <p style={{ fontSize: 12, color: "var(--muted)", textAlign: "center" }}>
          Tokens are used for AI Coach, Route Generator, Assessment Debrief, and Confidence Coach
        </p>
      </div>
    </div>
  );
}

// Small balance indicator component
export function TokenBadge({ user, onClick }) {
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    getTokenBalance(user?.id).then(setBalance);
    // Listen for storage changes (cross-tab + same-tab balance updates)
    const handler = () => getTokenBalance(user?.id).then(setBalance);
    window.addEventListener("storage", handler);
    window.addEventListener("dt-balance-update", handler);
    return () => { window.removeEventListener("storage", handler); window.removeEventListener("dt-balance-update", handler); };
  }, [user]);

  return (
    <button className="btn btn-ghost btn-sm" onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 6, fontVariantNumeric: "tabular-nums" }}>
      <span style={{ fontSize: 14 }}>{"\uD83D\uDCB0"}</span>
      <span style={{ fontWeight: 700, color: balance > 0 ? "var(--accent)" : "var(--danger)" }}>{balance}</span>
      <span style={{ color: "var(--muted)", fontSize: 12 }}>tokens</span>
    </button>
  );
}
