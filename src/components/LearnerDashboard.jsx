import { fmtDate } from "../utils/format";

export default function LearnerDashboard({ user, recordings = [], onPlay, onLogout, onOpenNervousCoach }) {
  const completed = user?.completedRecordings || [];
  const total = recordings.length;
  const doneCount = recordings.filter((r) => completed.includes(r.id)).length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const circumference = 2 * Math.PI * 42;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div className="container animate-in" style={{ paddingTop: 40, paddingBottom: 64 }}>
      {/* Progress card */}
      <div className="card" style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 28, padding: 28 }}>
        <svg width="100" height="100" viewBox="0 0 100 100" style={{ flexShrink: 0 }} role="img" aria-label={`Progress: ${pct}%`}>
          <circle cx="50" cy="50" r="42" fill="none" stroke="var(--surface)" strokeWidth="6" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={pct === 100 ? "var(--success)" : "var(--accent)"} strokeWidth="6"
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 50 50)" style={{ transition: "stroke-dashoffset 0.8s ease" }} />
          <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill="var(--text)"
            style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700 }}>{pct}%</text>
        </svg>
        <div>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>My Progress</h3>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>{doneCount} of {total} lessons completed</p>
          {pct === 100 && total > 0 && <span className="badge badge-success" style={{ marginTop: 8 }}>All Complete!</span>}
        </div>
      </div>

      {/* Confidence Coach CTA */}
      {onOpenNervousCoach && (
        <button className="card card-interactive" onClick={onOpenNervousCoach}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: 16, marginBottom: 28, textAlign: "left", borderColor: "var(--danger-subtle)" }}>
          <span style={{ fontSize: 32 }}>{"\uD83E\uDDE0"}</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>Feeling Nervous?</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>Get personalised coaching for driving anxiety, test-day nerves, or road pressure</div>
          </div>
        </button>
      )}

      {/* Assigned recordings */}
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Assigned Lessons</h3>
      {recordings.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 40, color: "var(--muted)", fontSize: 14 }}>
          No lessons assigned yet. Your instructor will assign recordings for you.
        </div>
      ) : (
        <div className="flex-col gap-md">
          {recordings.map((r) => {
            const isDone = completed.includes(r.id);
            return (
              <div key={r.id} className="card" style={{ display: "flex", alignItems: "center", gap: 16, borderColor: isDone ? "var(--success-subtle)" : "var(--border)" }}>
                <div style={{ width: 44, height: 44, borderRadius: "var(--radius-lg)", background: isDone ? "var(--success-subtle)" : "var(--accent-subtle)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                  {isDone ? "\u2705" : "\uD83C\uDFA5"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{r.title}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>By {r.instructorName} · {fmtDate(r.createdAt)} · {Math.round(r.duration / 1000)}s</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {isDone && <span className="badge badge-success">Completed</span>}
                  <button className="btn btn-primary btn-sm" onClick={() => onPlay(r)}>{isDone ? "Replay" : "Watch"}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
