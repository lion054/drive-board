import { useRef, useEffect, useState } from "react";
import useBoardBridge from "../hooks/useBoardBridge";
import { AudioPlayer } from "../engine/VoiceRecorder";

export default function ReplayBoard({ recording, user, onExit, onMarkComplete }) {
  const iframeRef = useRef(null);
  const bridge = useBoardBridge(iframeRef);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);
  const startTimeRef = useRef(0); const pauseOffsetRef = useRef(0); const rafRef = useRef(null); const actionIndexRef = useRef(0); const audioPlayerRef = useRef(null);
  const duration = recording?.duration || 1; const actions = recording?.actions || []; const hasAudio = !!recording?.audioData;

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onExit();
      if (e.key === " " || e.code === "Space") { e.preventDefault(); playing ? pause() : play(); }
      if (e.key === "ArrowRight") seekTo(Math.min(1, progress + 0.02));
      if (e.key === "ArrowLeft") seekTo(Math.max(0, progress - 0.02));
    };
    window.addEventListener("keydown", handleKey);
    return () => { window.removeEventListener("keydown", handleKey); if (rafRef.current) cancelAnimationFrame(rafRef.current); if (audioPlayerRef.current) audioPlayerRef.current.destroy(); };
  }, [onExit]);

  useEffect(() => { if (hasAudio) audioPlayerRef.current = new AudioPlayer(recording.audioData, recording.audioMimeType); }, [recording, hasAudio]);

  function handleIframeLoad() { setTimeout(() => { if (recording?.initialState) bridge.loadState(recording.initialState); setReady(true); }, 500); }

  function applyAction(action) {
    if (action.action === "state_change" && action.detail?.paths) bridge.loadState({ paths: action.detail.paths });
    else if (action.action === "bg_change") bridge.loadState({ currentBg: action.detail?.currentBg });
    else if (action.action === "night_toggle") bridge.loadState({ isNightMode: action.detail?.isNightMode });
    else if (action.action === "traffic_toggle") bridge.loadState({ trafficEnabled: action.detail?.trafficEnabled });
  }

  function tick() {
    const elapsed = (Date.now() - startTimeRef.current) * speed;
    const time = pauseOffsetRef.current + elapsed;
    setCurrentTime(time); setProgress(Math.min(time / duration, 1));
    while (actionIndexRef.current < actions.length && actions[actionIndexRef.current].timestamp <= time) { applyAction(actions[actionIndexRef.current]); actionIndexRef.current++; }
    if (time >= duration) { setPlaying(false); setProgress(1); return; }
    rafRef.current = requestAnimationFrame(tick);
  }

  function play() { if (!ready) return; startTimeRef.current = Date.now(); setPlaying(true); rafRef.current = requestAnimationFrame(tick); if (audioPlayerRef.current) { audioPlayerRef.current.setSpeed(speed); audioPlayerRef.current.play(pauseOffsetRef.current / 1000); } }
  function pause() { if (rafRef.current) cancelAnimationFrame(rafRef.current); pauseOffsetRef.current = currentTime; setPlaying(false); if (audioPlayerRef.current) audioPlayerRef.current.pause(); }
  function seekTo(pct) {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const time = pct * duration; pauseOffsetRef.current = time; setCurrentTime(time); setProgress(pct);
    if (recording?.initialState) bridge.loadState(recording.initialState);
    actionIndexRef.current = 0;
    for (let i = 0; i < actions.length; i++) { if (actions[i].timestamp <= time) { applyAction(actions[i]); actionIndexRef.current = i + 1; } else break; }
    if (audioPlayerRef.current) audioPlayerRef.current.seekTo(pct);
    if (playing) { startTimeRef.current = Date.now(); rafRef.current = requestAnimationFrame(tick); }
  }
  function restart() { if (rafRef.current) cancelAnimationFrame(rafRef.current); pauseOffsetRef.current = 0; actionIndexRef.current = 0; setCurrentTime(0); setProgress(0); setPlaying(false); if (recording?.initialState) bridge.loadState(recording.initialState); if (audioPlayerRef.current) audioPlayerRef.current.seekTo(0); }
  function changeSpeed(s) { setSpeed(s); if (audioPlayerRef.current) audioPlayerRef.current.setSpeed(s); }
  const fmtMs = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`; };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Top bar */}
      <div className="board-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src="/logo.png" alt="LDriver" style={{ height: 22 }} />
          <span style={{ width: 1, height: 16, background: "var(--border)" }} />
          <span className="badge badge-accent" style={{ fontWeight: 700 }}>REPLAY</span>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{recording?.title || "Untitled"}</span>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>by {recording?.instructorName}</span>
          {hasAudio && <span className="badge badge-warn">VOICE</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {onMarkComplete && <button className="btn btn-sm" onClick={onMarkComplete} style={{ background: "var(--success)", color: "var(--text-on-color)" }}>Mark Complete</button>}
          <button className="btn btn-sm" onClick={onExit} style={{ background: "var(--danger)", color: "var(--text-on-color)" }}>Exit <span style={{ fontSize: 10, opacity: 0.6, marginLeft: 4 }}>ESC</span></button>
        </div>
      </div>

      <iframe ref={iframeRef} src="/board.html?mode=replay" style={{ flex: 1, border: "none", width: "100%" }} title="Replay" onLoad={handleIframeLoad} />

      {/* Transport */}
      <div className="transport">
        <button className="btn btn-primary btn-icon" onClick={playing ? pause : play} aria-label={playing ? "Pause" : "Play"}>{playing ? "||" : "\u25B6"}</button>
        <button className="btn btn-ghost btn-icon" onClick={restart}>↺</button>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)", minWidth: 80, fontVariantNumeric: "tabular-nums" }}>{fmtMs(currentTime)} / {fmtMs(duration)}</span>
        <input type="range" min="0" max="1000" value={Math.round(progress * 1000)} onChange={(e) => seekTo(Number(e.target.value) / 1000)} style={{ flex: 1, accentColor: "var(--accent)", cursor: "pointer" }} />
        {hasAudio && <button className={`btn btn-sm ${muted ? "btn-danger" : "btn-ghost"}`} onClick={() => { setMuted(!muted); audioPlayerRef.current?.setMuted(!muted); }}>{muted ? "MUTED" : "VOL"}</button>}
        <div style={{ display: "flex", gap: 4 }}>
          {[0.5, 1, 2].map((s) => (
            <button key={s} className={`btn btn-sm ${speed === s ? "btn-primary" : "btn-ghost"}`} onClick={() => changeSpeed(s)}>{s}x</button>
          ))}
        </div>
      </div>
    </div>
  );
}
