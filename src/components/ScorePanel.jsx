const scoreColor = (s) => s >= 80 ? "var(--success)" : s >= 50 ? "var(--warn)" : "var(--danger)";

export default function ScorePanel({ assessment, onClose, onAskAi }) {
  if (!assessment) return null;
  const { metrics, duration } = assessment;
  const categories = [
    { key: "lanePosition", label: "Lane Position", icon: "\uD83D\uDEE3\uFE0F" },
    { key: "signalUsage", label: "Signal Usage", icon: "\uD83D\uDE98" },
    { key: "stopCompliance", label: "Stop Compliance", icon: "\uD83D\uDED1" },
    { key: "smoothness", label: "Smoothness", icon: "\uD83C\uDFAF" },
  ];

  const circumference = 2 * Math.PI * 42;
  const strokeDashoffset = circumference - (metrics.overallScore / 100) * circumference;

  return (
    <div className="modal-overlay">
      <div className="modal-card animate-in" style={{ maxWidth: 460, maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <svg width="100" height="100" viewBox="0 0 100 100" style={{ margin: "0 auto 16px" }}>
            <circle cx="50" cy="50" r="42" fill="none" stroke="var(--surface)" strokeWidth="6" />
            <circle cx="50" cy="50" r="42" fill="none" stroke={scoreColor(metrics.overallScore)} strokeWidth="6"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 50 50)" style={{ transition: "stroke-dashoffset 0.8s ease" }} />
            <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill="var(--text)"
              style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700 }}>{metrics.overallScore}</text>
          </svg>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
            {metrics.overallScore >= 80 ? "Great Job!" : metrics.overallScore >= 50 ? "Keep Practicing" : "Needs Work"}
          </h2>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>Completed in {Math.round(duration / 1000)}s</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
          {categories.map(({ key, label, icon }) => {
            const m = metrics[key];
            if (!m) return null;
            return (
              <div key={key} style={{ background: "var(--surface)", borderRadius: "var(--radius)", padding: "14px 16px", border: "1px solid var(--border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{icon} {label}</span>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 700, color: scoreColor(m.score) }}>{m.score}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${m.score}%`, background: scoreColor(m.score) }} />
                </div>
                <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>{m.details}</p>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Close</button>
          {onAskAi && <button className="btn btn-teal" onClick={() => onAskAi(assessment)} style={{ flex: 1 }}>Ask AI Coach</button>}
        </div>
      </div>
    </div>
  );
}
