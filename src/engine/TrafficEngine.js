import { CX, CY } from "./SimulationState";

function normalizeAngle(a) {
  if (!Number.isFinite(a)) return 0;
  let res = a % (Math.PI * 2);
  if (res < 0) res += Math.PI * 2;
  return res;
}

export function getTrafficLightState() {
  const cycle = Date.now() % 9000;
  if (cycle < 3000) return "green";
  if (cycle < 6000) return "yellow";
  return "red";
}

function assignPersonality(car) {
  const traits = ["aggressive", "cautious", "normal"];
  car.trait = traits[Math.floor(Math.random() * traits.length)];
  if (car.trait === "aggressive") { car.sMod = 1.25; car.rMod = 0.8; car.type = ["dark", "orange"][Math.floor(Math.random() * 2)]; }
  else if (car.trait === "cautious") { car.sMod = 0.75; car.rMod = 1.4; car.type = ["teal", "white"][Math.floor(Math.random() * 2)]; }
  else { car.sMod = 1.0; car.rMod = 1.0; car.type = ["gray", "green"][Math.floor(Math.random() * 2)]; }
  return car;
}

function createRACar(entryNode, intent, r) {
  let offset = r === 140 ? 75 : r === 90 ? 25 : 50;
  let spawnX = CX, spawnY = CY, dir = 0;
  let dx_intersect = Math.sqrt(r * r - offset * offset);

  if (entryNode === "W") { spawnX = -200; spawnY = CY - offset; dir = 0; }
  else if (entryNode === "E") { spawnX = 1100; spawnY = CY + offset; dir = Math.PI; }
  else if (entryNode === "N") { spawnX = CX + offset; spawnY = -200; dir = Math.PI / 2; }
  else if (entryNode === "S") { spawnX = CX - offset; spawnY = 800; dir = -Math.PI / 2; }

  const exits = {
    W: { left: "N", straight: "E", right: "S" },
    E: { left: "S", straight: "W", right: "N" },
    N: { left: "E", straight: "S", right: "W" },
    S: { left: "W", straight: "N", right: "E" },
  };
  const exitNode = intent === "u-turn" ? entryNode : exits[entryNode][intent];
  const entryAngles = { W: Math.PI, N: Math.PI / 2 + Math.PI, E: 0, S: Math.PI / 2 };
  const exitAngles = { E: 0, S: Math.PI / 2, W: Math.PI, N: Math.PI / 2 + Math.PI };

  let entryAng = entryAngles[entryNode];
  let exitAng = exitAngles[exitNode];
  let sweepTotal = normalizeAngle(exitAng - entryAng);
  if (sweepTotal < 0.1) sweepTotal = Math.PI * 2;

  const car = {
    x: spawnX, y: spawnY, dir, entryNode, exitNode, intent,
    isRoundabout: true, radius: r, offset, dx_intersect,
    entryAng, exitAng, sweepTotal, sweepDone: 0, currentAng: entryAng,
    state: "APPROACH", speed: 1.5, drawAngle: dir,
    blinker: "none", waitTimer: 15, type: "gray",
  };
  return assignPersonality(car);
}

function createCrossCar(x, y, axis, speed, isYielder, stopLine) {
  const car = {
    x, y, axis, speed, maxSpeed: Math.abs(speed),
    isRoundabout: false, isYielder, stopLine,
    state: "DRIVING", waitTimer: 0, drawAngle: 0, blinker: "none", type: "gray",
  };
  if (axis === "x") car.drawAngle = speed > 0 ? Math.PI / 2 : -Math.PI / 2;
  else car.drawAngle = speed > 0 ? Math.PI : 0;
  return assignPersonality(car);
}

export default class TrafficEngine {
  constructor(state) {
    this.state = state;
    this.doStepFrames = 0;
  }

