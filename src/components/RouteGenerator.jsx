import { useState } from "react";

const scenarioCards = [
  { id: "controlled_intersection", icon: "\uD83D\uDEA6", label: "Controlled Intersection", desc: "Traffic lights, signals" },
  { id: "roundabout", icon: "\uD83D\uDD04", label: "Roundabout", desc: "Single & multi-lane" },
  { id: "school_zone", icon: "\uD83C\uDFEB", label: "School Zone", desc: "40km/h speed management" },
  { id: "heavy_traffic", icon: "\uD83D\uDE97", label: "Heavy Traffic", desc: "Multi-lane, busy roads" },
  { id: "pedestrian", icon: "\uD83D\uDEB6", label: "Pedestrian Areas", desc: "Crossings, shared zones" },
  { id: "lane_change", icon: "\u2194\uFE0F", label: "Lane Change", desc: "Mirror, signal, merge" },
  { id: "hill_start", icon: "\u26F0\uFE0F", label: "Hill Start", desc: "Incline management" },
  { id: "railway", icon: "\uD83D\uDE82", label: "Railway Crossing", desc: "Level crossing protocol" },
  { id: "merge", icon: "\u21AA\uFE0F", label: "Merge / Slip Lane", desc: "Highway entry, slip lanes" },
  { id: "t_intersection", icon: "\u2934\uFE0F", label: "T-Intersection", desc: "Give way, stop signs" },
  { id: "multi_lane", icon: "\uD83D\uDEE3\uFE0F", label: "Multi-Lane Road", desc: "Lane discipline" },
  { id: "parking", icon: "\uD83C\uDD7F\uFE0F", label: "Parking", desc: "Parallel, angle, reverse" },
];
const states = ["NSW", "VIC", "QLD", "SA", "WA", "TAS", "NT", "ACT"];

