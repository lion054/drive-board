import { useState } from "react";

export default function LearnerModal({ onClose, onSave, existingEmails = [] }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");

  function submit(e) {
    e.preventDefault(); setErr("");
    if (!form.name.trim()) return setErr("Name is required.");
    if (!form.email.trim()) return setErr("Email is required.");
    if (!form.password.trim()) return setErr("Password is required.");
    if (existingEmails.includes(form.email.toLowerCase())) return setErr("A learner with this email already exists.");
    onSave(form);
  }

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div className="modal-overlay">
      <div className="modal-card animate-in" style={{ maxWidth: 420 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h3 style={{ fontSize: 20, fontWeight: 700 }}>Add Learner</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose} style={{ fontSize: 18 }}>&times;</button>
        </div>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { key: "name", label: "Full Name", type: "text", placeholder: "Jane Doe" },
            { key: "email", label: "Email", type: "email", placeholder: "jane@example.com" },
            { key: "password", label: "Password", type: "password", placeholder: "Min 6 chars" },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input className="input" type={type} value={form[key]} onChange={(e) => f(key, e.target.value)} placeholder={placeholder} required />
            </div>
          ))}
          {err && <div style={{ background: "var(--danger-subtle)", border: "1px solid var(--danger)", borderRadius: "var(--radius)", padding: "10px 14px", fontSize: 13, color: "var(--danger)" }}>{err}</div>}
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>Create Learner</button>
          </div>
        </form>
      </div>
    </div>
  );
}