  setupTraffic() {
    this.state.bgCars = [];
    const bg = this.state.currentBg;
    if (!this.state.trafficEnabled || bg === "blank" || bg === "custom") return;

    if (bg.startsWith("t-intersect")) {
      this.state.bgCars.push(createCrossCar(-100, 265, "x", 1.5, false, 0));
      this.state.bgCars.push(createCrossCar(1000, 335, "x", -1.5, false, 0));
      this.state.bgCars.push(createCrossCar(450, 700, "y", -1.5, true, 400));
      this.state.bgCars.push(createCrossCar(450, -100, "y", 1.5, false, 0));
    } else if (bg.startsWith("crossroad")) {
      this.state.bgCars.push(createCrossCar(-100, 265, "x", 1.5, false, 0));
      this.state.bgCars.push(createCrossCar(1000, 335, "x", -1.5, false, 0));
      this.state.bgCars.push(createCrossCar(-200, 265, "x", 1.2, false, 0));
      this.state.bgCars.push(createCrossCar(1100, 335, "x", -1.2, false, 0));
      this.state.bgCars.push(createCrossCar(485, 700, "y", -1.5, true, 400));
      this.state.bgCars.push(createCrossCar(415, -100, "y", 1.5, true, 200));
      this.state.bgCars.push(createCrossCar(485, 800, "y", -1.2, true, 400));
      this.state.bgCars.push(createCrossCar(415, -200, "y", 1.2, true, 200));
    } else if (bg.startsWith("roundabout")) {
      const r = bg === "roundabout-double" ? 140 : 90;
      const nodes = ["W", "E", "N", "S"];
      const intents = ["left", "straight", "right"];
      for (let i = 0; i < 3; i++) {
        const n = nodes[Math.floor(Math.random() * nodes.length)];
        const intent = intents[Math.floor(Math.random() * intents.length)];
        this.state.bgCars.push(createRACar(n, intent, r));
      }
    } else if (bg === "highway-merge") {
      this.state.bgCars.push(createCrossCar(500, -100, "y", 1.8, false, 0));
      this.state.bgCars.push(createCrossCar(600, -200, "y", 1.5, false, 0));
      this.state.bgCars.push(createCrossCar(500, -300, "y", 1.6, false, 0));
    } else if (bg === "slip-lane") {
      this.state.bgCars.push(createCrossCar(-100, 265, "x", 1.5, false, 0));
      this.state.bgCars.push(createCrossCar(1000, 335, "x", -1.5, false, 0));
      this.state.bgCars.push(createCrossCar(485, 700, "y", -1.5, true, 400));
    }
  }

  checkClearance(car) {
    const range = 80 * (car.rMod || 1.0);
    const carAngle = car.drawAngle || 0;
    for (const other of this.state.bgCars) {
      if (other === car) continue;
      const d = Math.hypot(car.x - other.x, car.y - other.y);
      if (d < range) {
        const aToOther = Math.atan2(other.y - car.y, other.x - car.x);
        const angleDiff = normalizeAngle(aToOther - carAngle);
        if (angleDiff < Math.PI / 2.5 || angleDiff > Math.PI * 2 - Math.PI / 2.5) return false;
      }
    }
    for (const item of this.state.paths) {
      if (!item.tool || (!item.tool.startsWith("car") && item.tool !== "pedestrian")) continue;
      const d = Math.hypot(car.x - item.x, car.y - item.y);
      if (d < range) {
        const aToItem = Math.atan2(item.y - car.y, item.x - car.x);
        const angleDiff = normalizeAngle(aToItem - carAngle);
        if (angleDiff < Math.PI / 2.5 || angleDiff > Math.PI * 2 - Math.PI / 2.5) return false;
      }
    }
    return true;
  }

  checkTrafficLightStop(car) {
    const tlState = getTrafficLightState();
    if (tlState === "green") return false;
    const carDrawRad = car.drawAngle || ((car.angle - 90) * Math.PI) / 180;
    for (const item of this.state.paths) {
      if (!item.tool || !item.tool.startsWith("traffic-light")) continue;
      const d = Math.hypot(car.x - item.x, car.y - item.y);
      if (d > 0 && d < 100) {
        const aToSign = Math.atan2(item.y - car.y, item.x - car.x);
        const angleDiff = normalizeAngle(aToSign - carDrawRad);
        if (angleDiff < Math.PI / 2.5 || angleDiff > Math.PI * 2 - Math.PI / 2.5) return true;
      }
    }
    return false;
  }

