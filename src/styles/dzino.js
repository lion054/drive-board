// Design system from dzino source files — exact match
export const D = {
  bg: "#0a0e1a",
  surface: "#111827",
  surface2: "#1a2236",
  accent: "#f5a623",
  accent2: "#e8572a",
  green: "#2dd4a0",
  text: "#e8eaf0",
  muted: "#6b7a99",
  border: "#1f2d45",
  glow: "rgba(245,166,35,0.15)",
  emg: "#c0392b",
};

export const fontDisplay = "'Bebas Neue', sans-serif";
export const fontBody = "'DM Sans', sans-serif";
export const fontMono = "'DM Mono', monospace";

// Shared component styles
export const cardStyle = {
  background: D.surface,
  border: `1px solid ${D.border}`,
  borderRadius: 4,
  padding: 32,
  marginBottom: 32,
  position: "relative",
  overflow: "hidden",
};

export const cardGradientTop = {
  content: "''",
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  height: 2,
  background: `linear-gradient(90deg, ${D.accent}, ${D.accent2})`,
};

export const labelStyle = {
  fontFamily: fontMono,
  fontSize: 11,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: D.muted,
  marginBottom: 12,
  display: "block",
};

export const actionBtnStyle = {
  width: "100%",
  padding: 18,
  marginTop: 24,
  background: `linear-gradient(135deg, ${D.accent}, ${D.accent2})`,
  border: "none",
  borderRadius: 3,
  color: "#0a0e1a",
  fontFamily: fontDisplay,
  fontSize: 24,
  letterSpacing: "0.08em",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 12,
  transition: "all 0.2s",
};

export const scenarioCardStyle = (selected) => ({
  background: selected ? "rgba(245,166,35,0.08)" : D.surface2,
  border: `1px solid ${selected ? D.accent : D.border}`,
  borderRadius: 4,
  padding: "16px 14px",
  cursor: "pointer",
  transition: "all 0.2s",
  userSelect: "none",
  position: "relative",
  overflow: "hidden",
  textAlign: "left",
  boxShadow: selected ? `0 0 0 1px rgba(245,166,35,0.2), inset 0 0 20px rgba(245,166,35,0.04)` : "none",
});

export const startOverBtnStyle = {
  background: "rgba(45,212,160,0.08)",
  border: "1px solid rgba(45,212,160,0.3)",
  color: D.green,
  fontFamily: fontMono,
  fontSize: 11,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  padding: "8px 14px",
  borderRadius: 3,
  cursor: "pointer",
  transition: "all 0.2s",
};

export const inputStyle = {
  backgroundColor: D.surface2,
  border: `1px solid ${D.border}`,
  color: "#ffffff",
  fontFamily: fontBody,
  fontSize: 16,
  padding: 18,
  borderRadius: 3,
  outline: "none",
  width: "100%",
  lineHeight: 1.5,
  transition: "border-color 0.2s",
};

export const selectStyle = {
  ...inputStyle,
  fontSize: 14,
  padding: "12px 14px",
  appearance: "auto",
};

// Renders markdown output matching the coach-response styling
export function renderCoachMarkdown(text) {
  return text
    .replace(/^## (.+)$/gm, `<h2 style="font-family:${fontDisplay};font-size:28px;color:${D.accent};margin:28px 0 12px;letter-spacing:0.05em;overflow-wrap:break-word;word-break:break-word">$1</h2>`)
    .replace(/^### (.+)$/gm, `<h3 style="font-size:17px;color:${D.green};font-weight:600;margin:20px 0 8px;overflow-wrap:break-word">$1</h3>`)
    .replace(/^> (.+)$/gm, `<blockquote style="border-left:4px solid ${D.accent};padding:14px 20px;color:${D.text};margin:20px 0;font-size:16px;background:rgba(245,166,35,0.05);border-radius:0 3px 3px 0;overflow-wrap:break-word">$1</blockquote>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#fff;font-weight:600">$1</strong>')
    .replace(/^(\d+)\. /gm, '<span style="color:#f5a623;font-weight:600">$1.</span> ')
    .replace(/^- /gm, '<span style="color:#6b7a99">•</span> ')
    .replace(/\n\n/g, '</p><p style="margin-bottom:16px;overflow-wrap:break-word">')
    .replace(/\n/g, "<br>");
}

// Google Fonts import for dzino pages
export const dzinoFontsCSS = `@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');`;
