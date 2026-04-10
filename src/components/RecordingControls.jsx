export default function RecordingControls({ status, elapsed, onStart, onStop }) {
  const fmtTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  if (status === "idle") {
    return (
      <button className="btn btn-sm" onClick={onStart}
        style={{ background: "var(--danger-subtle)", color: "var(--danger)", border: "1px solid var(--danger)", display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--danger)", display: "inline-block" }} />
        REC
      </button>
    );
  }

  if (status === "recording") {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--danger)", animation: "pulse 1s ease-in-out infinite", display: "inline-block" }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--danger)", fontVariantNumeric: "tabular-nums" }}>
          REC {fmtTime(elapsed)}
        </span>
        <button className="btn btn-sm" onClick={onStop} style={{ background: "var(--danger)", color: "var(--text-on-color)" }}>STOP</button>
      </div>
    );
  }
  return null;
}