  tick(speedMult) {
    const state = this.state;
    if (!state.trafficEnabled && !this.doStepFrames) return;
    if (state.aiFrozen && !this.doStepFrames) return;
    if (this.doStepFrames > 0) this.doStepFrames--;

    const now = Date.now();
    if (now - state.lastBlinkTime > 400) { state.blinkOn = !state.blinkOn; state.lastBlinkTime = now; }

    // Update user-placed items
    for (const p of state.paths) {
      // Pedestrian movement
      if (p.tool === "pedestrian" && !state.isDragging) {
        const rad = ((p.angle - 90) * Math.PI) / 180;
        p.x += Math.cos(rad) * 0.6 * speedMult;
        p.y += Math.sin(rad) * 0.6 * speedMult;
        if (p.x < 10 || p.x > 890 || p.y < 10 || p.y > 590) p.angle = (p.angle + 180) % 360;
      }
      // AI car movement
      if (p.tool === "car-ai" && !state.isDragging) {
        const aiSpeed = (p.speed || 1.8) * speedMult * (p.sMod || 1);
        const canMove = this.checkClearance(p);
        const lightStop = this.checkTrafficLightStop(p);
        if (p.signCooldown > 0) p.signCooldown--;

        if (!canMove && !lightStop && p.state === "DRIVING" && p.signCooldown <= 0) {
          if (!p.targetPath) p.angle += 3;
        }
        if (!lightStop && p.state === "DRIVING" && p.signCooldown <= 0) {
          for (const sign of state.paths) {
            if (sign.tool === "stop-sign" || sign.tool === "give-way") {
              const d = Math.hypot(p.x - sign.x, p.y - sign.y);
              if (d < 65) {
                const aToSign = Math.atan2(sign.y - p.y, sign.x - p.x);
                const carRad = ((p.angle - 90) * Math.PI) / 180;
                if (Math.abs(normalizeAngle(aToSign - carRad)) < Math.PI / 3) {
                  p.state = "STOPPED";
                  p.waitTimer = sign.tool === "stop-sign" ? 60 : 30;
                }
              }
            }
            if (sign.tool === "turn-arrow") {
              const d = Math.hypot(p.x - sign.x, p.y - sign.y);
              if (d < 25) p.angle = sign.angle;
            }
          }
        }
        if (p.state === "STOPPED") { p.waitTimer--; if (p.waitTimer <= 0 && canMove) { p.state = "DRIVING"; p.signCooldown = 90; } }
        if (p.state === "DRIVING" && canMove && !lightStop) {
          // Follow dotted line paths
          if (p.waypointIndex === -1) {
            for (const line of state.paths) {
              if (line.tool === "line-dotted" && line.points && line.points.length > 5) {
                for (let i = 0; i < line.points.length; i++) {
                  if (Math.hypot(p.x - line.points[i].x, p.y - line.points[i].y) < 30) {
                    p.targetPath = line.points; p.waypointIndex = i; break;
                  }
                }
              }
            }
          }
          if (p.targetPath && p.waypointIndex !== -1 && p.waypointIndex < p.targetPath.length) {
            const targetPt = p.targetPath[p.waypointIndex];
            const aToTarget = Math.atan2(targetPt.y - p.y, targetPt.x - p.x);
            p.angle = (aToTarget * 180) / Math.PI + 90;
            p.x += Math.cos(aToTarget) * aiSpeed;
            p.y += Math.sin(aToTarget) * aiSpeed;
            if (Math.hypot(p.x - targetPt.x, p.y - targetPt.y) < 15) {
              p.waypointIndex += 3;
              if (p.waypointIndex >= p.targetPath.length) { p.targetPath = null; p.waypointIndex = -1; }
            }
          } else {
            const rad = ((p.angle - 90) * Math.PI) / 180;
            p.x += Math.cos(rad) * aiSpeed;
            p.y += Math.sin(rad) * aiSpeed;
            if (p.x < 30 || p.x > 870 || p.y < 30 || p.y > 570) {
              p.blinker = "right"; p.angle = (p.angle + 90) % 360;
              const pushRad = ((p.angle - 90) * Math.PI) / 180;
              p.x += Math.cos(pushRad) * aiSpeed * 10;
              p.y += Math.sin(pushRad) * aiSpeed * 10;
            }
          }
        }
      }
    }

    // Update background AI traffic
    for (const car of state.bgCars) {
      if (car.isRoundabout) {
        this._updateRoundaboutCar(car, speedMult);
      } else {
        this._updateCrossCar(car, speedMult);
      }
    }

    // Collision detection
    this._checkCollisions();
  }

