import { useState } from "react";
import { C, fontHead } from "../styles/tokens";

const scenarios = [
  { value: "blank", label: "Interactive Board" },
  { value: "t-intersect-giveway", label: "T-Intersection (Give Way)" },
  { value: "t-intersect-stop", label: "T-Intersection (Stop)" },
  { value: "crossroad-giveway", label: "4-Way Crossroad (Give Way)" },
  { value: "crossroad-stop", label: "4-Way Crossroad (Stop)" },
  { value: "roundabout", label: "Single Roundabout" },
  { value: "roundabout-double", label: "Dual Lane Roundabout" },
  { value: "highway-merge", label: "Highway Merge" },
  { value: "slip-lane", label: "Slip Lane" },
];

const tools = [
  { id: "cursor", label: "Pointer", icon: "\uD83D\uDDB1\uFE0F", w: "100%" },
  { id: "car-red", label: "Red Car", icon: "\uD83D\uDE97", w: "48%" },
  { id: "car-blue", label: "Blue Car", icon: "\uD83D\uDE99", w: "48%" },
  { id: "car-ai", label: "Auto Car", icon: "\uD83E\uDD16", w: "48%" },
  { id: "pedestrian", label: "Pedestrian", icon: "\uD83D\uDEB6", w: "48%" },
];

const signs = [
  { id: "traffic-light", label: "Traffic Light", icon: "\uD83D\uDEA5", w: "100%" },
  { id: "stop-sign", label: "Stop Sign", icon: "\uD83D\uDED1", w: "48%" },
  { id: "give-way", label: "Give Way", icon: "\uD83D\uDD3D", w: "48%" },
  { id: "turn-arrow", label: "Turn Arrow", icon: "\u2934\uFE0F", w: "100%" },
];

const lines = [
  { id: "line-solid", label: "Solid", w: "48%" },
  { id: "line-dotted", label: "Dotted", w: "48%" },
  { id: "line-double", label: "Double Line", w: "100%" },
  { id: "marker", label: "Draw", icon: "\uD83D\uDD8D\uFE0F", w: "48%" },
  { id: "text", label: "Text", icon: "\uD83D\uDD24", w: "48%" },
];

const markerColors = [
  { value: "#000000", label: "Black" },
  { value: "#c0392b", label: "Red" },
  { value: "#f1c40f", label: "Yellow" },
  { value: "#2980b9", label: "Blue" },
];

