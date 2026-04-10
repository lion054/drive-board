import { useState, useRef } from "react";

const jurisdictions = ["Queensland", "New South Wales", "Victoria", "Western Australia", "South Australia", "Tasmania", "Northern Territory", "ACT", "New Zealand"];
const tones = [
  { value: "encouraging", label: "Encouraging", desc: "Warm, learning-focused" },
  { value: "professional", label: "Professional", desc: "Formal, clinical" },
  { value: "direct", label: "Direct", desc: "Blunt, no softening" },
  { value: "detailed", label: "Detailed", desc: "Educational, explains rules" },
];

export default function AssessmentDebrief({ onBack, user }) {
  const [jurisdiction, setJurisdiction] = useState("Queensland");
  const [tone, setTone] = useState("encouraging");
  const [length, setLength] = useState("full");
  const [lessonPlan, setLessonPlan] = useState(true);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  const fileRef = useRef(null);

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1600 / img.width);
        canvas.width = img.width * scale; canvas.height = img.height * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const jpeg = canvas.toDataURL("image/jpeg", 0.8);
        setImage(jpeg.split(",")[1]); setPreview(jpeg);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function analyze() {
    if (!image) return;
    const toneInstr = { encouraging: "Warm, frame errors as learning opportunities.", professional: "Formal, clinical, third-person.", direct: "Blunt, short sentences.", detailed: "Educational, explain every rule." }[tone];
    const lengthInstr = { full: "Full report with all sections.", short: "Short: top 3 errors, 3-point plan. Max 400 words.", executive: "Single paragraph, 100-150 words." }[length];
    const systemPrompt = `You are the LDriver AI Virtual Assessor for Australian driving tests.\nTONE: ${toneInstr}\nLENGTH: ${lengthInstr}\nLESSON PLAN: ${lessonPlan ? "Include full Practice/Post-Licence Plan." : "No lesson plan. Brief Next Steps only."}\nJURISDICTION: ${jurisdiction}\n\nRead the test sheet marks. Output: ## Result, ## Error Analysis, ## Strengths, ${lessonPlan ? "## Practice Plan, " : ""}## Next Steps.\nUse **bold** for key terms. Be specific to the sheet.`;

    setLoading(true); setResponse("");
    const { callClaude } = await import("../utils/ai");
    const result = await callClaude({ userId: user?.id || "anonymous", feature: "assessment_debrief", maxTokens: 8000, system: systemPrompt, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } }, { type: "text", text: `Jurisdiction: ${jurisdiction}. Analyze and produce the Assessment Debrief.` }] }] });
    if (result.text) setResponse(result.text); else setResponse(result.error);
    setLoading(false);
  }

  const renderMd = (text) => text
    .replace(/^## (.+)$/gm, '<h3 style="font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--accent);margin:24px 0 10px">$1</h3>')
    .replace(/^> (.+)$/gm, '<blockquote style="border-left:3px solid var(--teal);padding:12px 16px;margin:16px 0;background:var(--teal-subtle);border-radius:0 var(--radius) var(--radius) 0;color:var(--text)">$1</blockquote>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text);font-weight:600">$1</strong>')
    .replace(/\n\n/g, '</p><p style="margin-bottom:14px;line-height:1.7">')
    .replace(/\n/g, "<br>");

  return (
    <div className="container animate-in" style={{ paddingTop: 40, paddingBottom: 64 }}>
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>&larr; Back</button>
      <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Assessment <span style={{ color: "var(--accent)" }}>Debrief</span></h2>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>Upload your driving test score sheet for AI-powered analysis</p>

      {!response && (
        <div className="card">
          {/* Upload */}
          <label className="label">Upload Assessment Sheet</label>
          <div onClick={() => fileRef.current?.click()}
            style={{ border: `2px dashed ${preview ? "var(--accent)" : "var(--border)"}`, borderRadius: "var(--radius-lg)", padding: preview ? 0 : 48, textAlign: "center", cursor: "pointer", overflow: "hidden", background: "var(--surface)", marginBottom: 24 }}>
            {preview ? <img src={preview} alt="Sheet" style={{ width: "100%", maxHeight: 400, objectFit: "contain" }} />
              : <div><div style={{ fontSize: 36, marginBottom: 8, opacity: 0.5 }}>{"\uD83D\uDCF7"}</div><p style={{ color: "var(--muted)", fontSize: 14 }}>Click to upload or drag & drop</p><p style={{ fontSize: 12, color: "var(--muted)" }}>JPG, PNG, or WEBP</p></div>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
          {preview && <button className="btn btn-danger btn-sm" onClick={() => { setImage(null); setPreview(null); }} style={{ marginBottom: 20 }}>Remove Photo</button>}

          {/* Options */}
          <div className="grid-2" style={{ gap: 16, marginBottom: 20 }}>
            <div><label className="label">Jurisdiction</label><select className="input" value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)}>{jurisdictions.map((j) => <option key={j} value={j}>{j}</option>)}</select></div>
            <div><label className="label">Report Length</label><select className="input" value={length} onChange={(e) => setLength(e.target.value)}><option value="full">Full Report</option><option value="short">Short Summary</option><option value="executive">Executive Summary</option></select></div>
          </div>

          {/* Tone */}
          <label className="label">Tone</label>
          <div className="grid-2" style={{ gap: 8, marginBottom: 20 }}>
            {tones.map((t) => (
              <button key={t.value} className={`card ${tone === t.value ? "card-interactive" : ""}`}
                onClick={() => setTone(t.value)}
                style={{ padding: "12px 14px", cursor: "pointer", textAlign: "left", borderColor: tone === t.value ? "var(--accent)" : "var(--border)", background: tone === t.value ? "var(--accent-subtle)" : "var(--surface)", position: "relative" }}>
                {tone === t.value && <span style={{ position: "absolute", top: 8, right: 10, color: "var(--accent)", fontWeight: 700 }}>{"\u2713"}</span>}
                <div style={{ fontSize: 13, fontWeight: 600 }}>{t.label}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{t.desc}</div>
              </button>
            ))}
          </div>

          {/* Lesson plan toggle */}
          <div className="flex-between" style={{ marginBottom: 20 }}>
            <label className="label" style={{ marginBottom: 0 }}>Include Lesson Plan</label>
            <button className={`btn btn-sm ${lessonPlan ? "btn-primary" : "btn-ghost"}`} onClick={() => setLessonPlan(!lessonPlan)}>{lessonPlan ? "Yes" : "No"}</button>
          </div>

          <button className="btn btn-primary btn-lg" onClick={analyze} disabled={loading || !image} style={{ width: "100%" }}>
            {loading ? "Analyzing..." : "Analyze Assessment Sheet"}
          </button>
        </div>
      )}

      {response && (
        <div className="animate-in">
          <div className="card" style={{ lineHeight: 1.8, fontSize: 15 }} dangerouslySetInnerHTML={{ __html: renderMd(response) }} />
          <button className="btn btn-ghost" onClick={() => { setImage(null); setPreview(null); setResponse(""); }} style={{ width: "100%", marginTop: 16 }}>Analyze Another</button>
        </div>
      )}
    </div>
  );
}