  _updateRoundaboutCar(car, speedMult) {
    const speed = car.speed * speedMult * (car.sMod || 1);
    const canMove = this.checkClearance(car);

    if (car.state === "APPROACH") {
      const dx = CX - car.x, dy = CY - car.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 195) {
        const a = Math.atan2(dy, dx);
        car.x += Math.cos(a) * speed * 1.5;
        car.y += Math.sin(a) * speed * 1.5;
        car.drawAngle = a;
      } else {
        car.state = "YIELD"; car.waitTimer = 15;
      }
    } else if (car.state === "YIELD") {
      car.waitTimer--;
      if (car.waitTimer <= 0 && canMove) car.state = "ENTER";
    } else if (car.state === "ENTER") {
      const targetX = CX + Math.cos(car.entryAng) * car.radius;
      const targetY = CY + Math.sin(car.entryAng) * car.radius;
      const d = Math.hypot(targetX - car.x, targetY - car.y);
      if (d > 5) {
        const a = Math.atan2(targetY - car.y, targetX - car.x);
        car.x += Math.cos(a) * speed;
        car.y += Math.sin(a) * speed;
        car.drawAngle = a;
      } else {
        car.state = "CIRCLE"; car.sweepDone = 0; car.currentAng = car.entryAng;
        car.blinker = car.intent === "left" ? "left" : car.intent === "right" ? "right" : "none";
      }
    } else if (car.state === "CIRCLE") {
      if (!canMove) return;
      const stepSize = speed / car.radius;
      car.sweepDone += stepSize;
      car.currentAng = normalizeAngle(car.entryAng + car.sweepDone);
      car.x = CX + Math.cos(car.currentAng) * car.radius;
      car.y = CY + Math.sin(car.currentAng) * car.radius;
      car.drawAngle = car.currentAng + Math.PI / 2;
      const exitThreshold = car.sweepTotal - 0.3;
      if (car.sweepDone >= exitThreshold && car.blinker !== "left") car.blinker = "left";
      if (car.sweepDone >= car.sweepTotal) { car.state = "EXIT"; car.blinker = "left"; }
    } else if (car.state === "EXIT") {
      const exitDir = normalizeAngle(car.exitAng + Math.PI / 2);
      car.x += Math.cos(exitDir) * speed * 1.5;
      car.y += Math.sin(exitDir) * speed * 1.5;
      car.drawAngle = exitDir;
      const d = Math.hypot(car.x - CX, car.y - CY);
      if (d > 175) car.blinker = "none";
      if (car.x < -200 || car.x > 1100 || car.y < -200 || car.y > 800) {
        // Respawn
        const nodes = ["W", "E", "N", "S"];
        const intents = ["left", "straight", "right"];
        const n = nodes[Math.floor(Math.random() * nodes.length)];
        const intent = intents[Math.floor(Math.random() * intents.length)];
        const fresh = createRACar(n, intent, car.radius);
        Object.assign(car, fresh);
      }
    }
  }

  _updateCrossCar(car, speedMult) {
    const speed = car.speed * speedMult * (car.sMod || 1);
    const canMove = this.checkClearance(car);
    const lightStop = this.checkTrafficLightStop(car);

    if (car.state === "DRIVING") {
      if (car.isYielder && car.stopLine) {
        if (car.axis === "y") {
          if ((car.speed < 0 && car.y <= car.stopLine + 4) || (car.speed > 0 && car.y >= car.stopLine - 4)) {
            car.state = car.isYielder ? "YIELDING" : "STOPPED";
            car.waitTimer = 40;
          }
        } else {
          if ((car.speed > 0 && car.x >= car.stopLine - 4) || (car.speed < 0 && car.x <= car.stopLine + 4)) {
            car.state = "YIELDING"; car.waitTimer = 40;
          }
        }
      }
      if (!lightStop && car.state === "DRIVING") {
        if (car.axis === "x") car.x += speed;
        else car.y += speed;
      }
    } else if (car.state === "YIELDING" || car.state === "STOPPED") {
      car.waitTimer--;
      if (car.waitTimer <= 0 && canMove && !lightStop) { car.state = "CROSSING"; }
    } else if (car.state === "CROSSING") {
      if (car.axis === "x") car.x += speed;
      else car.y += speed;
    }

    // Recycle at boundaries
    if (car.x < -250 || car.x > 1150 || car.y < -250 || car.y > 850) {
      if (car.axis === "x") {
        car.x = car.speed > 0 ? -200 : 1100;
        car.y = car.speed > 0 ? 265 : 335;
      } else {
        car.y = car.speed > 0 ? -200 : 800;
      }
      car.state = "DRIVING"; car.waitTimer = 0;
      assignPersonality(car);
    }
  }

  _checkCollisions() {
    const state = this.state;
    if (state.activeCrash || state.isDragging) return;
    for (const userItem of state.paths) {
      if (!userItem.tool || !userItem.tool.startsWith("car")) continue;
      for (const bgCar of state.bgCars) {
        if (Math.hypot(userItem.x - bgCar.x, userItem.y - bgCar.y) < 42) {
          state.activeCrash = { x: (userItem.x + bgCar.x) / 2, y: (userItem.y + bgCar.y) / 2, time: Date.now() };
          return;
        }
      }
      for (const other of state.paths) {
        if (other === userItem || !other.tool || !other.tool.startsWith("car")) continue;
        if (Math.hypot(userItem.x - other.x, userItem.y - other.y) < 42) {
          state.activeCrash = { x: (userItem.x + other.x) / 2, y: (userItem.y + other.y) / 2, time: Date.now() };
          return;
        }
      }
    }
  }
}
