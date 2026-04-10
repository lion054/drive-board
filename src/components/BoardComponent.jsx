import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from "react";
import BoardEngine from "../engine/BoardEngine";
import ThreeDView from "../engine/ThreeDView";

const BoardComponent = forwardRef(function BoardComponent({ mode = "edit", onAction }, ref) {
  const containerRef = useRef(null);
  const threeContainerRef = useRef(null);
  const engineRef = useRef(null);
  const threeViewRef = useRef(null);
  const [viewMode, setViewMode] = useState("2d");

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;
    const engine = new BoardEngine();
    if (mode === "replay") engine.setReplayMode(true);

    engine.init(containerRef.current).then(() => {
      if (cancelled) { engine.destroy(); return; }
      engineRef.current = engine;

      if (onAction) {
        engine.state.on("state_change", (detail) => onAction("state_change", detail));
        engine.state.on("bg_change", (detail) => onAction("bg_change", detail));
        engine.state.on("night_toggle", (detail) => onAction("night_toggle", detail));
        engine.state.on("traffic_toggle", (detail) => onAction("traffic_toggle", detail));
      }
    });

    return () => {
      cancelled = true;
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
      if (threeViewRef.current) {
        threeViewRef.current.destroy();
        threeViewRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (viewMode === "3d" && !threeViewRef.current && threeContainerRef.current && engineRef.current) {
      const tv = new ThreeDView(engineRef.current.state);
      tv.init(threeContainerRef.current);
      threeViewRef.current = tv;
    }
    if (viewMode === "2d" && threeViewRef.current) {
      threeViewRef.current.destroy();
      threeViewRef.current = null;
    }
  }, [viewMode]);

  useImperativeHandle(ref, () => ({
    getSnapshot: () => engineRef.current?.state.getSnapshot(),
    loadSnapshot: (s) => engineRef.current?.state.loadSnapshot(s),
    getState: () => engineRef.current?.state,
    getEngine: () => engineRef.current,
    setTool: (t) => engineRef.current?.state.setTool(t),
    setScenario: (bg) => {
      if (engineRef.current) {
        engineRef.current.state.setScenario(bg);
        engineRef.current.trafficEngine.setupTraffic();
      }
    },
    toggleNight: () => engineRef.current?.state.toggleNight(),
    toggleTraffic: () => {
      if (engineRef.current) {
        engineRef.current.state.toggleTraffic();
        engineRef.current.trafficEngine.setupTraffic();
      }
    },
    toggleFreeze: () => engineRef.current?.state.toggleFreeze(),
    stepFrame: () => { if (engineRef.current) engineRef.current.trafficEngine.doStepFrames = 15; },
    toggleAutoSteer: () => { if (engineRef.current) engineRef.current.state.autoSteerEnabled = !engineRef.current.state.autoSteerEnabled; },
    toggleVision: () => { if (engineRef.current) engineRef.current.state.showVision = !engineRef.current.state.showVision; },
    setAiSpeed: (v) => { if (engineRef.current) engineRef.current.state.aiSpeed = v; },
    setMarkerColor: (c) => { if (engineRef.current) engineRef.current.state.markerColor = c; },
    undo: () => engineRef.current?.state.undo(),
    clearAll: () => engineRef.current?.state.clearAll(),
    restartTraffic: () => {
      if (engineRef.current) {
        engineRef.current.trafficEngine.setupTraffic();
        engineRef.current.state.paths.forEach((p) => {
          if (p.tool === "car-ai") { p.state = "DRIVING"; p.waitTimer = 0; p.signCooldown = 0; p.targetPath = null; p.waypointIndex = -1; }
        });
      }
    },
    viewMode,
    setViewMode,
  }));

  return (
    <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%", display: viewMode === "2d" ? "block" : "none" }} />
      <div ref={threeContainerRef} style={{ width: "100%", height: "100%", display: viewMode === "3d" ? "block" : "none" }} />
    </div>
  );
});

export default BoardComponent;
