import { useState, useRef, useEffect } from "react";
import { callClaude } from "../utils/ai";

export default function AiCoachPanel({ onClose, user }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated); setInput(""); setLoading(true);

    const result = await callClaude({
      userId: user?.id || "anonymous",
      feature: "ai_coach",
      maxTokens: 1024,
      system: "You are an expert Australian driving instructor AI coach embedded in DriveTrainer Pro. Help learners understand road rules, scenarios, and safe driving practices. Be concise, practical, encouraging. Use Australian terminology. Keep answers under 200 words.",
      messages: updated.map((m) => ({ role: m.role, content: m.content })),
    });

    if (result.text) setMessages((prev) => [...prev, { role: "assistant", content: result.text }]);
    else setMessages((prev) => [...prev, { role: "assistant", content: result.error }]);
    setLoading(false);
  }

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>{"\uD83E\uDD16"}</span>
          <span style={{ fontFamily: "var(--font-display)", fontSize: 14, fontWeight: 700, color: "var(--teal)" }}>AI Driving Coach</span>
        </div>
        <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close AI Coach" style={{ fontSize: 16 }}>&times;</button>
      </div>

      <div className="ai-panel-messages" aria-live="polite">
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, padding: "40px 20px", lineHeight: 1.7 }}>
            Ask about any driving scenario or road rule.
            <br /><br />
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              "How do I approach a roundabout?"<br />
              "When should I give way at a T-intersection?"<br />
              "What are the rules for hook turns?"
            </span>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`ai-msg ${m.role === "user" ? "ai-msg-user" : "ai-msg-assistant"}`}>
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="ai-msg ai-msg-assistant" style={{ color: "var(--muted)", display: "flex", alignItems: "center", gap: 8 }}>
            <span className="animate-pulse" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--muted)", display: "inline-block" }} />
            Thinking...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="ai-panel-input">
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about a driving scenario..." aria-label="Type your question"
          style={{ fontSize: 13 }} />
        <button className="btn btn-teal btn-sm" onClick={send} disabled={loading || !input.trim()} aria-label="Send message">Send</button>
      </div>
    </div>
  );
}
