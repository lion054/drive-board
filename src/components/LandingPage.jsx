export default function LandingPage({ onSignIn }) {
  return (
    <div>
      {/* Hero */}
      <section style={{ padding: "120px 32px 100px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, var(--accent-subtle) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(45,212,191,0.05) 0%, transparent 50%)", pointerEvents: "none" }} />
        <div style={{ width: "90%", maxWidth: 860, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 999, background: "var(--accent-subtle)", border: "1px solid var(--accent-muted)", marginBottom: 24, fontSize: 13, fontWeight: 600, color: "var(--accent)" }}>
            {"\u2728"} Your AI-Powered Driving Companion
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px, 6vw, 64px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em", marginBottom: 20 }}>
            Learn to Drive.<br />
            <span style={{ color: "var(--accent)" }}>Teach with Confidence.</span>
          </h1>
          <p style={{ fontSize: 18, color: "var(--text-secondary)", lineHeight: 1.7, maxWidth: 640, margin: "0 auto 36px" }}>
            The complete platform for learner drivers, parents, and driving instructors. Interactive simulation, AI coaching, route planning, and progress tracking — everything you need to get your licence.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-primary btn-lg" onClick={onSignIn}>Get Started Free</button>
            <button className="btn btn-ghost btn-lg">Watch Demo</button>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section style={{ padding: "32px 5%", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ width: "90%", maxWidth: 1400, margin: "0 auto", display: "flex", justifyContent: "center", gap: 48, flexWrap: "wrap" }}>
          {[
            ["\uD83C\uDF93", "Learner Drivers", "Practice scenarios, get AI coaching, and prepare for your test"],
            ["\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67", "Parents & Guardians", "Track your child's progress and support their learning journey"],
            ["\uD83D\uDE97", "Driving Instructors", "Create interactive lessons, manage learners, and grow your business"],
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 0" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--accent-subtle)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{icon}</div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{title}</div>
                <div style={{ fontSize: 13, color: "var(--muted)", maxWidth: 240 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "96px 5%" }}>
        <div style={{ width: "90%", maxWidth: 1400, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, marginBottom: 12, letterSpacing: "-0.02em" }}>
              Everything You Need to <span style={{ color: "var(--accent)" }}>Get Your Licence</span>
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 16, maxWidth: 580, margin: "0 auto" }}>
              From your first lesson to passing your test — one platform for the entire journey.
            </p>
          </div>
          <div className="grid-3" style={{ gap: 24 }}>
            {[
              { icon: "\uD83D\uDE97", title: "Interactive Simulator", desc: "9 Australian road scenarios with AI traffic, night mode, and real-time collision detection. Practice roundabouts, T-intersections, highway merges and more.", color: "var(--accent)" },
              { icon: "\uD83C\uDFA5", title: "Lesson Recording", desc: "Instructors record teaching sessions with voice narration. Students replay step-by-step at their own pace — like having your instructor available 24/7.", color: "var(--teal)" },
              { icon: "\uD83D\uDDFA\uFE0F", title: "Route Generator", desc: "AI creates practice test routes based on your test centre, local area, and the scenarios you need to master. Turn-by-turn with road rules.", color: "var(--success)" },
              { icon: "\uD83D\uDCCB", title: "Test Assessment Debrief", desc: "Upload your driving test score sheet — AI reads the marks and generates a detailed debrief with what to practice next.", color: "var(--warn)" },
              { icon: "\uD83E\uDDE0", title: "Confidence Coach", desc: "Personalised AI coaching for test anxiety, road pressure, and driving nerves. Includes emergency mode for test-day panic.", color: "var(--danger)" },
              { icon: "\uD83D\uDCCA", title: "Progress Tracking", desc: "Parents and instructors monitor learner progress. See completed lessons, scores, and areas that need more practice.", color: "var(--teal)" },
            ].map((f) => (
              <div key={f.title} className="card card-hover" style={{ padding: 32, borderTop: `3px solid ${f.color}`, cursor: "default" }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: `${f.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, fontFamily: "var(--font-display)" }}>{f.title}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: 15, lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works — by role */}
      <section style={{ padding: "96px 5%", background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ width: "88%", maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, marginBottom: 12, letterSpacing: "-0.02em" }}>
              How It <span style={{ color: "var(--accent)" }}>Works</span>
            </h2>
          </div>
          <div className="grid-3" style={{ gap: 32 }}>
            {[
              { role: "For Learner Drivers", icon: "\uD83C\uDF93", color: "var(--accent)", steps: ["Sign up and get assigned to your instructor", "Watch recorded lessons and practice scenarios", "Use AI coaching for nerves and test prep", "Track your progress toward test readiness"] },
              { role: "For Parents & Guardians", icon: "\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67", color: "var(--teal)", steps: ["Create an account linked to your child", "Monitor lesson completion and scores", "Access route generator for supervised practice", "Support with confidence coaching tools"] },
              { role: "For Driving Instructors", icon: "\uD83D\uDE97", color: "var(--success)", steps: ["Set up your instructor profile", "Build interactive scenarios with the simulator", "Record and assign lessons to learners", "Use AI tools for routes, debriefs, and coaching"] },
            ].map((r) => (
              <div key={r.role} className="card" style={{ padding: 32 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: `${r.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{r.icon}</div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: r.color }}>{r.role}</h3>
                </div>
                <ol style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 16, counterReset: "step" }}>
                  {r.steps.map((step, i) => (
                    <li key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: r.color, color: "#000", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                      <span style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.5, paddingTop: 3 }}>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: "96px 5%" }}>
        <div style={{ width: "88%", maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, marginBottom: 12, letterSpacing: "-0.02em" }}>
              Simple <span style={{ color: "var(--accent)" }}>Token Pricing</span>
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 16, maxWidth: 520, margin: "0 auto" }}>
              The platform is free to use. Only pay for AI-powered features with token packs starting from AUD $5.
            </p>
          </div>
          <div className="grid-4" style={{ gap: 20 }}>
            {[
              { name: "Starter", price: 5, tokens: 50, desc: "Try it out", features: ["5 Route generations", "10 Coach sessions", "2 Debriefs"] },
              { name: "Standard", price: 10, tokens: 120, desc: "Regular use", popular: true, features: ["12 Route generations", "24 Coach sessions", "6 Debriefs"] },
              { name: "Pro", price: 20, tokens: 300, desc: "Power users", features: ["37 Route generations", "60 Coach sessions", "15 Debriefs"] },
              { name: "School", price: 50, tokens: 800, desc: "Full school", features: ["100 Route generations", "160 Coach sessions", "40 Debriefs"] },
            ].map((p) => (
              <div key={p.name} className="card" style={{ textAlign: "center", padding: 32, position: "relative", borderColor: p.popular ? "var(--accent)" : "var(--border)" }}>
                {p.popular && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "var(--accent)", color: "#000", fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 999, letterSpacing: "0.05em" }}>POPULAR</div>}
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 4 }}>{p.name}</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 40, fontWeight: 700, color: "var(--accent)", marginBottom: 2 }}>${p.price}<span style={{ fontSize: 14, color: "var(--muted)", fontWeight: 400 }}> AUD</span></div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--teal)", marginBottom: 16 }}>{p.tokens} tokens</div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8, marginBottom: 24, textAlign: "left" }}>
                  {p.features.map((f) => (
                    <li key={f} style={{ fontSize: 14, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ color: "var(--success)" }}>{"\u2713"}</span> {f}
                    </li>
                  ))}
                </ul>
                <button className={`btn ${p.popular ? "btn-primary" : "btn-ghost"} btn-sm`} onClick={onSignIn} style={{ width: "100%" }}>Get Started</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "96px 5%", textAlign: "center", background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, marginBottom: 16 }}>
            Ready to Start Your Driving Journey?
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 16, marginBottom: 32, lineHeight: 1.7 }}>
            Whether you're learning to drive, teaching your child, or running a driving school — LDriver has the tools you need.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-primary btn-lg" onClick={onSignIn}>Create Free Account</button>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 24, flexWrap: "wrap" }}>
            {["QLD", "NSW", "VIC", "SA", "WA", "TAS", "NT", "ACT"].map((s) => (
              <span key={s} style={{ fontSize: 13, color: "var(--muted)", fontWeight: 500 }}>{s}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
