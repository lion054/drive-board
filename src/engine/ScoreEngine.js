export default class ScoreEngine {
  constructor(state) {
    this.state = state;
    this.tracking = false;
    this.startTime = 0;
    this.carPath = [];
    this.events = [];
    this.sampleInterval = null;
    this.lastBlinkerState = "none";
  }

  start() {
    this.tracking = true;
    this.startTime = Date.now();
    this.carPath = [];
    this.events = [];
    this.lastBlinkerState = "none";

    // Sample car position every 500ms
    this.sampleInterval = setInterval(() => {
      const redCar = this.state.paths.find((p) => p.tool === "car-red");
      if (redCar) {
        const time = Date.now() - this.startTime;
        this.carPath.push({
          x: redCar.x,
          y: redCar.y,
          angle: redCar.angle,
          blinker: redCar.blinker,
          time,
        });

        // Track blinker changes
        if (redCar.blinker !== this.lastBlinkerState) {
          this.events.push({
            type: "blinker_change",
            from: this.lastBlinkerState,
            to: redCar.blinker,
            time,
            x: redCar.x,
            y: redCar.y,
          });
          this.lastBlinkerState = redCar.blinker;
        }

        // Track near-sign events
        for (const item of this.state.paths) {
          if (item.tool === "stop-sign" || item.tool === "give-way") {
            const d = Math.hypot(redCar.x - item.x, redCar.y - item.y);
            if (d < 60) {
              const existing = this.events.find(
                (e) => e.type === "near_sign" && e.signX === item.x && e.signY === item.y && time - e.time < 3000
              );
              if (!existing) {
                this.events.push({
                  type: "near_sign",
                  signType: item.tool,
                  signX: item.x,
                  signY: item.y,
                  time,
                  carSpeed: this._estimateSpeed(),
                });
              }
            }
          }
        }
      }
    }, 500);
  }

  stop() {
    this.tracking = false;
    if (this.sampleInterval) {
      clearInterval(this.sampleInterval);
      this.sampleInterval = null;
    }
    return this.evaluate();
  }

  _estimateSpeed() {
    if (this.carPath.length < 2) return 0;
    const last = this.carPath[this.carPath.length - 1];
    const prev = this.carPath[this.carPath.length - 2];
    const dx = last.x - prev.x;
    const dy = last.y - prev.y;
    const dt = (last.time - prev.time) / 1000;
    return dt > 0 ? Math.hypot(dx, dy) / dt : 0;
  }

  evaluate() {
    const duration = Date.now() - this.startTime;
    const metrics = {
      lanePosition: this._scoreLanePosition(),
      signalUsage: this._scoreSignalUsage(),
      stopCompliance: this._scoreStopCompliance(),
      smoothness: this._scoreSmoothness(),
      overallScore: 0,
    };

    metrics.overallScore = Math.round(
      (metrics.lanePosition.score + metrics.signalUsage.score + metrics.stopCompliance.score + metrics.smoothness.score) / 4
    );

    return {
      scenarioId: this.state.currentBg,
      duration,
      metrics,
      carPath: this.carPath,
      events: this.events,
    };
  }

  _scoreLanePosition() {
    if (this.carPath.length < 5) return { score: 50, details: "Not enough data" };

    const bg = this.state.currentBg;
    let onRoad = 0;
    let total = 0;

    for (const p of this.carPath) {
      total++;
      // Simple road boundary check based on scenario
      if (bg.startsWith("t-intersect")) {
        if ((p.y >= 200 && p.y <= 400) || (p.x >= 350 && p.x <= 550 && p.y >= 400)) onRoad++;
      } else if (bg.startsWith("crossroad")) {
        if ((p.y >= 200 && p.y <= 400) || (p.x >= 350 && p.x <= 550)) onRoad++;
      } else if (bg.startsWith("roundabout")) {
        const d = Math.hypot(p.x - 450, p.y - 300);
        if (d < 160 && d > 70) onRoad++;
        else if (p.y >= 200 && p.y <= 400) onRoad++;
        else if (p.x >= 350 && p.x <= 550) onRoad++;
      } else if (bg === "highway-merge") {
        if (p.x >= 350 && p.x <= 650) onRoad++;
      } else {
        onRoad++; // Default: blank/custom, no penalty
      }
    }

    const pct = total > 0 ? Math.round((onRoad / total) * 100) : 50;
    return { score: pct, details: `${onRoad}/${total} samples on road` };
  }

  _scoreSignalUsage() {
    const turnEvents = this.events.filter((e) => e.type === "blinker_change" && e.to !== "none");
    const angleChanges = this._detectTurns();

    if (angleChanges.length === 0) return { score: 100, details: "No turns detected" };

    let signaled = 0;
    for (const turn of angleChanges) {
      const hasSignal = turnEvents.some((e) => Math.abs(e.time - turn.time) < 3000);
      if (hasSignal) signaled++;
    }

    const pct = Math.round((signaled / angleChanges.length) * 100);
    return { score: pct, details: `Signaled ${signaled}/${angleChanges.length} turns` };
  }

  _detectTurns() {
    const turns = [];
    for (let i = 5; i < this.carPath.length; i++) {
      const prev = this.carPath[i - 5];
      const curr = this.carPath[i];
      const angleDiff = Math.abs(curr.angle - prev.angle);
      if (angleDiff > 30 && angleDiff < 330) {
        const existing = turns.find((t) => curr.time - t.time < 3000);
        if (!existing) turns.push({ time: curr.time, angle: angleDiff });
      }
    }
    return turns;
  }

  _scoreStopCompliance() {
    const signEvents = this.events.filter((e) => e.type === "near_sign");
    if (signEvents.length === 0) return { score: 100, details: "No signs encountered" };

    let stopped = 0;
    for (const e of signEvents) {
      if (e.carSpeed < 5) stopped++; // Slow enough to count as stopped
    }

    const pct = Math.round((stopped / signEvents.length) * 100);
    return { score: pct, details: `Stopped at ${stopped}/${signEvents.length} signs` };
  }

  _scoreSmoothness() {
    if (this.carPath.length < 10) return { score: 50, details: "Not enough data" };

    let jerks = 0;
    for (let i = 2; i < this.carPath.length; i++) {
      const a0 = this.carPath[i - 2].angle;
      const a1 = this.carPath[i - 1].angle;
      const a2 = this.carPath[i].angle;
      const d1 = a1 - a0;
      const d2 = a2 - a1;
      if (Math.abs(d2 - d1) > 15) jerks++;
    }

    const jerkRate = jerks / this.carPath.length;
    const score = Math.max(0, Math.round(100 - jerkRate * 500));
    return { score, details: `${jerks} sudden direction changes` };
  }
}
