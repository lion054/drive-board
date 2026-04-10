import { Graphics, Text as PixiText, Container } from "pixi.js";
import { getTrafficLightState } from "./TrafficEngine";

const CAR_COLORS = {
  "car-red": 0xe74c3c, "car-blue": 0x3498db, "car-ai": 0x9b59b6,
  dark: 0x34495e, orange: 0xe67e22, teal: 0x1abc9c,
  white: 0xecf0f1, gray: 0x95a5a6, green: 0x27ae60,
};

export default class ItemRenderer {
  constructor(stage) {
    this.bgCarsLayer = new Container();
    this.itemsLayer = new Container();
    this.drawLayer = new Container();
    this.fxLayer = new Container();
    stage.addChild(this.bgCarsLayer);
    stage.addChild(this.itemsLayer);
    stage.addChild(this.drawLayer);
    stage.addChild(this.fxLayer);
  }

  render(state) {
    this.bgCarsLayer.removeChildren();
    this.itemsLayer.removeChildren();
    this.drawLayer.removeChildren();
    this.fxLayer.removeChildren();

    for (const car of state.bgCars) this._drawCar(this.bgCarsLayer, car.x, car.y, car.drawAngle || 0, CAR_COLORS[car.type] || 0x95a5a6, car.blinker, state.blinkOn, true);
    for (const item of state.paths) this._drawItem(item, state);
    if (state.isDrawing && state.currentPath.length > 1) this._drawCurrentPath(state);

    // Crash
    if (state.activeCrash) {
      const age = Date.now() - state.activeCrash.time;
      if (age > 1000) state.activeCrash = null;
      else this._drawCrash(state.activeCrash, age);
    }

    // Disclaimer
    if (state.showDisclaimer && state.currentBg === "blank") {
      const elapsed = Math.floor((Date.now() - state.disclaimerStartTime) / 1000);
      const remaining = 10 - elapsed;
      if (remaining <= 0) state.showDisclaimer = false;
      else this._drawDisclaimer(remaining);
    }
  }

  _drawCar(layer, x, y, angle, color, blinker, blinkOn, isBg) {
    const c = new Container();
    c.position.set(x, y);
    c.rotation = isBg ? angle + Math.PI / 2 : (angle * Math.PI) / 180;

    const g = new Graphics();
    g.roundRect(-12, -22, 24, 44, 4).fill(color);
    g.roundRect(-9, -16, 18, 10, 2).fill({ color: 0xecf0f1, alpha: 0.8 });
    g.roundRect(-8, 12, 16, 6, 2).fill({ color: 0xecf0f1, alpha: 0.8 });

    if (blinkOn && blinker && blinker !== "none") {
      if (blinker === "left") {
        g.circle(-9, -20, 3).fill(0xf39c12);
        g.circle(-9, 20, 3).fill(0xf39c12);
      } else {
        g.circle(9, -20, 3).fill(0xf39c12);
        g.circle(9, 20, 3).fill(0xf39c12);
      }
    }
    c.addChild(g);
    layer.addChild(c);
  }

