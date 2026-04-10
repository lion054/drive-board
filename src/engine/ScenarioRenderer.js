import { Graphics, Container } from "pixi.js";
import { CX, CY } from "./SimulationState";

export default class ScenarioRenderer {
  constructor(stage) {
    this.container = new Container();
    stage.addChild(this.container);
    this.nightOverlay = new Container();
    stage.addChild(this.nightOverlay);
  }

  render(state) {
    this.container.removeChildren();
    this.nightOverlay.removeChildren();

    const g = new Graphics();
    this.container.addChild(g);

    // Base fill
    g.rect(0, 0, 900, 600).fill(0x5d6d7e);

    const bg = state.currentBg;
    if (bg === "blank" || bg === "custom") { /* just gray */ }
    else if (bg.startsWith("t-intersect")) this._drawTIntersect(g, bg);
    else if (bg.startsWith("crossroad")) this._drawCrossroad(g, bg);
    else if (bg === "roundabout") this._drawRoundabout(g);
    else if (bg === "roundabout-double") this._drawRoundaboutDouble(g);
    else if (bg === "highway-merge") this._drawHighwayMerge(g);
    else if (bg === "slip-lane") this._drawSlipLane(g);

    if (state.isNightMode) {
      const overlay = new Graphics();
      overlay.rect(0, 0, 900, 600).fill({ color: 0x0a0f1e, alpha: 0.75 });
      this.nightOverlay.addChild(overlay);
    }
  }

  _drawDashed(g, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const nx = dx / len, ny = dy / len;
    let d = 0;
    while (d < len) {
      const end = Math.min(d + 8, len);
      const dash = new Graphics();
      dash.moveTo(x1 + nx * d, y1 + ny * d).lineTo(x1 + nx * end, y1 + ny * end);
      dash.stroke({ color: 0xffffff, width: 3, alpha: 0.7 });
      this.container.addChild(dash);
      d = end + 12;
    }
  }

  _drawDoubleSolid(g, x1, y1, x2, y2, vertical) {
    const off = vertical ? 4 : 0;
    const offY = vertical ? 0 : 4;
    const dbl = new Graphics();
    dbl.moveTo(x1 - off, y1 - offY).lineTo(x2 - off, y2 - offY);
    dbl.moveTo(x1 + off, y1 + offY).lineTo(x2 + off, y2 + offY);
    dbl.stroke({ color: 0xffffff, width: 2 });
    this.container.addChild(dbl);
  }

  _drawStopSign(x, y) {
    const c = new Container();
    c.position.set(x, y);
    const g = new Graphics();
    const size = 12;
    g.moveTo(size * Math.cos(Math.PI / 8), size * Math.sin(Math.PI / 8));
    for (let i = 1; i <= 8; i++) {
      const a = (i * Math.PI / 4) + Math.PI / 8;
      g.lineTo(size * Math.cos(a), size * Math.sin(a));
    }
    g.fill(0xc0392b);
    g.stroke({ color: 0xecf0f1, width: 1.5 });
    c.addChild(g);
    this.container.addChild(c);
  }

  _drawGiveWay(x, y) {
    const c = new Container();
    c.position.set(x, y);
    const g = new Graphics();
    const size = 12;
    g.moveTo(-size, -size).lineTo(size, -size).lineTo(0, size).closePath();
    g.fill(0xffffff);
    g.stroke({ color: 0xc0392b, width: 3 });
    c.addChild(g);
    this.container.addChild(c);
  }

  _drawTIntersect(g, bg) {
    g.rect(0, 200, 900, 200).fill(0x2c3e50);
    g.rect(350, 400, 200, 200).fill(0x2c3e50);
    this._drawDashed(g, 0, 300, 900, 300);
    const line = new Graphics();
    line.moveTo(450, 400).lineTo(450, 600).stroke({ color: 0xffffff, width: 2 });
    this.container.addChild(line);

    if (bg === "t-intersect-giveway") {
      const yl = new Graphics();
      yl.moveTo(350, 400).lineTo(450, 400).stroke({ color: 0xffffff, width: 4 });
      this.container.addChild(yl);
      this._drawGiveWay(330, 420);
    } else {
      const sl = new Graphics();
      sl.moveTo(350, 400).lineTo(450, 400).stroke({ color: 0xffffff, width: 6 });
      this.container.addChild(sl);
      this._drawStopSign(330, 420);
    }
  }