export default function BoardToolbar({ boardRef, hidden }) {
  const [activeTool, setActiveTool] = useState("cursor");
  const [scenario, setScenario] = useState("blank");
  const [trafficOn, setTrafficOn] = useState(true);
  const [nightMode, setNightMode] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [autoSteer, setAutoSteer] = useState(true);
  const [showVision, setShowVision] = useState(false);
  const [markerColor, setMarkerColor] = useState("#000000");
  const [aiSpeed, setAiSpeed] = useState(1.0);

  if (hidden) return null;

  const b = boardRef?.current;

  const setTool = (id) => { setActiveTool(id); b?.setTool(id); };

  const btnStyle = (active, w, extraStyle) => ({
    padding: "7px 10px", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 600,
    border: `1px solid ${active ? C.accent : C.border}`,
    background: active ? `rgba(232,164,74,.2)` : C.surface,
    color: active ? C.accent : C.text,
    width: w || "auto", textAlign: "center",
    ...extraStyle,
  });

  const groupLabel = { fontSize: 10, fontWeight: 800, color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 };
  const groupStyle = { display: "flex", flexDirection: "column", gap: 6, paddingBottom: 12, borderBottom: `1px solid ${C.border}`, marginBottom: 6 };
  const rowStyle = { display: "flex", gap: 4, flexWrap: "wrap" };

  return (
    <div style={{
      width: 220, background: C.surface, borderRight: `1px solid ${C.border}`,
      padding: 12, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, flexShrink: 0,
    }}>
      {/* Scenario */}
      <div style={groupStyle}>
        <span style={groupLabel}>Scenario</span>
        <select className="dt-input" value={scenario} onChange={(e) => { setScenario(e.target.value); b?.setScenario(e.target.value); }}
          style={{ fontSize: 12, padding: "6px 8px" }}>
          {scenarios.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <button className="dt-btn" onClick={() => { setNightMode(!nightMode); b?.toggleNight(); }}
          style={btnStyle(nightMode, "100%", { background: nightMode ? "var(--accent)" : "var(--surface)", color: nightMode ? "var(--text-on-accent)" : "var(--text)", border: "none" })}>
          {nightMode ? "Day Mode" : "Night Mode"}
        </button>
      </div>

      {/* Traffic */}
      <div style={groupStyle}>
        <span style={groupLabel}>AI Traffic</span>
        <div style={rowStyle}>
          <button className="dt-btn" onClick={() => { setTrafficOn(!trafficOn); b?.toggleTraffic(); }}
            style={btnStyle(false, "50%", { background: trafficOn ? "var(--success)" : "var(--danger)", color: "var(--text-on-color)", border: "none" })}>
            Traffic: {trafficOn ? "ON" : "OFF"}
          </button>
          <button className="dt-btn" onClick={() => { setFrozen(!frozen); b?.toggleFreeze(); }}
            style={btnStyle(frozen, "48%")}>
            {frozen ? "Resume" : "Freeze"}
          </button>
        </div>
        <button className="dt-btn" onClick={() => b?.stepFrame()} style={btnStyle(false, "100%")}>Step</button>
        <button className="dt-btn" onClick={() => { setAutoSteer(!autoSteer); b?.toggleAutoSteer(); }}
          style={btnStyle(autoSteer, "100%", { background: autoSteer ? "var(--teal-subtle)" : "var(--surface)" })}>
          Auto-Steer {autoSteer ? "ON" : "OFF"}
        </button>
        <button className="dt-btn" onClick={() => b?.restartTraffic()}
          style={btnStyle(false, "100%", { background: "var(--warn)", color: "var(--text-on-color)", border: "none" })}>
          Restart Traffic
        </button>
        <div>
          <span style={{ fontSize: 10, fontWeight: 700, color: C.muted }}>Speed: {aiSpeed.toFixed(1)}x</span>
          <input type="range" min="0.2" max="2.5" step="0.1" value={aiSpeed}
            onChange={(e) => { const v = parseFloat(e.target.value); setAiSpeed(v); b?.setAiSpeed(v); }}
            style={{ width: "100%", accentColor: C.accent }} />
        </div>
      </div>

      {/* Tools */}
      <div style={groupStyle}>
        <span style={groupLabel}>Trainer Tools</span>
        <div style={rowStyle}>
          {tools.map((t) => (
            <button key={t.id} className="dt-btn" onClick={() => setTool(t.id)}
              style={btnStyle(activeTool === t.id, t.w)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <button className="dt-btn" onClick={() => { setShowVision(!showVision); b?.toggleVision(); }}
          style={btnStyle(showVision, "100%")}>
          Blind Spots {showVision ? "ON" : "OFF"}
        </button>
        <div style={{ display: "flex", gap: 4 }}>
          <button className="dt-btn" onClick={() => b?.undo()} style={btnStyle(false, "48%", { background: "var(--warn)", color: "var(--text-on-color)", border: "none" })}>Undo</button>
          <button className="dt-btn" onClick={() => b?.clearAll()} style={btnStyle(false, "48%", { background: "var(--danger)", color: "var(--text-on-color)", border: "none" })}>Clear</button>
        </div>
      </div>

      {/* Signs */}
      <div style={groupStyle}>
        <span style={groupLabel}>Signs & Lights</span>
        <div style={rowStyle}>
          {signs.map((t) => (
            <button key={t.id} className="dt-btn" onClick={() => setTool(t.id)}
              style={btnStyle(activeTool === t.id, t.w)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Drawing */}
      <div style={groupStyle}>
        <span style={groupLabel}>Drawing</span>
        <div style={rowStyle}>
          {lines.map((t) => (
            <button key={t.id} className="dt-btn" onClick={() => setTool(t.id)}
              style={btnStyle(activeTool === t.id, t.w)}>
              {t.icon || ""} {t.label}
            </button>
          ))}
        </div>
        <select className="dt-input" value={markerColor}
          onChange={(e) => { setMarkerColor(e.target.value); b?.setMarkerColor(e.target.value); }}
          style={{ fontSize: 12, padding: "6px 8px" }}>
          {markerColors.map((c) => <option key={c.value} value={c.value}>{c.label} Marker</option>)}
        </select>
      </div>

      {/* View Toggle */}
      <div style={{ ...groupStyle, borderBottom: "none" }}>
        <span style={groupLabel}>View</span>
        <button className="dt-btn" onClick={() => {
          const next = b?.viewMode === "2d" ? "3d" : "2d";
          b?.setViewMode(next);
        }}
          style={btnStyle(false, "100%", { background: "var(--teal)", color: "var(--text-on-color)", border: "none" })}>
          {b?.viewMode === "3d" ? "Switch to 2D" : "Switch to 3D"}
        </button>
      </div>
    </div>
  );
}