  _drawItem(item, state) {
    if (!item.tool) return;
    if (item.tool.startsWith("car")) {
      const colorKey = item.tool === "car-red" ? 0xe74c3c : item.tool === "car-ai" ? 0x9b59b6 : 0x3498db;
      this._drawCar(this.itemsLayer, item.x, item.y, item.angle, colorKey, item.blinker, state.blinkOn, false);

      // Vision cones
      if (state.showVision && item.tool === "car-red") {
        const vc = new Container();
        vc.position.set(item.x, item.y);
        vc.rotation = (item.angle * Math.PI) / 180;
        const vg = new Graphics();
        vg.moveTo(6, -6).arc(6, -6, 150, (-150 * Math.PI) / 180, (-30 * Math.PI) / 180).closePath();
        vg.fill({ color: 0xf1c40f, alpha: 0.25 });
        vg.moveTo(6, -6).arc(6, -6, 100, (-30 * Math.PI) / 180, (30 * Math.PI) / 180).closePath();
        vg.fill({ color: 0xe74c3c, alpha: 0.3 });
        vg.moveTo(6, -6).arc(6, -6, 100, (-210 * Math.PI) / 180, (-150 * Math.PI) / 180).closePath();
        vg.fill({ color: 0xe74c3c, alpha: 0.3 });
        vc.addChild(vg);
        this.itemsLayer.addChild(vc);
      }
    } else if (item.tool === "pedestrian") {
      const c = new Container();
      c.position.set(item.x, item.y);
      c.rotation = (item.angle * Math.PI) / 180;
      const g = new Graphics();
      g.roundRect(-8, -4, 16, 8, 4).fill(0x3498db);
      g.circle(0, 0, 5).fill(0xf1c27d);
      c.addChild(g);
      this.itemsLayer.addChild(c);
    } else if (item.tool === "stop-sign") {
      const c = new Container();
      c.position.set(item.x, item.y);
      c.rotation = (item.angle * Math.PI) / 180;
      const g = new Graphics();
      const size = 12;
      g.moveTo(size * Math.cos(Math.PI / 8), size * Math.sin(Math.PI / 8));
      for (let i = 1; i <= 8; i++) {
        const a = (i * Math.PI / 4) + Math.PI / 8;
        g.lineTo(size * Math.cos(a), size * Math.sin(a));
      }
      g.fill(0xc0392b);
      g.stroke({ color: 0xecf0f1, width: 1.5 });
      const text = new PixiText({ text: "STOP", style: { fontSize: 7, fontWeight: "bold", fill: 0xffffff, fontFamily: "Arial" } });
      text.anchor.set(0.5);
      c.addChild(g);
      c.addChild(text);
      this.itemsLayer.addChild(c);
    } else if (item.tool === "give-way") {
      const c = new Container();
      c.position.set(item.x, item.y);
      c.rotation = (item.angle * Math.PI) / 180;
      const g = new Graphics();
      g.moveTo(-12, -12).lineTo(12, -12).lineTo(0, 12).closePath();
      g.fill(0xffffff);
      g.stroke({ color: 0xc0392b, width: 3 });
      c.addChild(g);
      this.itemsLayer.addChild(c);
    } else if (item.tool === "turn-arrow") {
      const c = new Container();
      c.position.set(item.x, item.y);
      c.rotation = (item.angle * Math.PI) / 180;
      const g = new Graphics();
      g.moveTo(0, -15).lineTo(15, 0).lineTo(5, 0).lineTo(5, 15).lineTo(-5, 15).lineTo(-5, 0).lineTo(-15, 0).closePath();
      g.fill(0xf1c40f);
      g.stroke({ color: 0xd68910, width: 1 });
      c.addChild(g);
      this.itemsLayer.addChild(c);
    } else if (item.tool && item.tool.startsWith("traffic-light")) {
      const c = new Container();
      c.position.set(item.x, item.y);
      c.rotation = ((item.angle || 0) * Math.PI) / 180;
      const g = new Graphics();
      const tlState = getTrafficLightState();
      g.roundRect(-12, -30, 24, 60, 4).fill(0x17202a);
      g.circle(0, -18, 6).fill(tlState === "red" ? 0xff4d4d : 0x4a2323);
      g.circle(0, 0, 6).fill(tlState === "yellow" ? 0xf1c40f : 0x4a4114);
      g.circle(0, 18, 6).fill(tlState === "green" ? 0x2ecc71 : 0x1d4a2b);
      c.addChild(g);
      this.itemsLayer.addChild(c);
    } else if (item.tool === "text") {
      const text = new PixiText({
        text: item.text || "",
        style: { fontSize: 24, fontWeight: "bold", fill: parseInt((item.color || "#000").replace("#", "0x")), fontFamily: "'Segoe UI', Arial" },
      });
      text.anchor.set(0.5);
      text.position.set(item.x, item.y);
      text.rotation = ((item.angle || 0) * Math.PI) / 180;
      this.itemsLayer.addChild(text);
    } else if (item.points && item.points.length > 1) {
      this._drawPath(item);
    }
  }

