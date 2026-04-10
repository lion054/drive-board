import { Application } from "pixi.js";
import SimulationState from "./SimulationState";
import TrafficEngine from "./TrafficEngine";
import ScenarioRenderer from "./ScenarioRenderer";
import ItemRenderer from "./ItemRenderer";
import InputManager from "./InputManager";

export default class BoardEngine {
  constructor() {
    this.app = null;
    this.state = new SimulationState();
    this.trafficEngine = new TrafficEngine(this.state);
    this.scenarioRenderer = null;
    this.itemRenderer = null;
    this.inputManager = null;
    this.replayMode = false;
  }

  async init(container) {
    this.app = new Application();
    await this.app.init({
      width: 900,
      height: 600,
      backgroundColor: 0x5d6d7e,
      antialias: true,
    });
    this.app.canvas.style.width = "100%";
    this.app.canvas.style.height = "100%";
    container.appendChild(this.app.canvas);

    this.scenarioRenderer = new ScenarioRenderer(this.app.stage);
    this.itemRenderer = new ItemRenderer(this.app.stage);

    if (!this.replayMode) {
      this.inputManager = new InputManager(this.app.canvas, this.state);
    }

    this.trafficEngine.setupTraffic();
    this.state.saveState();

    // Listen for scenario changes to re-setup traffic
    this.state.on("bg_change", () => {
      this.trafficEngine.setupTraffic();
    });

    // Main render loop
    this.app.ticker.add(() => {
      const speedMult = this.state.aiSpeed;
      this.trafficEngine.tick(speedMult);
      this.scenarioRenderer.render(this.state);
      this.itemRenderer.render(this.state);
    });
  }

  setReplayMode(enabled) {
    this.replayMode = enabled;
    if (enabled && this.inputManager) {
      this.inputManager.destroy();
      this.inputManager = null;
    }
  }

  destroy() {
    if (this.inputManager) this.inputManager.destroy();
    if (this.app) {
      try {
        this.app.ticker.stop();
        this.app.stage.removeChildren();
        if (this.app.canvas && this.app.canvas.parentNode) {
          this.app.canvas.parentNode.removeChild(this.app.canvas);
        }
        this.app.destroy(false, { children: true });
      } catch (e) {
        // PixiJS v8 destroy can throw on cleanup
      }
      this.app = null;
    }
  }
}