  _drawCrossroad(g, bg) {
    g.rect(0, 200, 900, 200).fill(0x2c3e50);
    g.rect(350, 0, 200, 600).fill(0x2c3e50);
    this._drawDashed(g, 0, 300, 350, 300);
    this._drawDashed(g, 550, 300, 900, 300);
    const lines = new Graphics();
    lines.moveTo(450, 0).lineTo(450, 200).stroke({ color: 0xffffff, width: 2 });
    lines.moveTo(450, 400).lineTo(450, 600).stroke({ color: 0xffffff, width: 2 });
    this.container.addChild(lines);

    if (bg === "crossroad-giveway") {
      const yl = new Graphics();
      yl.moveTo(350, 400).lineTo(450, 400).stroke({ color: 0xffffff, width: 4 });
      yl.moveTo(450, 200).lineTo(550, 200).stroke({ color: 0xffffff, width: 4 });
      this.container.addChild(yl);
      this._drawGiveWay(330, 420);
      this._drawGiveWay(570, 180);
    } else {
      const sl = new Graphics();
      sl.moveTo(350, 400).lineTo(450, 400).stroke({ color: 0xffffff, width: 6 });
      sl.moveTo(450, 200).lineTo(550, 200).stroke({ color: 0xffffff, width: 6 });
      this.container.addChild(sl);
      this._drawStopSign(330, 420);
      this._drawStopSign(570, 180);
    }
  }

  _drawRoundabout(g) {
    const road = new Graphics();
    road.moveTo(0, 225).lineTo(290, 225);
    road.quadraticCurveTo(375, 225, 375, 140);
    road.lineTo(375, 0).lineTo(525, 0).lineTo(525, 140);
    road.quadraticCurveTo(525, 225, 610, 225);
    road.lineTo(900, 225).lineTo(900, 375).lineTo(610, 375);
    road.quadraticCurveTo(525, 375, 525, 460);
    road.lineTo(525, 600).lineTo(375, 600).lineTo(375, 460);
    road.quadraticCurveTo(375, 375, 290, 375);
    road.lineTo(0, 375).closePath().fill(0x2c3e50);
    road.circle(CX, CY, 160).fill(0x2c3e50);
    road.circle(CX, CY, 70).fill(0x5d6d7e);
    const border = new Graphics();
    border.circle(CX, CY, 72).stroke({ color: 0x2c3e50, width: 4 });
    this.container.addChild(road);
    this.container.addChild(border);

    this._drawDashed(g, 0, 300, 200, 300);
    this._drawDoubleSolid(g, 200, 298, 290, 298, false);
    this._drawDashed(g, 700, 300, 900, 300);
    this._drawDoubleSolid(g, 610, 298, 700, 298, false);
    this._drawDashed(g, 450, 0, 450, 80);
    this._drawDoubleSolid(g, 448, 80, 448, 140, true);
    this._drawDashed(g, 450, 520, 450, 600);
    this._drawDoubleSolid(g, 448, 460, 448, 520, true);

    const yieldLines = new Graphics();
    yieldLines.moveTo(450, 140).lineTo(525, 140).stroke({ color: 0xffffff, width: 4 });
    yieldLines.moveTo(375, 460).lineTo(450, 460).stroke({ color: 0xffffff, width: 4 });
    yieldLines.moveTo(290, 225).lineTo(290, 300).stroke({ color: 0xffffff, width: 4 });
    yieldLines.moveTo(610, 300).lineTo(610, 375).stroke({ color: 0xffffff, width: 4 });
    this.container.addChild(yieldLines);

    this._drawGiveWay(270, 205);
    this._drawGiveWay(630, 395);
    this._drawGiveWay(545, 120);
    this._drawGiveWay(355, 480);
  }

