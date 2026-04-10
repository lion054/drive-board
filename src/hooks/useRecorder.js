import { useState, useRef, useCallback } from "react";
import { createRecording } from "../utils/models";

export default function useRecorder({ bridge, user, sessionId }) {
  const [status, setStatus] = useState("idle"); // idle | recording | saving
  const [elapsed, setElapsed] = useState(0);
  const recRef = useRef(null);
  const timerRef = useRef(null);
  const unsubRef = useRef(null);
  const lastEmitRef = useRef(0);

  const start = useCallback(async () => {
    const state = await bridge.requestState();
    if (!state) return;

    const rec = createRecording({
      sessionId,
      instructorId: user?.id,
      instructorName: user?.name,
      title: "",
      initialState: {
        paths: state.paths,
        currentBg: state.currentBg,
        isNightMode: state.isNightMode,
        trafficEnabled: state.trafficEnabled,
      },
    });
    rec._startTime = Date.now();
    recRef.current = rec;
    setStatus("recording");
    setElapsed(0);

    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - rec._startTime) / 1000));
    }, 1000);

    unsubRef.current = bridge.onMessage("BOARD_ACTION", (payload) => {
      if (!recRef.current) return;
      const now = Date.now();
      // Debounce state_change to 500ms
      if (payload.action === "state_change") {
        if (now - lastEmitRef.current < 500) return;
        lastEmitRef.current = now;
      }
      recRef.current.actions.push({
        timestamp: now - recRef.current._startTime,
        action: payload.action,
        detail: payload.detail,
      });
    });
  }, [bridge, user, sessionId]);

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (unsubRef.current) unsubRef.current();

    const rec = recRef.current;
    if (rec) {
      rec.duration = Date.now() - rec._startTime;
      delete rec._startTime;
    }
    setStatus("saving");
    return rec;
  }, []);

  const reset = useCallback(() => {
    recRef.current = null;
    setStatus("idle");
    setElapsed(0);
  }, []);

  return { status, elapsed, start, stop, reset, recording: recRef.current };
}
