import { useState } from "react";

export default function ProfilePage({ user, onBack, onUpdateUser }) {
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    licenseNo: user?.licenseNo || "",
    jurisdiction: user?.jurisdiction || "Queensland",
  });
  const [saved, setSaved] = useState(false);

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  function save(e) {
    e.preventDefault();
    if (onUpdateUser) onUpdateUser({ ...user, ...form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const jurisdictions = ["Queensland", "New South Wales", "Victoria", "Western Australia", "South Australia", "Tasmania", "Northern Territory", "ACT"];

  return (
    <div className="container animate-in" style={{ paddingTop: 40, paddingBottom: 64 }}>
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 24 }}>&larr; Back</button>

      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 40 }}>
        <div className="avatar" style={{ width: 72, height: 72, fontSize: 28, background: "var(--accent)", color: "var(--text-on-accent)", borderRadius: 20 }}>
          {user?.name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>{user?.name}</h2>
          <p style={{ color: "var(--muted)", fontSize: 15 }}>{user?.email} · <span style={{ textTransform: "capitalize" }}>{user?.role}</span></p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Profile Information</h3>
        <form onSubmit={save}>
          <div className="grid-2" style={{ gap: 20, marginBottom: 20 }}>
            <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={(e) => f("name", e.target.value)} /></div>
            <div><label className="label">Email Address</label><input className="input" type="email" value={form.email} onChange={(e) => f("email", e.target.value)} /></div>
            <div><label className="label">Phone Number</label><input className="input" type="tel" value={form.phone} onChange={(e) => f("phone", e.target.value)} placeholder="Optional" /></div>
            <div><label className="label">Licence Number</label><input className="input" value={form.licenseNo} onChange={(e) => f("licenseNo", e.target.value)} placeholder="Optional" /></div>
          </div>
          <div style={{ marginBottom: 24 }}>
            <label className="label">Jurisdiction</label>
            <select className="input" value={form.jurisdiction} onChange={(e) => f("jurisdiction", e.target.value)} style={{ maxWidth: 300 }}>
              {jurisdictions.map((j) => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button type="submit" className="btn btn-primary">Save Changes</button>
            {saved && <span className="badge badge-success">Saved!</span>}
          </div>
        </form>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Account Details</h3>
        <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 20 }}>Manage your account settings</p>
        <div className="grid-2" style={{ gap: 16 }}>
          <div className="card" style={{ padding: 20, background: "var(--surface)" }}>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Role</div>
            <div style={{ fontSize: 15, fontWeight: 600, textTransform: "capitalize" }}>{user?.role}</div>
          </div>
          <div className="card" style={{ padding: 20, background: "var(--surface)" }}>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Member Since</div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ borderColor: "var(--danger-subtle)" }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: "var(--danger)" }}>Danger Zone</h3>
        <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 16 }}>Permanently delete your account and all associated data.</p>
        <button className="btn btn-danger btn-sm">Delete Account</button>
      </div>
    </div>
  );
}
