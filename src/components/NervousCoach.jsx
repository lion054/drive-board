import { useState } from "react";

const situations = [
  { id: "general", icon: "\uD83D\uDE1F", title: "General Anxiety", desc: "Broad sense of overwhelm or dread before/during driving" },
  { id: "road_pressure", icon: "\uD83D\uDE20", title: "Road Pressure", desc: "Tailgating, honking, impatient drivers, L-plate shame" },
  { id: "low_confidence", icon: "\uD83E\uDDE0", title: "Cognitive Overload", desc: "Freezing at junctions, decision paralysis, hesitation" },
  { id: "test_day", icon: "\uD83D\uDCCB", title: "Test-Day Nerves", desc: "Performance anxiety about the upcoming practical test" },
  { id: "family_supervision", icon: "\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67", title: "Family Supervision", desc: "Stress and conflict during practice with family members" },
  { id: "new_instructor", icon: "\uD83D\uDC64", title: "New Instructor", desc: "Nervous about starting with a new or first-ever instructor" },
];

const EMERGENCY_PROMPT = `\uD83D\uDEA8 EMERGENCY MODE\nROLE: You are the LDriver AI Confidence Coach — an expert driving psychologist. A driver has activated Emergency Mode. Their test is today/tomorrow.\n\nDeliver immediate nervous-system-regulating support. Output sections: ## Take a Breath First, ## Box Breathing — Do This Now, ## Three Things to Remember Today, ## Grounding Mantra (blockquote), ## You Are More Ready Than You Feel. Keep under 400 words. Use **bold** for key phrases.`;

const PROMPTS = {
  general: `ROLE: You are the LDriver AI Confidence Coach for anxious learner drivers experiencing general driving anxiety.\n\nOutput: ## You're Not Alone, ## Why the Body Does This, ## Your Pre-Drive Ritual (4-step numbered list with **bold** verbs), ## During the Drive — Staying Grounded, ## Grounding Mantra (blockquote), ## Your 4-Week Exposure Plan, ## You've Got This.\n\nKeep under 2000 tokens. Use **bold** for key techniques. Use > for mantra.`,
  road_pressure: `ROLE: You are the LDriver AI Confidence Coach. Driver is anxious about tailgating, honking, impatient drivers.\n\nOutput: ## The Road Belongs to You Too, ## Why Other Drivers Behave This Way, ## Your Legal Rights — Know Them (4 bolded rights), ## Tactical Strategies for Pressure Moments (5 numbered), ## Boundary Mantra (blockquote), ## Reframing the L-Plate, ## Building Road Confidence Over Time.\n\nKeep under 2000 tokens. Vary content each time (DYNAMIC VARIATION ENGINE).`,
  low_confidence: `ROLE: You are the LDriver AI Confidence Coach. Driver freezes at junctions, can't judge gaps.\n\nOutput: ## Why Hesitation Happens, ## The LADA Framework (**L**ook/**A**ssess/**D**ecide/**A**ct), ## Gap Acceptance — The Key Skill, ## The Committed Driver Mindset, ## Decision Mantra (blockquote), ## Your 3-Week Confidence Drill Plan, ## You've Got This.\n\nKeep under 2000 tokens.`,
  test_day: `ROLE: You are the LDriver AI Confidence Coach. Driver has test-day performance anxiety.\n\nOutput: ## What the Test Actually Is, ## What Examiners Actually Look For (5 bolded points), ## The Night Before (bulleted checklist), ## Test Morning Routine (5 numbered steps), ## If You Make a Mistake During the Test, ## Test Start Mantra (blockquote), ## The Day of Your Test Is Just Another Drive.\n\nKeep under 2000 tokens.`,
  family_supervision: `ROLE: You are the LDriver AI Confidence Coach. Driver has stress during family-supervised practice.\n\nOutput: ## Why Family Supervision Is Uniquely Hard, ## What Your Supervisor Is Probably Experiencing, ## The Pre-Drive Conversation (include script in quotes), ## During the Drive — Communication Tactics (4 numbered), ## After the Drive — Debrief Without Conflict, ## Using Professional Lessons as a Reset, ## Tension Reset Mantra (blockquote), ## You Can Make This Work.\n\nKeep under 2000 tokens.`,
  new_instructor: `ROLE: You are the LDriver AI Confidence Coach. Driver is nervous about a new instructor.\n\nOutput: ## It Is Normal — And Expected, ## What Your Instructor Is Actually Thinking (4 bolded insights), ## What to Expect in Your First Lesson (5 numbered steps), ## Tell Your Instructor About Your Nerves (include script in quotes), ## The "New Observer Effect", ## First Lesson Mantra (blockquote), ## After the First Lesson, ## You're Going to Be Fine.\n\nKeep under 2000 tokens.`,
};