  _drawRoundaboutDouble(g) {
    const road = new Graphics();
    road.moveTo(0, 200).lineTo(280, 200);
    road.quadraticCurveTo(350, 200, 350, 130);
    road.lineTo(350, 0).lineTo(550, 0).lineTo(550, 130);
    road.quadraticCurveTo(550, 200, 620, 200);
    road.lineTo(900, 200).lineTo(900, 400).lineTo(620, 400);
    road.quadraticCurveTo(550, 400, 550, 470);
    road.lineTo(550, 600).lineTo(350, 600).lineTo(350, 470);
    road.quadraticCurveTo(350, 400, 280, 400);
    road.lineTo(0, 400).closePath().fill(0x2c3e50);
    road.circle(CX, CY, 160).fill(0x2c3e50);
    road.circle(CX, CY, 70).fill(0x5d6d7e);
    const laneCircle = new Graphics();
    laneCircle.circle(CX, CY, 115).stroke({ color: 0xffffff, width: 2, alpha: 0.5 });
    this.container.addChild(road);
    this.container.addChild(laneCircle);

    this._drawDashed(g, 0, 250, 275, 250);
    this._drawDashed(g, 0, 350, 270, 350);
    this._drawDashed(g, 0, 300, 200, 300);
    this._drawDoubleSolid(g, 200, 298, 285, 298, false);
    this._drawDashed(g, 625, 350, 900, 350);
    this._drawDashed(g, 630, 250, 900, 250);
    this._drawDashed(g, 700, 300, 900, 300);
    this._drawDoubleSolid(g, 615, 298, 700, 298, false);
    this._drawDashed(g, 500, 0, 500, 125);
    this._drawDashed(g, 400, 0, 400, 130);
    this._drawDashed(g, 450, 0, 450, 80);
    this._drawDoubleSolid(g, 448, 80, 448, 135, true);
    this._drawDashed(g, 400, 470, 400, 600);
    this._drawDashed(g, 500, 475, 500, 600);
    this._drawDashed(g, 450, 520, 450, 600);
    this._drawDoubleSolid(g, 448, 465, 448, 520, true);

    this._drawGiveWay(260, 180);
    this._drawGiveWay(640, 420);
    this._drawGiveWay(570, 110);
    this._drawGiveWay(330, 490);
  }

  _drawHighwayMerge(g) {
    const road = new Graphics();
    road.moveTo(650, 0).lineTo(650, 600).lineTo(450, 600);
    road.lineTo(450, 400);
    road.bezierCurveTo(450, 500, 250, 500, 250, 600);
    road.lineTo(150, 600);
    road.bezierCurveTo(150, 500, 350, 500, 350, 400);
    road.lineTo(350, 200);
    road.bezierCurveTo(350, 100, 450, 150, 450, 50);
    road.lineTo(450, 0).closePath().fill(0x2c3e50);
    this.container.addChild(road);
    this._drawDashed(g, 550, 0, 550, 600);

    const edges = new Graphics();
    edges.moveTo(650, 0).lineTo(650, 600).stroke({ color: 0xffffff, width: 4 });
    edges.moveTo(450, 0).lineTo(450, 50).stroke({ color: 0xffffff, width: 4 });
    edges.moveTo(450, 400).lineTo(450, 600).stroke({ color: 0xffffff, width: 4 });
    this.container.addChild(edges);
  }

  _drawSlipLane(g) {
    g.rect(0, 200, 900, 200).fill(0x2c3e50);
    g.rect(350, 0, 200, 600).fill(0x2c3e50);

    const slip = new Graphics();
    slip.moveTo(200, 400);
    slip.quadraticCurveTo(350, 400, 350, 550);
    slip.lineTo(350, 400).fill(0x2c3e50);
    this.container.addChild(slip);

    const island = new Graphics();
    island.moveTo(250, 410);
    island.quadraticCurveTo(340, 410, 340, 500);
    island.lineTo(290, 500);
    island.quadraticCurveTo(290, 460, 250, 460);
    island.fill(0x5d6d7e);
    this.container.addChild(island);
  }
}
