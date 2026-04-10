import { useState, useEffect } from "react";
import { getAdminSettings, getTokenBalance, addTokens, saveTransaction, getTransactions } from "../utils/storage";
import { genId, fmtDate } from "../utils/format";
import { getTokenCost } from "../utils/ai";

export default function WalletPage({ user, onBack }) {
  const [balance, setBalance] = useState(0);
  const [packages, setPackages] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [purchasing, setPurchasing] = useState(null);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    getTokenBalance(user?.id).then(setBalance);
    getAdminSettings().then((s) => setPackages(s.tokenPackages || []));
    getTransactions().then((all) => setTransactions(all.filter((t) => t.userId === user?.id).reverse()));
  }, [user]);

  async function purchase(pkg) {
    setPurchasing(pkg.id);
    await new Promise((r) => setTimeout(r, 800));
    await addTokens(user.id, pkg.tokens);
    const tx = { id: genId(), userId: user.id, userName: user.name, type: "purchase", amount: pkg.price, tokensAdded: pkg.tokens, packageName: pkg.name, timestamp: new Date().toISOString() };
    await saveTransaction(tx);
    window.dispatchEvent(new Event("dt-balance-update"));
    const newBal = await getTokenBalance(user.id);
    setBalance(newBal);
    setTransactions((prev) => [tx, ...prev]);
    setPurchasing(null);
    setReceipt(tx);
    setTimeout(() => setReceipt(null), 4000);
  }

  const featureCosts = [
    { name: "AI Coach (per message)", cost: getTokenCost("ai_coach"), icon: "\uD83E\uDD16" },
    { name: "Confidence Coach", cost: getTokenCost("nervous_coach"), icon: "\uD83E\uDDE0" },
    { name: "Route Generator", cost: getTokenCost("route_generator"), icon: "\uD83D\uDDFA\uFE0F" },
    { name: "Assessment Debrief", cost: getTokenCost("assessment_debrief"), icon: "\uD83D\uDCCB" },
  ];

  return (
    <div className="container animate-in" style={{ paddingTop: 40, paddingBottom: 64, width: "90%", maxWidth: 1200 }}>
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 24 }}>&larr; Back</button>

      <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>Token <span style={{ color: "var(--accent)" }}>Wallet</span></h2>

      {/* Balance + Purchase */}
      <div className="grid-3" style={{ gap: 24, marginBottom: 40, gridTemplateColumns: "1fr 2fr" }}>
        {/* Balance card */}
        <div className="card" style={{ textAlign: "center", borderTop: "3px solid var(--accent)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32 }}>
          <div style={{ fontSize: 14, color: "var(--muted)", marginBottom: 8 }}>Current Balance</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 52, fontWeight: 800, color: "var(--accent)", lineHeight: 1, marginBottom: 4 }}>{balance}</div>
          <div style={{ fontSize: 15, color: "var(--muted)" }}>tokens</div>
        </div>

        {/* Packages */}
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Purchase Tokens</h3>
          <div className="grid-2" style={{ gap: 12 }}>
            {packages.map((pkg) => (
              <button key={pkg.id} className="card card-hover" onClick={() => !purchasing && purchase(pkg)}
                style={{ textAlign: "center", padding: 20, cursor: "pointer", borderColor: purchasing === pkg.id ? "var(--accent)" : "var(--border)" }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, color: "var(--accent)", marginBottom: 2 }}>${pkg.price} <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 400 }}>AUD</span></div>
                <div style={{ fontSize: 20, fontWeight: 700, color: "var(--teal)", marginBottom: 4 }}>{pkg.tokens} tokens</div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>{pkg.name}</div>
                <span className={`btn btn-sm ${purchasing === pkg.id ? "btn-primary" : "btn-ghost"}`} style={{ width: "100%", pointerEvents: "none" }}>
                  {purchasing === pkg.id ? "Processing..." : "Buy Now"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Receipt toast */}
      {receipt && (
        <div className="card animate-in" style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 16, borderColor: "var(--success)", background: "var(--success-subtle)" }}>
          <span style={{ fontSize: 24 }}>{"\u2705"}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Purchase Complete!</div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>Added {receipt.tokensAdded} tokens ({receipt.packageName}) · ${receipt.amount} AUD · ID: {receipt.id.slice(0, 8)}</div>
          </div>
        </div>
      )}

      {/* Token Costs */}
      <div className="card" style={{ marginBottom: 32 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Token Usage Rates</h3>
        <div className="grid-4" style={{ gap: 12 }}>
          {featureCosts.map((f) => (
            <div key={f.name} className="card" style={{ padding: 16, background: "var(--surface)", textAlign: "center" }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{f.name}</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>{f.cost}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>tokens</div>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction History */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Transaction History</h3>
        {transactions.length === 0 ? (
          <p style={{ textAlign: "center", color: "var(--muted)", padding: "32px 0", fontSize: 15 }}>No transactions yet. Purchase tokens to get started.</p>
        ) : (
          <table className="table">
            <thead><tr>{["Date", "Type", "Amount", "Tokens", "Details"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {transactions.slice(0, 20).map((t) => (
                <tr key={t.id}>
                  <td style={{ color: "var(--muted)" }}>{fmtDate(t.timestamp)}</td>
                  <td><span className={`badge ${t.type === "purchase" ? "badge-success" : "badge-accent"}`}>{t.type === "purchase" ? "Purchase" : t.feature || "AI Usage"}</span></td>
                  <td style={{ fontWeight: 600 }}>{t.amount ? `$${t.amount.toFixed(2)}` : "—"}</td>
                  <td style={{ fontWeight: 600, color: t.type === "purchase" ? "var(--success)" : "var(--danger)" }}>
                    {t.type === "purchase" ? `+${t.tokensAdded}` : `-${t.tokensCost}`}
                  </td>
                  <td style={{ color: "var(--muted)", fontSize: 13 }}>{t.packageName || t.feature || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
