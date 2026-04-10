import { useState } from "react";
import { fmtDate, fmtTime, fmtDur } from "../utils/format";
import { createLearner } from "../utils/models";
import LearnerModal from "./LearnerModal";

export default function InstructorDashboard({
  user, sessions, recordings = [], learners = [],
  onLaunch, onLogout, onDeleteRecording, onPlayRecording, onSaveLearners,
  onOpenRouteGen, onOpenDebrief, onOpenNervousCoach,
}) {
  const [tab, setTab] = useState("board");
  const [learnerModal, setLearnerModal] = useState(null);
  const [assignModal, setAssignModal] = useState(null);

  const totalDur = sessions.filter((s) => s.duration).reduce((a, b) => a + b.duration, 0);
  const recent = [...sessions].sort((a, b) => new Date(b.startTime) - new Date(a.startTime)).slice(0, 8);

  function handleCreateLearner(data) { onSaveLearners([...learners, createLearner({ ...data, instructorId: user.id })]); setLearnerModal(null); }
  function handleDeleteLearner(id) { onSaveLearners(learners.filter((l) => l.id !== id)); }
  function handleToggleAssign(learnerId, recordingId) {
    onSaveLearners(learners.map((l) => {
      if (l.id !== learnerId) return l;
      const has = l.assignedRecordings.includes(recordingId);
      return { ...l, assignedRecordings: has ? l.assignedRecordings.filter((r) => r !== recordingId) : [...l.assignedRecordings, recordingId] };
    }));
  }

  const tabs = [
    { id: "board", label: "Dashboard" },
    { id: "recordings", label: `Recordings (${recordings.length})` },
    { id: "learners", label: `Learners (${learners.length})` },
  ];

  return (
    <div className="container animate-in" style={{ paddingTop: 40, paddingBottom: 64 }}>
      {/* Tabs */}
      <div className="tab-bar">
        {tabs.map((t) => (
          <button key={t.id} className={`tab-item ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {/* Dashboard tab */}
      {tab === "board" && (
        <>
          <div className="grid-4" style={{ gap: 14, marginBottom: 24 }}>
            {[
              ["\uD83D\uDCCB", "Sessions", sessions.length, "var(--accent)"],
              ["\u23F1", "Total Time", fmtDur(totalDur), "var(--teal)"],
              ["\u2705", "Completed", sessions.filter((s) => s.endTime).length, "var(--success)"],
              ["\uD83C\uDFA5", "Recordings", recordings.length, "var(--warn)"],
            ].map(([icon, label, val, color]) => (
              <div key={label} className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
                <div className="stat-card-value" style={{ color }}>{val}</div>
                <div className="stat-card-label">{label}</div>
              </div>
            ))}
          </div>

          {/* Hero launch + AI tools — unified section */}
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20, marginBottom: 32 }}>
            {/* Launch simulator — hero card */}
            <div style={{
              gridRow: "1 / 3", borderRadius: "var(--radius-xl)", padding: 40,
              background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
              border: "1px solid rgba(255,255,255,0.06)", position: "relative", overflow: "hidden",
              display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 280,
            }}>
              {/* Decorative circles */}
              <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: "rgba(245,166,35,0.08)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", bottom: -60, left: -30, width: 200, height: 200, borderRadius: "50%", background: "rgba(45,212,191,0.06)", pointerEvents: "none" }} />
              <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 999, background: "rgba(245,166,35,0.15)", fontSize: 12, fontWeight: 600, color: "#f5a623", marginBottom: 16 }}>
                  {"\u26A1"} Ready to teach
                </div>
                <h2 style={{ fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 8, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
                  Driving Scenario<br />Simulator
                </h2>
                <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 15, lineHeight: 1.6, maxWidth: 340 }}>
                  Interactive AI-powered board with 9 road scenarios, traffic simulation, and session recording.
                </p>
              </div>
              <button className="btn btn-lg" onClick={onLaunch} style={{ background: "#f5a623", color: "#000", fontWeight: 700, alignSelf: "flex-start", position: "relative", zIndex: 1, marginTop: 20, boxShadow: "0 4px 20px rgba(245,166,35,0.3)" }}>
                Start Session &rarr;
              </button>
            </div>

            {/* AI Tools — stacked on right */}
            {[
              { icon: "\uD83D\uDDFA\uFE0F", title: "Route Generator", desc: "Generate AI practice test routes based on your area and scenarios", gradient: "linear-gradient(135deg, rgba(45,212,191,0.08), rgba(45,212,191,0.02))", border: "rgba(45,212,191,0.2)", accent: "var(--teal)", onClick: onOpenRouteGen },
              { icon: "\uD83D\uDCCB", title: "Assessment Debrief", desc: "Upload a test score sheet photo for AI-powered analysis and feedback", gradient: "linear-gradient(135deg, rgba(245,166,35,0.08), rgba(245,166,35,0.02))", border: "rgba(245,166,35,0.2)", accent: "var(--accent)", onClick: onOpenDebrief },
            ].map((tool) => (
              <button key={tool.title} onClick={tool.onClick}
                style={{
                  background: tool.gradient, border: `1px solid ${tool.border}`,
                  borderRadius: "var(--radius-xl)", padding: 24, cursor: "pointer",
                  textAlign: "left", display: "flex", alignItems: "center", gap: 16,
                  transition: "all 0.2s", position: "relative", overflow: "hidden",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "var(--shadow-md)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--card)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{tool.icon}</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 3, color: "var(--text)" }}>{tool.title}</div>
                  <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.4 }}>{tool.desc}</div>
                </div>
                <span style={{ marginLeft: "auto", fontSize: 18, color: tool.accent, flexShrink: 0 }}>&rarr;</span>
              </button>
            ))}
          </div>

          {/* Confidence Coach — full width banner */}
          <button onClick={onOpenNervousCoach}
            style={{
              width: "100%", marginBottom: 32, borderRadius: "var(--radius-xl)", padding: "24px 32px",
              background: "linear-gradient(135deg, rgba(239,68,68,0.06), rgba(239,68,68,0.02))",
              border: "1px solid rgba(239,68,68,0.15)", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 20, textAlign: "left",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "var(--shadow-md)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
            <div style={{ width: 52, height: 52, borderRadius: 16, background: "var(--danger-subtle)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>{"\uD83E\uDDE0"}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 2 }}>Confidence Coach</div>
              <div style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>AI-powered coaching for nervous drivers. 7 coaching modes including test-day emergency support.</div>
            </div>
            <span style={{ fontSize: 18, color: "var(--danger)", flexShrink: 0 }}>&rarr;</span>
          </button>

          {/* Recent sessions */}
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Recent Sessions</h3>
            {recent.length === 0 ? (
              <p style={{ textAlign: "center", color: "var(--muted)", padding: "30px 0", fontSize: 14 }}>No sessions yet. Launch the board to get started!</p>
            ) : (
              <table className="table">
                <thead><tr>{["Date", "Start", "End", "Duration", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {recent.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 500 }}>{fmtDate(s.startTime)}</td>
                      <td style={{ color: "var(--muted)" }}>{fmtTime(s.startTime)}</td>
                      <td style={{ color: "var(--muted)" }}>{fmtTime(s.endTime)}</td>
                      <td style={{ fontWeight: 600 }}>{fmtDur(s.duration)}</td>
                      <td><span className={`badge ${s.endTime ? "badge-success" : "badge-accent"}`}>{s.endTime ? "Completed" : "\u25CF Active"}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* Recordings tab */}
      {tab === "recordings" && (
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>My Recordings</h3>
          {recordings.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--muted)", padding: 40, fontSize: 14 }}>No recordings yet. Start a session and click REC.</p>
          ) : (
            <div className="flex-col gap-sm">
              {recordings.map((r) => (
                <div key={r.id} className="card card-hover" style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 16px" }}>
                  <div style={{ width: 40, height: 40, borderRadius: "var(--radius)", background: "var(--accent-subtle)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{"\uD83C\uDFAC"}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{r.title}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{fmtDate(r.createdAt)} · {Math.round(r.duration / 1000)}s · {r.actions.length} actions</div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-teal btn-sm" onClick={() => onPlayRecording(r)}>Play</button>
                    <button className="btn btn-danger btn-sm" onClick={() => onDeleteRecording(r.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Learners tab */}
      {tab === "learners" && (
        <div>
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>My Learners</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setLearnerModal({ mode: "add" })}>+ Add Learner</button>
          </div>
          {learners.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: 40, color: "var(--muted)", fontSize: 14 }}>No learners yet. Add a learner and assign recordings.</div>
          ) : (
            <div className="flex-col gap-md">
              {learners.map((l) => {
                const assigned = l.assignedRecordings?.length || 0;
                const completed = l.completedRecordings?.length || 0;
                const pct = assigned > 0 ? Math.round((completed / assigned) * 100) : 0;
                return (
                  <div key={l.id} className="card">
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
                      <div className="avatar avatar-md" style={{ background: "var(--accent)", color: "#000" }}>{l.name.charAt(0).toUpperCase()}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{l.name}</div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>{l.email}</div>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-teal btn-sm" onClick={() => setAssignModal(l)}>Assign</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteLearner(l.id)}>Delete</button>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="progress-bar" style={{ flex: 1 }}><div className="progress-bar-fill" style={{ width: `${pct}%` }} /></div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", minWidth: 60 }}>{completed}/{assigned} ({pct}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {learnerModal && <LearnerModal onClose={() => setLearnerModal(null)} onSave={handleCreateLearner} existingEmails={learners.map((l) => l.email)} />}

      {assignModal && (
        <div className="modal-overlay">
          <div className="modal-card animate-in" style={{ maxWidth: 480, maxHeight: "80vh", overflow: "auto" }}>
            <div className="flex-between" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Assign to {assignModal.name}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setAssignModal(null)} aria-label="Close">&times;</button>
            </div>
            {recordings.length === 0 ? (
              <p style={{ color: "var(--muted)", fontSize: 14 }}>No recordings to assign.</p>
            ) : (
              <div className="flex-col gap-sm">
                {recordings.map((r) => {
                  const isAssigned = (assignModal.assignedRecordings || []).includes(r.id);
                  return (
                    <button key={r.id} onClick={() => handleToggleAssign(assignModal.id, r.id)}
                      className={`card ${isAssigned ? "card-interactive" : ""}`}
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", cursor: "pointer", borderColor: isAssigned ? "var(--teal)" : "var(--border)", background: isAssigned ? "var(--teal-subtle)" : "var(--surface)", textAlign: "left", width: "100%" }}>
                      <div style={{ width: 20, height: 20, borderRadius: 4, border: `2px solid ${isAssigned ? "var(--teal)" : "var(--border)"}`, background: isAssigned ? "var(--teal)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "var(--text)", fontWeight: 700, flexShrink: 0 }}>
                        {isAssigned ? "\u2713" : ""}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{r.title}</div>
                        <div style={{ fontSize: 11, color: "var(--muted)" }}>{fmtDate(r.createdAt)} · {Math.round(r.duration / 1000)}s</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            <button className="btn btn-primary" onClick={() => setAssignModal(null)} style={{ marginTop: 16, width: "100%" }}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