export default function RouteGenerator({ onBack, user }) {
  const [routeType, setRouteType] = useState("centre");
  const [address, setAddress] = useState("");
  const [endAddress, setEndAddress] = useState("");
  const [jurisdiction, setJurisdiction] = useState("QLD");
  const [selectedScenarios, setSelectedScenarios] = useState(scenarioCards.map((s) => s.id));
  const [distance, setDistance] = useState(8);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");

  function toggleScenario(id) { setSelectedScenarios((p) => p.includes(id) ? p.filter((s) => s !== id) : [...p, id]); }

  async function generate() {
    if (!address.trim()) return;
    const scenarioNames = selectedScenarios.map((id) => scenarioCards.find((s) => s.id === id)?.label).filter(Boolean);
    const systemPrompt = `You are the LDriver AI Route Generator for Australian driving tests.\nJURISDICTION: ${jurisdiction}\nROUTE TYPE: ${routeType === "centre" ? "Circular loop" : "Point A to B"}\nDISTANCE: ~${distance}km\nSCENARIOS: ${scenarioNames.join(", ")}\n\nGenerate: ## Route Overview, ## Scenarios Covered, ## Step-by-Step Directions (numbered, with street names, practice points, road rules), ## Tips for This Route.\nUse **bold** for key terms. Use real street names where known.`;
    const userMsg = `Generate route from: ${address}${routeType === "home" ? `\nTo: ${endAddress}` : ""}\nJurisdiction: ${jurisdiction}, Distance: ~${distance}km, Scenarios: ${scenarioNames.join(", ")}`;
    setLoading(true); setResponse("");
    const { callClaude } = await import("../utils/ai");
    const result = await callClaude({ userId: user?.id || "anonymous", feature: "route_generator", maxTokens: 4000, system: systemPrompt, messages: [{ role: "user", content: userMsg }] });
    if (result.text) setResponse(result.text); else setResponse(result.error);
    setLoading(false);
  }

  const renderMd = (text) => text
    .replace(/^### (.+)$/gm, '<h4 style="font-size:16px;color:var(--teal);font-weight:700;margin:18px 0 8px">$1</h4>')
    .replace(/^## (.+)$/gm, '<h3 style="font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--accent);margin:24px 0 10px">$1</h3>')
    .replace(/^> (.+)$/gm, '<blockquote style="border-left:3px solid var(--accent);padding:12px 16px;margin:16px 0;background:var(--accent-subtle);border-radius:0 var(--radius) var(--radius) 0;color:var(--text)">$1</blockquote>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text);font-weight:600">$1</strong>')
    .replace(/\n\n/g, '</p><p style="margin-bottom:14px;line-height:1.7">')
    .replace(/\n/g, "<br>");

  return (
    <div className="container animate-in" style={{ paddingTop: 40, paddingBottom: 64 }}>
      <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>&larr; Back</button>
      <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Route <span style={{ color: "var(--accent)" }}>Generator</span></h2>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>AI-generated practice driving test routes tailored to your area</p>

      {!response && (
        <div className="card">
          {/* Route type */}
          <div className="grid-2" style={{ gap: 8, marginBottom: 20 }}>
            {[{ id: "centre", label: "Test Centre Route", desc: "Circular loop" }, { id: "home", label: "From Home", desc: "Point A to B" }].map((rt) => (
              <button key={rt.id} className={`card ${routeType === rt.id ? "card-interactive" : ""}`}
                onClick={() => setRouteType(rt.id)}
                style={{ textAlign: "center", cursor: "pointer", padding: "14px", borderColor: routeType === rt.id ? "var(--accent)" : "var(--border)", background: routeType === rt.id ? "var(--accent-subtle)" : "var(--surface)" }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{rt.label}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{rt.desc}</div>
              </button>
            ))}
          </div>

          {/* Address + state */}
          <div className="grid-2" style={{ gap: 12, marginBottom: 16, gridTemplateColumns: "1fr auto" }}>
            <div><label className="label">{routeType === "centre" ? "Test Centre / Starting Address" : "Starting Address"}</label><input className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. 123 Main St, Brisbane QLD" /></div>
            <div><label className="label">State</label><select className="input" value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)} style={{ width: 80 }}>{states.map((j) => <option key={j} value={j}>{j}</option>)}</select></div>
          </div>
          {routeType === "home" && <div style={{ marginBottom: 16 }}><label className="label">Destination</label><input className="input" value={endAddress} onChange={(e) => setEndAddress(e.target.value)} placeholder="e.g. Test Centre address" /></div>}

          {/* Scenarios */}
          <div className="flex-between" style={{ marginBottom: 12 }}>
            <label className="label" style={{ marginBottom: 0 }}>Scenarios to Include</label>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelectedScenarios(scenarioCards.map((s) => s.id))}>Select All</button>
          </div>
          <div className="grid-2" style={{ gap: 8, marginBottom: 20 }}>
            {scenarioCards.map((s) => {
              const active = selectedScenarios.includes(s.id);
              return (
                <button key={s.id} className={`card ${active ? "" : ""}`} onClick={() => toggleScenario(s.id)}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", cursor: "pointer", textAlign: "left", borderColor: active ? "var(--accent)" : "var(--border)", background: active ? "var(--accent-subtle)" : "var(--surface)", position: "relative" }}>
                  {active && <span style={{ position: "absolute", top: 6, right: 8, color: "var(--accent)", fontWeight: 700, fontSize: 12 }}>{"\u2713"}</span>}
                  <span style={{ fontSize: 16 }}>{s.icon}</span>
                  <div><div style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</div><div style={{ fontSize: 11, color: "var(--muted)" }}>{s.desc}</div></div>
                </button>
              );
            })}
          </div>

          {/* Distance */}
          <label className="label">Distance: <span style={{ color: "var(--accent)", fontWeight: 700 }}>{distance}km</span></label>
          <input type="range" min="2" max="30" value={distance} onChange={(e) => setDistance(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--accent)", marginBottom: 20 }} />

          <button className="btn btn-primary btn-lg" onClick={generate} disabled={loading || !address.trim()} style={{ width: "100%" }}>
            {loading ? "Generating route..." : "Generate Practice Route"}
          </button>
        </div>
      )}

      {response && (
        <div className="animate-in">
          <div className="card" style={{ lineHeight: 1.8, fontSize: 15 }} dangerouslySetInnerHTML={{ __html: renderMd(response) }} />
          <div className="grid-2" style={{ gap: 12, marginTop: 16 }}>
            <button className="btn btn-ghost" onClick={() => setResponse("")}>Modify & Regenerate</button>
            <button className="btn btn-ghost" onClick={() => { setResponse(""); setAddress(""); setEndAddress(""); }}>Start Over</button>
          </div>
        </div>
      )}
    </div>
  );
}
