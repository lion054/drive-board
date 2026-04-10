import { useState } from "react";

export default function InstructorModal({ mode, data, instructors, onClose, onSave }) {
  const [form, setForm] = useState({ name: data.name || "", email: data.email || "", password: data.password || "", phone: data.phone || "", licenseNo: data.licenseNo || "", id: data.id || "" });
  const [err, setErr] = useState("");

  function submit(e) {
    e.preventDefault(); setErr("");
    if (!form.name.trim()) return setErr("Name is required.");
    if (!form.email.trim()) return setErr("Email is required.");
    if (mode === "add" && !form.password.trim()) return setErr("Password is required.");
    const dupe = instructors.find((i) => i.email.toLowerCase() === form.email.toLowerCase() && i.id !== form.id);
    if (dupe) return setErr("An instructor with this email already exists.");
    onSave({ ...data, ...form });
  }

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const fields = [
    { key: "name", label: "Full Name", type: "text", placeholder: "John Moyo" },
    { key: "email", label: "Email Address", type: "email", placeholder: "john@example.com" },
    { key: "password", label: "Password", type: "password", placeholder: mode === "edit" ? "Leave blank to keep" : "Min 6 chars" },
    { key: "phone", label: "Phone Number", type: "tel", placeholder: "+263 77 000 0000" },
    { key: "licenseNo", label: "Licence Number", type: "text", placeholder: "ZW-INS-0000" },
  ];

  return (
    <div className="modal-overlay">
      <div className="modal-card animate-in" style={{ maxWidth: 480 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h3 style={{ fontSize: 20, fontWeight: 700 }}>{mode === "add" ? "Add New Instructor" : "Edit Instructor"}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose} style={{ fontSize: 18 }}>&times;</button>
        </div>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {fields.map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input className="input" type={type} value={form[key]} onChange={(e) => f(key, e.target.value)} placeholder={placeholder} required={key !== "phone" && key !== "licenseNo" && !(mode === "edit" && key === "password")} />
            </div>
          ))}
          {err && <div style={{ background: "var(--danger-subtle)", border: "1px solid var(--danger)", borderRadius: "var(--radius)", padding: "10px 14px", fontSize: 13, color: "var(--danger)" }}>{err}</div>}
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>{mode === "add" ? "Create Instructor" : "Save Changes"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
