export default function LandingPage({ onSignIn }) {
  // Unsplash images — free to use, no API key needed for hotlinking
  const img = {
    hero: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=1400&q=80&auto=format",
    learner: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&q=80&auto=format",
    parent: "https://images.unsplash.com/photo-1543269664-56d93c1b41a6?w=600&q=80&auto=format",
    instructor: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80&auto=format",
    simulator: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800&q=80&auto=format",
    route: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80&auto=format",
    coaching: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80&auto=format",
    test: "https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800&q=80&auto=format",
    cta: "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1400&q=80&auto=format",
  };

  return (
    <div>
      {/* ═══ HERO — split layout with image ═══ */}
      <section className="hero-split" style={{ display: "flex", alignItems: "center", minHeight: "85vh", padding: "0 5%", gap: 64, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 20%, var(--accent-subtle) 0%, transparent 50%)", pointerEvents: "none" }} />
        <div className="hero-text" style={{ flex: 1, position: "relative", zIndex: 1, maxWidth: 620 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 999, background: "var(--accent-subtle)", border: "1px solid var(--accent-muted)", marginBottom: 28, fontSize: 13, fontWeight: 600, color: "var(--accent)" }}>
            {"\u2728"} AI-Powered Driving Platform
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(42px, 5vw, 60px)", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.03em", marginBottom: 20 }}>
            Learn to Drive.<br />
            <span style={{ color: "var(--accent)" }}>Teach with Confidence.</span>
          </h1>
          <p style={{ fontSize: 18, color: "var(--text-secondary)", lineHeight: 1.7, maxWidth: 500, marginBottom: 36 }}>
            The complete platform for learner drivers, parents, and instructors across Australia. Interactive simulation, AI coaching, and progress tracking.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 32 }}>
            <button className="btn btn-primary btn-lg" onClick={onSignIn}>Get Started Free</button>
            <button className="btn btn-ghost btn-lg">Watch Demo</button>
          </div>
          <div className="hero-stats" style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {[["10K+", "Learners"], ["500+", "Instructors"], ["8", "States"]].map(([num, label]) => (
              <div key={label}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 800, color: "var(--accent)" }}>{num}</div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-image" style={{ flex: 1, position: "relative", zIndex: 1, display: "flex", justifyContent: "center" }}>
          <div style={{ width: "100%", maxWidth: 560, aspectRatio: "4/3", borderRadius: 20, overflow: "hidden", boxShadow: "var(--shadow-lg)", border: "1px solid var(--border)" }}>
            <img src={img.hero} alt="Young driver learning to drive" style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="eager" />
          </div>
        </div>
      </section>

      {/* ═══ WHO IT'S FOR — image cards ═══ */}
      <section style={{ padding: "96px 5%", background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ width: "90%", maxWidth: 1400, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, marginBottom: 12, letterSpacing: "-0.02em" }}>
              Built for <span style={{ color: "var(--accent)" }}>Everyone</span> on the Road
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 16, maxWidth: 520, margin: "0 auto" }}>
              Whether you're behind the wheel for the first time, guiding your child, or running a driving school.
            </p>
          </div>
          <div className="grid-3" style={{ gap: 24 }}>
            {[
              { img: img.learner, title: "Learner Drivers", desc: "Practice with interactive scenarios, get AI coaching for nerves, and prepare for your practical test with confidence.", color: "var(--accent)" },
              { img: img.parent, title: "Parents & Guardians", desc: "Track your child's progress, access practice routes for supervised driving, and support their journey to independence.", color: "var(--teal)" },
              { img: img.instructor, title: "Driving Instructors", desc: "Build interactive lessons, record and assign sessions, manage learners, and grow your business with AI tools.", color: "var(--success)" },
            ].map((card) => (
              <div key={card.title} className="card card-hover" style={{ padding: 0, overflow: "hidden", cursor: "default" }}>
                <div style={{ height: 200, overflow: "hidden" }}>
                  <img src={card.img} alt={card.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s" }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"}
                    onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"} />
                </div>
                <div style={{ padding: "24px 28px 28px" }}>
                  <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: card.color }}>{card.title}</h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: 15, lineHeight: 1.7 }}>{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FEATURES — alternating image+text rows ═══ */}
      <section id="features" style={{ padding: "96px 5%", scrollMarginTop: 80 }}>
        <div style={{ width: "90%", maxWidth: 1400, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 72 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, marginBottom: 12, letterSpacing: "-0.02em" }}>
              Powerful Tools for <span style={{ color: "var(--accent)" }}>Every Step</span>
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 16, maxWidth: 560, margin: "0 auto" }}>
              From your first lesson to passing your test — one platform for the entire journey.
            </p>
          </div>

          {[
            { title: "Interactive Driving Simulator", desc: "9 Australian road scenarios including roundabouts, T-intersections, highway merges, and slip lanes. Complete with AI traffic that has real personalities, night mode, collision detection, and a full drawing toolkit for instructors.", img: img.simulator, color: "var(--accent)", features: ["AI traffic with personalities", "Night mode & collision detection", "Record sessions with voice"] },
            { title: "AI Route Generator", desc: "Generate realistic practice test routes based on your test centre or home address. Select the scenarios you need to practice, set your distance, and get turn-by-turn directions with road rules for your state.", img: img.route, color: "var(--teal)", features: ["All Australian states supported", "Customizable scenarios & distance", "Turn-by-turn with road rules"], reverse: true },
            { title: "Confidence Coach", desc: "Personalised AI coaching for driving anxiety. 7 situation types including general anxiety, road pressure, cognitive overload, test-day nerves, and family supervision — plus an emergency mode for when your test is today.", img: img.coaching, color: "var(--danger)", features: ["7 coaching situations", "Emergency mode for test day", "Grounding mantras & breathing"] },
            { title: "Assessment Debrief", desc: "Upload a photo of your driving test score sheet and get an instant AI-powered debrief. Supports all Australian jurisdictions with tone customization, lesson plans, and detailed error analysis.", img: img.test, color: "var(--warn)", features: ["Photo upload & AI vision", "All jurisdictions supported", "Custom tone & lesson plans"], reverse: true },
          ].map((feature, i) => (
            <div key={feature.title} className="feature-row" style={{ display: "flex", alignItems: "center", gap: 64, marginBottom: i < 3 ? 96 : 0, flexDirection: feature.reverse ? "row-reverse" : "row" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 999, background: `${feature.color}15`, fontSize: 12, fontWeight: 600, color: feature.color, marginBottom: 16 }}>
                  Feature
                </div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, marginBottom: 12, letterSpacing: "-0.02em" }}>{feature.title}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: 16, lineHeight: 1.7, marginBottom: 24 }}>{feature.desc}</p>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
                  {feature.features.map((f) => (
                    <li key={f} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15 }}>
                      <span style={{ width: 22, height: 22, borderRadius: "50%", background: `${feature.color}15`, color: feature.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>{"\u2713"}</span>
                      <span style={{ color: "var(--text-secondary)" }}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}>
                  <img src={feature.img} alt={feature.title} style={{ width: "100%", height: 340, objectFit: "cover" }} loading="lazy" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section id="how-it-works" style={{ padding: "96px 5%", background: "var(--surface)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", scrollMarginTop: 80 }}>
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
                <ol style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 16 }}>
                  {r.steps.map((step, i) => (
                    <li key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: r.color, color: "var(--text-on-accent)", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                      <span style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.5, paddingTop: 3 }}>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section id="pricing" style={{ padding: "96px 5%", scrollMarginTop: 80 }}>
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
              { name: "Starter", price: 5, tokens: 50, features: ["5 Route generations", "10 Coach sessions", "2 Debriefs"] },
              { name: "Standard", price: 10, tokens: 120, popular: true, features: ["12 Route generations", "24 Coach sessions", "6 Debriefs"] },
              { name: "Pro", price: 20, tokens: 300, features: ["37 Route generations", "60 Coach sessions", "15 Debriefs"] },
              { name: "School", price: 50, tokens: 800, features: ["100 Route generations", "160 Coach sessions", "40 Debriefs"] },
            ].map((p) => (
              <div key={p.name} className="card" style={{ textAlign: "center", padding: 32, position: "relative", borderColor: p.popular ? "var(--accent)" : "var(--border)" }}>
                {p.popular && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "var(--accent)", color: "var(--text-on-accent)", fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 999 }}>POPULAR</div>}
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

      {/* ═══ CTA — with background image ═══ */}
      <section id="cta" style={{ padding: "120px 5%", textAlign: "center", position: "relative", overflow: "hidden", scrollMarginTop: 80 }}>
        <div style={{ position: "absolute", inset: 0 }}>
          <img src={img.cta} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.3)" }} loading="lazy" />
        </div>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, var(--bg) 0%, transparent 30%, transparent 70%, var(--bg) 100%)" }} />
        <div style={{ maxWidth: 640, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, marginBottom: 16, color: "#fff" }}>
            Ready to Start Your Driving Journey?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 17, marginBottom: 36, lineHeight: 1.7 }}>
            Whether you're learning to drive, teaching your child, or running a driving school — LDriver has everything you need.
          </p>
          <button className="btn btn-primary btn-lg" onClick={onSignIn} style={{ fontSize: 16 }}>Create Free Account</button>
          <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 28, flexWrap: "wrap" }}>
            {["QLD", "NSW", "VIC", "SA", "WA", "TAS", "NT", "ACT"].map((s) => (
              <span key={s} style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 500 }}>{s}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
