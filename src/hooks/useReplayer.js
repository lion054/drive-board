import { useState, useRef, useCallback, useEffect } from "react";

export default function useReplayer({ bridge, recording }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0-1
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const startTimeRef = useRef(0);
  const pauseOffsetRef = useRef(0);
  const rafRef = useRef(null);
  const actionIndexRef = useRef(0);

  const duration = recording?.duration || 1;
  const actions = recording?.actions || [];

  const applyAction = useCallback(
    (action) => {
      if (action.action === "state_change" && action.detail?.paths) {
        bridge.loadState({ paths: action.detail.paths });
      } else if (action.action === "bg_change" && action.detail?.currentBg) {
        bridge.loadState({ currentBg: action.detail.currentBg });
      } else if (action.action === "night_toggle" && action.detail) {
        bridge.loadState({ isNightMode: action.detail.isNightMode });
      } else if (action.action === "traffic_toggle" && action.detail) {
        bridge.loadState({ trafficEnabled: action.detail.trafficEnabled });
      }
    },
    [bridge]
  );

  const tick = useCallback(() => {
    const elapsed = (Date.now() - startTimeRef.current) * speed;
    const time = pauseOffsetRef.current + elapsed;
    setCurrentTime(time);
    setProgress(Math.min(time / duration, 1));

    while (actionIndexRef.current < actions.length && actions[actionIndexRef.current].timestamp <= time) {
      applyAction(actions[actionIndexRef.current]);
      actionIndexRef.current++;
    }

    if (time >= duration) {
      setPlaying(false);
      setProgress(1);
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [actions, duration, speed, applyAction]);

  const play = useCallback(() => {
    if (!recording) return;
    startTimeRef.current = Date.now();
    setPlaying(true);
    rafRef.current = requestAnimationFrame(tick);
  }, [recording, tick]);

  const pause = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    pauseOffsetRef.current = currentTime;
    setPlaying(false);
  }, [currentTime]);

  const seekTo = useCallback(
    (pct) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const time = pct * duration;
      pauseOffsetRef.current = time;
      setCurrentTime(time);
      setProgress(pct);

      // Load initial state first
      if (recording?.initialState) bridge.loadState(recording.initialState);

      // Apply all actions up to this point
      actionIndexRef.current = 0;
      for (let i = 0; i < actions.length; i++) {
        if (actions[i].timestamp <= time) {
          applyAction(actions[i]);
          actionIndexRef.current = i + 1;
        } else break;
      }

      if (playing) {
        startTimeRef.current = Date.now();
        rafRef.current = requestAnimationFrame(tick);
      }
    },
    [recording, duration, actions, applyAction, bridge, playing, tick]
  );

  const restart = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    pauseOffsetRef.current = 0;
    actionIndexRef.current = 0;
    setCurrentTime(0);
    setProgress(0);
    setPlaying(false);
    if (recording?.initialState) bridge.loadState(recording.initialState);
  }, [recording, bridge]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { playing, progress, speed, setSpeed, currentTime, duration, play, pause, seekTo, restart };
}
