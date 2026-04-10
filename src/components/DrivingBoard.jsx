import { useEffect, useRef, useState, useCallback } from "react";
import useBoardBridge from "../hooks/useBoardBridge";
import RecordingControls from "./RecordingControls";
import ScorePanel from "./ScorePanel";
import VoiceRecorder from "../engine/VoiceRecorder";

export default function DrivingBoard({ user, sessionId, onExit, onSaveRecording, onOpenAiCoach }) {
  const iframeRef = useRef(null);
  const bridge = useBoardBridge(iframeRef);
  const [recStatus, setRecStatus] = useState("idle");
  const [recElapsed, setRecElapsed] = useState(0);
  const [titlePrompt, setTitlePrompt] = useState(null);
  const [title, setTitle] = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [assessment, setAssessment] = useState(null);

  const recStartRef = useRef(0);
  const recActionsRef = useRef([]);
  const recInitialRef = useRef(null);
  const recTimerRef = useRef(null);
  const unsubRef = useRef(null);
  const lastEmitRef = useRef(0);
  const voiceRecorderRef = useRef(new VoiceRecorder());

  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onExit(); };
    window.addEventListener("keydown", handleKey);
    return () => { window.removeEventListener("keydown", handleKey); if (recTimerRef.current) clearInterval(recTimerRef.current); if (unsubRef.current) unsubRef.current(); };
  }, [onExit]);

  async function startRecording() {
    const state = await bridge.requestState();
    if (!state) return;
    recInitialRef.current = { paths: state.paths, currentBg: state.currentBg, isNightMode: state.isNightMode, trafficEnabled: state.trafficEnabled };
    recStartRef.current = Date.now(); recActionsRef.current = []; lastEmitRef.current = 0;
    setRecStatus("recording"); setRecElapsed(0);
    recTimerRef.current = setInterval(() => setRecElapsed(Math.floor((Date.now() - recStartRef.current) / 1000)), 1000);
    unsubRef.current = bridge.onMessage("BOARD_ACTION", (payload) => {
      const now = Date.now();
      if (payload.action === "state_change" && now - lastEmitRef.current < 500) return;
      lastEmitRef.current = now;
      recActionsRef.current.push({ timestamp: now - recStartRef.current, action: payload.action, detail: payload.detail });
    });
    if (voiceEnabled) await voiceRecorderRef.current.start();
  }

  async function stopRecording() {
    if (recTimerRef.current) clearInterval(recTimerRef.current);
    if (unsubRef.current) { unsubRef.current(); unsubRef.current = null; }
    let audio = null;
    if (voiceRecorderRef.current.isRecording) audio = await voiceRecorderRef.current.stop();
    const rec = { ...recInitialRef.current, id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), sessionId, instructorId: user?.id, instructorName: user?.name, title: "", createdAt: new Date().toISOString(), duration: Date.now() - recStartRef.current, initialState: recInitialRef.current, actions: recActionsRef.current, audioData: audio?.audioData || null, audioMimeType: audio?.audioMimeType || null };
    setRecStatus("idle"); setTitlePrompt(rec); setTitle("");
  }

  function handleSaveRecording() { if (titlePrompt) { titlePrompt.title = title.trim() || "Untitled Recording"; if (onSaveRecording) onSaveRecording(titlePrompt); setTitlePrompt(null); } }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Top bar */}
      <div className="board-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src="/logo.png" alt="LDriver" style={{ height: 22 }} />
          <span style={{ width: 1, height: 16, background: "var(--border)" }} />
          <span className="badge badge-success" style={{ gap: 6 }}>
            <span className="animate-pulse" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)", display: "inline-block" }} />
            Active Session
          </span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{user?.name}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <RecordingControls status={recStatus} elapsed={recElapsed} onStart={startRecording} onStop={stopRecording} />
          <button className={`btn btn-sm ${voiceEnabled ? "btn-danger" : "btn-ghost"}`} onClick={() => setVoiceEnabled(!voiceEnabled)}>
            {voiceEnabled ? "MIC ON" : "MIC"}
          </button>
          {onOpenAiCoach && <button className="btn btn-teal btn-sm" onClick={onOpenAiCoach}>AI Coach</button>}
          <button className="btn btn-sm" onClick={onExit} style={{ background: "var(--danger)", color: "var(--text-on-color)" }}>
            End Session <span style={{ fontSize: 10, opacity: 0.6, marginLeft: 6 }}>ESC</span>
          </button>
        </div>
      </div>

      <iframe ref={iframeRef} src="/board.html" style={{ flex: 1, border: "none", width: "100%" }} title="Driving Trainer Board" />

      {titlePrompt && (
        <div className="modal-overlay">
          <div className="modal-card animate-in" style={{ maxWidth: 400 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Save Recording</h3>
            <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 4 }}>{titlePrompt.actions.length} actions in {Math.round(titlePrompt.duration / 1000)}s</p>
            {titlePrompt.audioData && <p style={{ color: "var(--teal)", fontSize: 12, marginBottom: 12 }}>Voice narration included</p>}
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Recording title..." autoFocus onKeyDown={(e) => e.key === "Enter" && handleSaveRecording()} />
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <button className="btn btn-ghost" onClick={() => setTitlePrompt(null)} style={{ flex: 1 }}>Discard</button>
              <button className="btn btn-primary" onClick={handleSaveRecording} style={{ flex: 2 }}>Save</button>
            </div>
          </div>
        </div>
      )}

      {assessment && <ScorePanel assessment={assessment} onClose={() => setAssessment(null)} />}
    </div>
  );
}
