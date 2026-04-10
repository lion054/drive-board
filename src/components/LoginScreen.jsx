import { useState } from "react";

export default function LoginScreen({ instructors, learners = [], onLogin }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [role, setRole] = useState(""); // instructor | parent | student
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [showP, setShowP] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  function submitLogin(e) {
    e.preventDefault(); setErr(""); setLoading(true);
    setTimeout(() => {
      if (email.trim().toLowerCase() === "admin@drivetrainer.pro" && pass === "Admin@2026") {
        onLogin("admin", { id: "admin", name: "Super Admin", email });
      } else {
        const instr = instructors.find((i) => i.email.toLowerCase() === email.trim().toLowerCase() && i.password === pass && i.status === "active");
        if (instr) onLogin("instructor", instr);
        else {
          const learner = learners.find((l) => l.email.toLowerCase() === email.trim().toLowerCase() && l.password === pass && l.status === "active");
          if (learner) onLogin("learner", learner);
          else if (instructors.find((i) => i.email.toLowerCase() === email.trim().toLowerCase() && i.status === "suspended"))
            setErr("This account has been suspended. Contact admin.");
          else setErr("Invalid email or password.");
        }
      }
      setLoading(false);
    }, 600);
  }

  const roles = [
    { id: "instructor", icon: "\uD83D\uDE97", title: "Driving Instructor", desc: "Create lessons, manage learners, use AI tools" },
    { id: "parent", icon: "\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67", title: "Parent / Guardian", desc: "Track your child's progress and practice" },
    { id: "student", icon: "\uD83C\uDF93", title: "Learner Driver", desc: "Access lessons, practice scenarios, get coached" },
  ];

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", position: "relative" }}>
      {/* Background */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 20%, var(--accent-subtle) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(45,212,191,0.05) 0%, transparent 50%)", pointerEvents: "none" }} />

      <div className="animate-in" style={{ width: "100%", maxWidth: 480, position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <img src="/logo.png" alt="LDriver" style={{ height: 44, marginBottom: 16 }} />
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ color: "var(--muted)", fontSize: 15 }}>
            {mode === "login" ? "Sign in to your LDriver account" : "Join thousands of Australian drivers"}
          </p>
        </div>

        {/* Mode toggle */}
        <div style={{ display: "flex", background: "var(--surface)", borderRadius: "var(--radius)", padding: 4, marginBottom: 28, border: "1px solid var(--border)" }}>
          <button onClick={() => { setMode("login"); setErr(""); }}
            style={{ flex: 1, padding: "10px 0", borderRadius: 6, fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer", transition: "all 0.15s", background: mode === "login" ? "var(--card)" : "transparent", color: mode === "login" ? "var(--text)" : "var(--muted)", boxShadow: mode === "login" ? "var(--shadow-sm)" : "none" }}>
            Sign In
          </button>
          <button onClick={() => { setMode("signup"); setErr(""); }}
            style={{ flex: 1, padding: "10px 0", borderRadius: 6, fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer", transition: "all 0.15s", background: mode === "signup" ? "var(--card)" : "transparent", color: mode === "signup" ? "var(--text)" : "var(--muted)", boxShadow: mode === "signup" ? "var(--shadow-sm)" : "none" }}>
            Sign Up
          </button>
        </div>

        {/* Sign In */}
        {mode === "login" && (
          <div className="card" style={{ padding: 32 }}>
            <form onSubmit={submitLogin} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <label className="label">Email Address</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required autoFocus />
              </div>
              <div>
                <label className="label">Password</label>
                <div style={{ position: "relative" }}>
                  <input className="input" type={showP ? "text" : "password"} value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Enter your password" required style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowP(!showP)} aria-label={showP ? "Hide password" : "Show password"}
                    style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: 16 }}>
                    {showP ? "\uD83D\uDE48" : "\uD83D\uDC41"}
                  </button>
                </div>
              </div>
              {err && <div style={{ background: "var(--danger-subtle)", border: "1px solid var(--danger)", borderRadius: "var(--radius)", padding: "10px 14px", fontSize: 13, color: "var(--danger)" }}>{err}</div>}
              <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ width: "100%" }}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>
        )}

        {/* Sign Up — Role Selection */}
        {mode === "signup" && !role && (
          <div>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 16, textAlign: "center" }}>I am a...</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {roles.map((r) => (
                <button key={r.id} onClick={() => setRole(r.id)} className="card card-hover"
                  style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 24px", cursor: "pointer", textAlign: "left" }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: "var(--accent-subtle)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{r.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{r.title}</div>
                    <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 2 }}>{r.desc}</div>
                  </div>
                  <span style={{ color: "var(--accent)", fontSize: 18 }}>&rarr;</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sign Up — Form */}
        {mode === "signup" && role && (
          <div className="card" style={{ padding: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setRole("")}>&larr;</button>
              <span className="badge badge-accent" style={{ textTransform: "capitalize" }}>{role === "parent" ? "Parent / Guardian" : role === "student" ? "Learner Driver" : "Driving Instructor"}</span>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); setErr("Sign up coming soon — accounts are currently created by admin."); }} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <label className="label">Full Name</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required />
              </div>
              <div>
                <label className="label">Email Address</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required />
              </div>
              <div>
                <label className="label">Password</label>
                <input className="input" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Create a password (min 6 chars)" required />
              </div>
              {err && <div style={{ background: "var(--accent-subtle)", border: "1px solid var(--accent)", borderRadius: "var(--radius)", padding: "10px 14px", fontSize: 13, color: "var(--accent)" }}>{err}</div>}
              <button className="btn btn-primary btn-lg" type="submit" style={{ width: "100%" }}>Create Account</button>
            </form>
          </div>
        )}

        {/* Trust indicators */}
        <div style={{ textAlign: "center", marginTop: 28 }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 24, flexWrap: "wrap", marginBottom: 12 }}>
            {[
              ["\uD83C\uDDE6\uD83C\uDDFA", "All Australian states"],
              ["\uD83D\uDD12", "Secure & private"],
              ["\uD83E\uDD16", "AI-powered"],
            ].map(([icon, text]) => (
              <span key={text} style={{ fontSize: 13, color: "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}>
                <span>{icon}</span> {text}
              </span>
            ))}
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            By continuing, you agree to LDriver's Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
