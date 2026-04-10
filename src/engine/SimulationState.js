const CX = 450, CY = 300;

export default class SimulationState {
  constructor() {
    this.paths = [];
    this.bgCars = [];
    this.currentBg = "blank";
    this.isNightMode = false;
    this.trafficEnabled = true;
    this.aiFrozen = false;
    this.autoSteerEnabled = true;
    this.showVision = false;
    this.currentTool = "cursor";
    this.activeCrash = null;
    this.blinkOn = false;
    this.lastBlinkTime = 0;
    this.customBgImage = null;
    this.bgFlipH = false;
    this.bgFlipV = false;
    this.historyStack = [];
    this.historyIndex = -1;
    this.aiSpeed = 1.0;
    this.showDisclaimer = true;
    this.disclaimerStartTime = Date.now();
    this.isDrawing = false;
    this.currentPath = [];
    this.isDragging = false;
    this.draggingItem = null;
    this.markerColor = "#000000";
    this._listeners = {};
  }

  on(event, handler) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(handler);
    return () => this.off(event, handler);
  }

  off(event, handler) {
    if (!this._listeners[event]) return;
    this._listeners[event] = this._listeners[event].filter((fn) => fn !== handler);
  }

  emit(event, detail) {
    const handlers = this._listeners[event];
    if (handlers) handlers.forEach((fn) => fn(detail));
  }

  saveState() {
    const snapshot = JSON.parse(JSON.stringify(this.paths));
    if (this.historyIndex < this.historyStack.length - 1) {
      this.historyStack = this.historyStack.slice(0, this.historyIndex + 1);
    }
    this.historyStack.push(snapshot);
    this.historyIndex++;
    this.emit("state_change", { paths: snapshot });
  }

  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.paths = JSON.parse(JSON.stringify(this.historyStack[this.historyIndex]));
    } else if (this.historyIndex === 0) {
      this.historyIndex = -1;
      this.paths = [];
    }
  }

  clearAll() {
    this.paths = [];
    this.saveState();
  }

  setTool(tool) {
    this.currentTool = tool;
    this.emit("tool_change", { tool });
  }

  setScenario(bg) {
    this.currentBg = bg;
    this.emit("bg_change", { currentBg: bg });
  }

  toggleNight() {
    this.isNightMode = !this.isNightMode;
    this.emit("night_toggle", { isNightMode: this.isNightMode });
  }

  toggleTraffic() {
    this.trafficEnabled = !this.trafficEnabled;
    this.emit("traffic_toggle", { trafficEnabled: this.trafficEnabled });
  }

  toggleFreeze() {
    this.aiFrozen = !this.aiFrozen;
  }

  getSnapshot() {
    return {
      paths: JSON.parse(JSON.stringify(this.paths)),
      bgCars: this.bgCars.map((c) => ({
        x: c.x, y: c.y, drawAngle: c.drawAngle, state: c.state,
        type: c.type, blinker: c.blinker,
      })),
      currentBg: this.currentBg,
      isNightMode: this.isNightMode,
      trafficEnabled: this.trafficEnabled,
      aiFrozen: this.aiFrozen,
    };
  }

  loadSnapshot(payload) {
    if (payload.paths) {
      this.paths = payload.paths;
      this.historyStack = [JSON.parse(JSON.stringify(payload.paths))];
      this.historyIndex = 0;
    }
    if (payload.currentBg !== undefined) this.currentBg = payload.currentBg;
    if (payload.isNightMode !== undefined) this.isNightMode = payload.isNightMode;
    if (payload.trafficEnabled !== undefined) this.trafficEnabled = payload.trafficEnabled;
  }
}

export { CX, CY };