export default function NervousCoach({ onBack, user }) {
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState("");
  const [emergency, setEmergency] = useState(false);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");

  async function submit() {
    const systemPrompt = emergency ? EMERGENCY_PROMPT : PROMPTS[selected] || PROMPTS.general;
    const userMsg = detail.trim() ? `Additional context: ${detail}\n\nPlease provide your personalised support strategy now.` : "Please provide your support strategy now.";
    setLoading(true); setResponse("");
    const { callClaude } = await import("../utils/ai");
    const result = await callClaude({ userId: user?.id || "anonymous", feature: "nervous_coach", maxTokens: emergency ? 1000 : 2000, system: systemPrompt, messages: [{ role: "user", content: userMsg }] });
    if (result.text) setResponse(result.text); else setResponse(result.error);
    setLoading(false);
  }

  function reset() { setSelected(null); setDetail(""); setEmergency(false); setResponse(""); }

  const renderMd = (text) => text
    .replace(/^## (.+)$/gm, '<h3 style="font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--accent);margin:24px 0 10px;letter-spacing:-0.01em">$1</h3>')
    .replace(/^> (.+)$/gm, '<blockquote style="border-left:3px solid var(--accent);padding:12px 16px;margin:16px 0;background:var(--accent-subtle);border-radius:0 var(--radius) var(--radius) 0;font-style:italic;color:var(--text)">$1</blockquote>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text);font-weight:600">$1</strong>')
    .replace(/\n\n/g, '</p><p style="margin-bottom:14px;line-height:1.7">')
    .replace(/\n/g, "<br>");

  return (
    <div className="container animate-in" style={{ paddingTop: 40, paddingBottom: 64 }}>
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>&larr; Back</button>
      <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Confidence <span style={{ color: "var(--accent)" }}>Coach</span></h2>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>AI-powered coaching for nervous and anxious drivers</p>

      {/* Emergency */}
      <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, borderColor: emergency ? "var(--danger)" : "var(--border)", background: emergency ? "var(--danger-subtle)" : "var(--card)", gap: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 22 }}>{"\uD83D\uDEA8"}</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: emergency ? "var(--danger)" : "var(--text)" }}>Emergency Mode</div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>Test is today or tomorrow? Get immediate support.</div>
          </div>
        </div>
        <button className={`btn btn-sm ${emergency ? "btn-danger" : "btn-ghost"}`}
          onClick={() => { setEmergency(!emergency); if (!emergency) setSelected("emergency"); else setSelected(null); }}>
          {emergency ? "Cancel" : "Activate"}
        </button>
      </div>

      {!response && (
        <>
          {!emergency && (
            <>
              <label className="label" style={{ marginBottom: 12 }}>Select your situation</label>
              <div className="grid-2" style={{ gap: 12, marginBottom: 24 }}>
                {situations.map((s) => (
                  <button key={s.id} className={`card ${selected === s.id ? "card-interactive" : ""}`}
                    onClick={() => setSelected(s.id)}
                    style={{ textAlign: "left", cursor: "pointer", borderColor: selected === s.id ? "var(--accent)" : "var(--border)", background: selected === s.id ? "var(--accent-subtle)" : "var(--card)", position: "relative" }}>
                    {selected === s.id && <span style={{ position: "absolute", top: 10, right: 12, color: "var(--accent)", fontWeight: 700 }}>{"\u2713"}</span>}
                    <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{s.title}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.4 }}>{s.desc}</div>
                  </button>
                ))}
              </div>
            </>
          )}

          {selected && (
            <div className="animate-in">
              <label className="label">Tell us more (optional)</label>
              <textarea className="input" value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Any specific details about your situation..." rows={3} />
              <button className="btn btn-primary btn-lg" onClick={submit} disabled={loading} style={{ width: "100%", marginTop: 16 }}>
                {loading ? "Generating your strategy..." : "Get Your Strategy"}
              </button>
            </div>
          )}
        </>
      )}

      {response && (
        <div className="animate-in">
          {emergency && <div className="badge badge-danger" style={{ marginBottom: 16, padding: "8px 16px", fontSize: 13 }}>{"\uD83D\uDEA8"} Emergency Response</div>}
          <div className="card" style={{ lineHeight: 1.8, fontSize: 15 }} dangerouslySetInnerHTML={{ __html: renderMd(response) }} />
          <button className="btn btn-ghost" onClick={reset} style={{ width: "100%", marginTop: 16 }}>Start Over</button>
        </div>
      )}
    </div>
  );
}