  _drawPath(item) {
    const g = new Graphics();
    g.moveTo(item.points[0].x, item.points[0].y);
    for (let i = 1; i < item.points.length; i++) g.lineTo(item.points[i].x, item.points[i].y);

    if (item.tool === "line-solid") g.stroke({ color: 0xffffff, width: 6, alpha: 0.9 });
    else if (item.tool === "line-dotted") g.stroke({ color: 0xffffff, width: 6, alpha: 0.6 });
    else if (item.tool === "line-double") {
      g.stroke({ color: 0xffffff, width: 14, alpha: 0.9 });
      const g2 = new Graphics();
      g2.moveTo(item.points[0].x, item.points[0].y);
      for (let i = 1; i < item.points.length; i++) g2.lineTo(item.points[i].x, item.points[i].y);
      g2.stroke({ color: 0x2c3e50, width: 6 });
      this.itemsLayer.addChild(g2);
    } else if (item.tool === "marker") {
      g.stroke({ color: parseInt((item.color || "#000").replace("#", "0x")), width: 4 });
    }
    this.itemsLayer.addChild(g);
  }

  _drawCurrentPath(state) {
    const g = new Graphics();
    g.moveTo(state.currentPath[0].x, state.currentPath[0].y);
    for (let i = 1; i < state.currentPath.length; i++) g.lineTo(state.currentPath[i].x, state.currentPath[i].y);
    const tool = state.currentTool;
    if (tool === "line-solid") g.stroke({ color: 0xffffff, width: 6, alpha: 0.9 });
    else if (tool === "line-dotted") g.stroke({ color: 0xffffff, width: 6, alpha: 0.6 });
    else if (tool === "line-double") g.stroke({ color: 0xffffff, width: 14, alpha: 0.9 });
    else if (tool === "marker") g.stroke({ color: parseInt((state.markerColor || "#000").replace("#", "0x")), width: 4 });
    this.drawLayer.addChild(g);
  }

  _drawCrash(crash, age) {
    const c = new Container();
    c.position.set(crash.x, crash.y);
    const scale = 1 + Math.sin(age / 50) * 0.2;
    c.scale.set(scale);

    const g = new Graphics();
    g.moveTo(45, 0);
    for (let i = 1; i < 24; i++) {
      const rad = i % 2 === 0 ? 45 : 20;
      g.lineTo(Math.cos((i * Math.PI) / 12) * rad, Math.sin((i * Math.PI) / 12) * rad);
    }
    g.closePath().fill(0xf39c12);

    const g2 = new Graphics();
    g2.moveTo(27, 0);
    for (let i = 1; i < 24; i++) {
      const rad = i % 2 === 0 ? 27 : 12;
      g2.lineTo(Math.cos((i * Math.PI) / 12 + 0.2) * rad, Math.sin((i * Math.PI) / 12 + 0.2) * rad);
    }
    g2.closePath().fill(0xf1c40f);

    const text = new PixiText({ text: "CRASH!", style: { fontSize: 18, fontWeight: "900", fill: 0x000000, fontFamily: "'Segoe UI', Arial" } });
    text.anchor.set(0.5);
    text.rotation = (-15 * Math.PI) / 180;
    c.addChild(g);
    c.addChild(g2);
    c.addChild(text);
    this.fxLayer.addChild(c);
  }

  _drawDisclaimer(remaining) {
    const bg = new Graphics();
    bg.rect(0, 0, 900, 600).fill({ color: 0x1a252f, alpha: 0.95 });
    this.fxLayer.addChild(bg);

    const title = new PixiText({ text: "Trainer Simulator Disclaimer", style: { fontSize: 28, fontWeight: "bold", fill: 0xe74c3c, fontFamily: "'Segoe UI', Arial" } });
    title.anchor.set(0.5);
    title.position.set(450, 200);
    this.fxLayer.addChild(title);

    const lines = [
      "This AI Driver Trainer Simulator serves as an educational resource for demonstration purposes only.",
      "The system is designed to be used by a certified driver trainer to facilitate the explanation",
      "of driving scenarios and does not replace the requirement for practical,",
      "real-world driving experience or professional on-road instruction.",
    ];
    lines.forEach((line, i) => {
      const t = new PixiText({ text: line, style: { fontSize: 14, fill: 0xecf0f1, fontFamily: "'Segoe UI', Arial" } });
      t.anchor.set(0.5);
      t.position.set(450, 270 + i * 30);
      this.fxLayer.addChild(t);
    });

    const cd = new PixiText({ text: `Starting in ${remaining}...`, style: { fontSize: 28, fontWeight: "bold", fill: 0xf39c12, fontFamily: "'Segoe UI', Arial" } });
    cd.anchor.set(0.5);
    cd.position.set(450, 420);
    this.fxLayer.addChild(cd);
  }
}
