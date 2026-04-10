import { useState, useEffect } from "react";
import { fmtDate, fmtTime, fmtDur, genId } from "../utils/format";
import { getAdminSettings, saveAdminSettings, getTransactions } from "../utils/storage";
import { getTokenCost } from "../utils/ai";
import InstructorModal from "./InstructorModal";
import ThemeToggle from "./ThemeToggle";

function AdminOverview({ instructors, sessions, totalSess, avgDur, activeInstr }) {
  const stats = [
    { label: "Total Instructors", val: instructors.length, icon: "\uD83D\uDC64", color: "var(--teal)" },
    { label: "Active Accounts", val: activeInstr, icon: "\u2705", color: "var(--success)" },
    { label: "Total Sessions", val: totalSess, icon: "\uD83D\uDCCB", color: "var(--accent)" },
    { label: "Avg Duration", val: `${Math.round(avgDur)}m`, icon: "\u23F1", color: "var(--warn)" },
  ];
  const recent = [...sessions].sort((a, b) => new Date(b.startTime) - new Date(a.startTime)).slice(0, 5);

  return (
    <div className="animate-in">
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Platform <span style={{ color: "var(--accent)" }}>Overview</span></h2>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>Super Admin Dashboard</p>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
            <div className="stat-card-value" style={{ color: s.color }}>{s.val}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Recent Sessions</h3>
        {recent.length === 0 ? (
          <p style={{ textAlign: "center", color: "var(--muted)", padding: "30px 0", fontSize: 14 }}>No sessions yet</p>
        ) : (
          <table className="table">
            <thead><tr>{["Instructor", "Date", "Start", "Duration", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {recent.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.instructorName}</td>
                  <td style={{ color: "var(--muted)" }}>{fmtDate(s.startTime)}</td>
                  <td style={{ color: "var(--muted)" }}>{fmtTime(s.startTime)}</td>
                  <td>{fmtDur(s.duration)}</td>
                  <td><span className={`badge ${s.endTime ? "badge-success" : "badge-accent"}`}>{s.endTime ? "Completed" : "\u25CF Active"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function AdminInstructors({ instructors, sessions, search, onSearch, onAdd, onEdit, onSuspend, onDelete }) {
  return (
    <div className="animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Instructor <span style={{ color: "var(--accent)" }}>Management</span></h2>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>{instructors.length} instructor{instructors.length !== 1 ? "s" : ""}</p>
        </div>
        <button className="btn btn-primary" onClick={onAdd}>+ Add Instructor</button>
      </div>
      <div style={{ marginBottom: 16 }}><input className="input" value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search by name, email or licence..." style={{ maxWidth: 380 }} /></div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="table">
          <thead><tr>{["Instructor", "Email", "Licence", "Sessions", "Status", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {instructors.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>No instructors yet</td></tr>}
            {instructors.map((instr) => {
              const sessCount = sessions.filter((s) => s.instructorId === instr.id).length;
              return (
                <tr key={instr.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="avatar avatar-md" style={{ background: "var(--teal)" }}>{instr.name.charAt(0).toUpperCase()}</div>
                      <div><div style={{ fontWeight: 600, fontSize: 14 }}>{instr.name}</div><div style={{ fontSize: 12, color: "var(--muted)" }}>Joined {fmtDate(instr.createdAt)}</div></div>
                    </div>
                  </td>
                  <td style={{ color: "var(--muted)" }}>{instr.email}</td>
                  <td style={{ fontFamily: "monospace", color: "var(--teal)" }}>{instr.licenseNo || "\u2014"}</td>
                  <td><span style={{ fontWeight: 700 }}>{sessCount}</span> <span style={{ color: "var(--muted)" }}>session{sessCount !== 1 ? "s" : ""}</span></td>
                  <td><span className={`badge ${instr.status === "active" ? "badge-success" : "badge-danger"}`}>{instr.status === "active" ? "\u25CF Active" : "Suspended"}</span></td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => onEdit(instr)}>Edit</button>
                      <button className={`btn btn-sm ${instr.status === "active" ? "badge-warn" : "badge-success"}`} onClick={() => onSuspend(instr)} style={{ cursor: "pointer", border: "none" }}>{instr.status === "active" ? "Suspend" : "Activate"}</button>
                      <button className="btn btn-danger btn-sm" onClick={() => onDelete(instr)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminSessions({ sessions }) {
  const [filter, setFilter] = useState("all");
  const filtered = [...sessions].filter((s) => filter === "all" ? true : filter === "active" ? !s.endTime : !!s.endTime).sort((a, b) => new Date(b.startTime) - new Date(a.startTime));

  return (
    <div className="animate-in">
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Session <span style={{ color: "var(--accent)" }}>Logs</span></h2>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 20 }}>{sessions.length} total sessions</p>
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        {[["all", "All"], ["active", "Active"], ["done", "Completed"]].map(([v, l]) => (
          <button key={v} className={`btn btn-sm ${filter === v ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="table">
          <thead><tr>{["Instructor", "Date", "Start", "End", "Duration", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>No sessions found</td></tr>}
            {filtered.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 600 }}>{s.instructorName}</td>
                <td style={{ color: "var(--muted)" }}>{fmtDate(s.startTime)}</td>
                <td style={{ color: "var(--muted)" }}>{fmtTime(s.startTime)}</td>
                <td style={{ color: "var(--muted)" }}>{fmtTime(s.endTime)}</td>
                <td style={{ fontWeight: 600 }}>{fmtDur(s.duration)}</td>
                <td><span className={`badge ${s.endTime ? "badge-success" : "badge-accent"}`}>{s.endTime ? "Completed" : "\u25CF Active"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminDashboard({ instructors, sessions, onSaveInstructors, onLogout }) {
  const [tab, setTab] = useState("overview");
  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [search, setSearch] = useState("");
  const [settings, setSettings] = useState(null);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    getAdminSettings().then(setSettings);
    getTransactions().then(setTransactions);
  }, []);

  const totalSess = sessions.length;
  const avgDur = sessions.filter((s) => s.duration).reduce((a, b) => a + b.duration, 0) / (sessions.filter((s) => s.duration).length || 1);
  const activeInstr = instructors.filter((i) => i.status === "active").length;

  function doAction() {
    if (!confirm) return;
    if (confirm.action === "delete") onSaveInstructors(instructors.filter((i) => i.id !== confirm.id));
    if (confirm.action === "suspend") onSaveInstructors(instructors.map((i) => i.id === confirm.id ? { ...i, status: "suspended" } : i));
    if (confirm.action === "activate") onSaveInstructors(instructors.map((i) => i.id === confirm.id ? { ...i, status: "active" } : i));
    setConfirm(null);
  }

  const filteredInstr = instructors.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.email.toLowerCase().includes(search.toLowerCase()) || (i.licenseNo || "").toLowerCase().includes(search.toLowerCase()));

  const navItems = [
    { id: "overview", icon: "\u2B21", label: "Overview" },
    { id: "instructors", icon: "\uD83D\uDC64", label: "Instructors" },
    { id: "sessions", icon: "\uD83D\uDCCB", label: "Sessions" },
    { id: "settings", icon: "\u2699\uFE0F", label: "Settings" },
    { id: "tokens", icon: "\uD83D\uDCB0", label: "Tokens & Revenue" },
  ];

  return (
    <div className="admin-layout" style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ padding: "20px 16px", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, background: "var(--accent)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{"\uD83D\uDE97"}</div>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" }}>Drive<span style={{ color: "var(--accent)" }}>Trainer</span></span>
          </div>
        </div>
        <div style={{ padding: "0 8px", marginBottom: 4 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: "var(--muted)", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 8px" }}>Management</p>
        </div>
        {navItems.map((n) => (
          <button key={n.id} className={`sidebar-nav-item ${tab === n.id ? "active" : ""}`} onClick={() => setTab(n.id)}>
            <span style={{ fontSize: 16 }}>{n.icon}</span> <span>{n.label}</span>
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ padding: "16px", borderTop: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Signed in as</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Super Admin</div>
            </div>
            <ThemeToggle />
          </div>
          <button className="btn btn-danger btn-sm" onClick={onLogout} style={{ width: "100%" }}>Sign Out</button>
        </div>
      </div>

      {/* Content */}
      <div className="admin-content" style={{ flex: 1, overflow: "auto", padding: 32 }}>
        {tab === "overview" && <AdminOverview instructors={instructors} sessions={sessions} totalSess={totalSess} avgDur={avgDur} activeInstr={activeInstr} />}
        {tab === "instructors" && <AdminInstructors instructors={filteredInstr} sessions={sessions} search={search} onSearch={setSearch} onAdd={() => setModal({ mode: "add", data: {} })} onEdit={(i) => setModal({ mode: "edit", data: i })} onSuspend={(i) => setConfirm({ action: i.status === "active" ? "suspend" : "activate", id: i.id, name: i.name })} onDelete={(i) => setConfirm({ action: "delete", id: i.id, name: i.name })} />}
        {tab === "sessions" && <AdminSessions sessions={sessions} />}

        {/* Settings Tab */}
        {tab === "settings" && settings && (
          <div className="animate-in">
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Platform <span style={{ color: "var(--accent)" }}>Settings</span></h2>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>Configure AI features and token pricing</p>

            {/* API Key */}
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Claude API Key</h3>
              <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 12 }}>
                All AI features (Coach, Debrief, Routes) use this key. Users never see it.
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <input className="input" type="password" value={settings.apiKey} onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })} placeholder="sk-ant-api03-..." style={{ flex: 1 }} />
                <button className="btn btn-primary" onClick={() => { saveAdminSettings(settings); localStorage.setItem("dt_claude_api_key", settings.apiKey); }}>Save Key</button>
              </div>
              {settings.apiKey && <p style={{ color: "var(--success)", fontSize: 12, marginTop: 8 }}>Key is set ({settings.apiKey.slice(0, 12)}...)</p>}
            </div>

            {/* Token Packages */}
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Token Packages</h3>
              <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 16 }}>
                Instructors and learners purchase tokens to use AI features
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
                {(settings.tokenPackages || []).map((pkg, i) => (
                  <div key={pkg.id} className="card" style={{ borderTop: "3px solid var(--accent)", padding: 20 }}>
                    <input className="input" value={pkg.name} onChange={(e) => { const pkgs = [...settings.tokenPackages]; pkgs[i] = { ...pkgs[i], name: e.target.value }; setSettings({ ...settings, tokenPackages: pkgs }); }} style={{ marginBottom: 8, fontWeight: 600 }} />
                    <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                      <div style={{ flex: 1 }}>
                        <label className="label" style={{ fontSize: 11 }}>Tokens</label>
                        <input className="input" type="number" value={pkg.tokens} onChange={(e) => { const pkgs = [...settings.tokenPackages]; pkgs[i] = { ...pkgs[i], tokens: Number(e.target.value) }; setSettings({ ...settings, tokenPackages: pkgs }); }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label className="label" style={{ fontSize: 11 }}>Price (AUD)</label>
                        <input className="input" type="number" value={pkg.price} onChange={(e) => { const pkgs = [...settings.tokenPackages]; pkgs[i] = { ...pkgs[i], price: Number(e.target.value) }; setSettings({ ...settings, tokenPackages: pkgs }); }} />
                      </div>
                    </div>
                    <p style={{ fontSize: 12, color: "var(--muted)" }}>${(pkg.price / pkg.tokens).toFixed(2)} per token</p>
                  </div>
                ))}
              </div>
              <button className="btn btn-primary" onClick={() => saveAdminSettings(settings)} style={{ marginTop: 16 }}>Save Packages</button>
            </div>

            {/* Token Costs */}
            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Token Costs Per Feature</h3>
              <table className="table">
                <thead><tr><th>Feature</th><th>Cost</th></tr></thead>
                <tbody>
                  {[["AI Coach (per message)", getTokenCost("ai_coach")], ["Confidence Coach", getTokenCost("nervous_coach")], ["Route Generator", getTokenCost("route_generator")], ["Assessment Debrief", getTokenCost("assessment_debrief")]].map(([name, cost]) => (
                    <tr key={name}><td>{name}</td><td><span className="badge badge-accent">{cost} tokens</span></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tokens & Revenue Tab */}
        {tab === "tokens" && (
          <div className="animate-in">
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Tokens & <span style={{ color: "var(--accent)" }}>Revenue</span></h2>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>Track token purchases and AI usage</p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 24 }}>
              <div className="stat-card" style={{ borderTop: "3px solid var(--accent)" }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{"\uD83D\uDCB0"}</div>
                <div className="stat-card-value" style={{ color: "var(--accent)" }}>
                  ${transactions.filter((t) => t.type === "purchase").reduce((a, t) => a + (t.amount || 0), 0).toFixed(2)}
                </div>
                <div className="stat-card-label">Total Revenue (AUD)</div>
              </div>
              <div className="stat-card" style={{ borderTop: "3px solid var(--teal)" }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{"\uD83D\uDD25"}</div>
                <div className="stat-card-value" style={{ color: "var(--teal)" }}>
                  {transactions.filter((t) => t.type !== "purchase").length}
                </div>
                <div className="stat-card-label">AI Calls Made</div>
              </div>
              <div className="stat-card" style={{ borderTop: "3px solid var(--success)" }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{"\uD83C\uDFAF"}</div>
                <div className="stat-card-value" style={{ color: "var(--success)" }}>
                  {transactions.filter((t) => t.type !== "purchase").reduce((a, t) => a + (t.tokensCost || 0), 0)}
                </div>
                <div className="stat-card-label">Tokens Used</div>
              </div>
            </div>

            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Transaction History</h3>
              {transactions.length === 0 ? (
                <p style={{ textAlign: "center", color: "var(--muted)", padding: "30px 0" }}>No transactions yet</p>
              ) : (
                <table className="table">
                  <thead><tr>{["Date", "User", "Type", "Amount", "Tokens"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {[...transactions].reverse().slice(0, 20).map((t) => (
                      <tr key={t.id}>
                        <td style={{ color: "var(--muted)", fontSize: 13 }}>{fmtDate(t.timestamp)}</td>
                        <td style={{ fontSize: 13 }}>{t.userName || t.userId}</td>
                        <td><span className={`badge ${t.type === "purchase" ? "badge-success" : "badge-accent"}`}>{t.type === "purchase" ? "Purchase" : t.feature || "AI Call"}</span></td>
                        <td style={{ fontWeight: 600 }}>{t.amount ? `$${t.amount.toFixed(2)}` : "—"}</td>
                        <td style={{ fontWeight: 600, color: t.type === "purchase" ? "var(--success)" : "var(--danger)" }}>{t.type === "purchase" ? `+${t.tokensAdded}` : `-${t.tokensCost}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal && <InstructorModal mode={modal.mode} data={modal.data} instructors={instructors} onClose={() => setModal(null)} onSave={(d) => { if (modal.mode === "add") onSaveInstructors([...instructors, { ...d, id: genId(), status: "active", createdAt: new Date().toISOString() }]); else onSaveInstructors(instructors.map((i) => i.id === d.id ? d : i)); setModal(null); }} />}

      {confirm && (
        <div className="modal-overlay">
          <div className="modal-card animate-in" style={{ maxWidth: 400 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: confirm.action === "delete" ? "var(--danger)" : "var(--warn)" }}>
              {confirm.action === "delete" ? "Delete Instructor" : confirm.action === "suspend" ? "Suspend Instructor" : "Activate Instructor"}
            </h3>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>
              {confirm.action === "delete" ? `Permanently delete ${confirm.name}?` : confirm.action === "suspend" ? `Suspend ${confirm.name}?` : `Reactivate ${confirm.name}?`}
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button className={`btn ${confirm.action === "delete" ? "btn-danger" : "btn-primary"}`} onClick={doAction}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
