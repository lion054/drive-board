export default class InputManager {
  constructor(canvas, state) {
    this.canvas = canvas;
    this.state = state;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.dragLastAngleX = 0;
    this.dragLastAngleY = 0;

    this._startAction = this._startAction.bind(this);
    this._moveAction = this._moveAction.bind(this);
    this._endAction = this._endAction.bind(this);

    canvas.addEventListener("mousedown", this._startAction);
    canvas.addEventListener("mousemove", this._moveAction);
    window.addEventListener("mouseup", this._endAction);
    canvas.addEventListener("touchstart", this._startAction, { passive: false });
    canvas.addEventListener("touchmove", this._moveAction, { passive: false });
    window.addEventListener("touchend", this._endAction);
  }

  destroy() {
    this.canvas.removeEventListener("mousedown", this._startAction);
    this.canvas.removeEventListener("mousemove", this._moveAction);
    window.removeEventListener("mouseup", this._endAction);
    this.canvas.removeEventListener("touchstart", this._startAction);
    this.canvas.removeEventListener("touchmove", this._moveAction);
    window.removeEventListener("touchend", this._endAction);
  }

  _getPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = 900 / rect.width;
    const scaleY = 600 / rect.height;
    if (e.touches && e.touches.length > 0) {
      return { x: (e.touches[0].clientX - rect.left) * scaleX, y: (e.touches[0].clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  }

  _isPointInItem(px, py, item) {
    if (!item.tool) return false;
    if (item.tool.startsWith("car")) {
      const angleRad = (-item.angle * Math.PI) / 180;
      const rx = (px - item.x) * Math.cos(angleRad) - (py - item.y) * Math.sin(angleRad);
      const ry = (px - item.x) * Math.sin(angleRad) + (py - item.y) * Math.cos(angleRad);
      return rx >= -15 && rx <= 15 && ry >= -25 && ry <= 25;
    } else if (item.tool === "pedestrian") return (px - item.x) ** 2 + (py - item.y) ** 2 <= 150;
    else if (item.tool === "stop-sign" || item.tool === "give-way" || item.tool === "turn-arrow")
      return (px - item.x) ** 2 + (py - item.y) ** 2 <= 400;
    else if (item.tool && item.tool.startsWith("traffic-light"))
      return px >= item.x - 20 && px <= item.x + 20 && py >= item.y - 30 && py <= item.y + 30;
    else if (item.tool === "text") return (px - item.x) ** 2 + (py - item.y) ** 2 <= 600;
    return false;
  }

  _startAction(e) {
    if (e.touches) e.preventDefault();
    const pos = this._getPos(e);
    const state = this.state;
    const tool = state.currentTool;

    // Text tool
    if (tool === "text") {
      const text = prompt("Enter label text:");
      if (text) {
        state.paths.push({ tool: "text", x: pos.x, y: pos.y, text, color: state.markerColor, angle: 0 });
        state.saveState();
      }
      state.setTool("cursor");
      return;
    }

    // Try to pick an existing item
    if (tool === "cursor") {
      for (let i = state.paths.length - 1; i >= 0; i--) {
        if (this._isPointInItem(pos.x, pos.y, state.paths[i])) {
          state.isDragging = true;
          state.draggingItem = state.paths[i];
          const item = state.paths.splice(i, 1)[0];
          state.paths.push(item);
          this.dragStartX = pos.x;
          this.dragStartY = pos.y;
          this.dragLastAngleX = pos.x;
          this.dragLastAngleY = pos.y;
          return;
        }
      }
      return;
    }

    // Place items
    const placeTools = ["car-red", "car-blue", "car-ai", "pedestrian", "stop-sign", "give-way", "traffic-light", "turn-arrow"];
    if (placeTools.includes(tool)) {
      const newItem = { tool, x: pos.x, y: pos.y, angle: 0, blinker: "none" };
      if (tool === "car-ai") {
        Object.assign(newItem, { speed: 1.8, state: "DRIVING", waitTimer: 0, signCooldown: 0, waypointIndex: -1, targetPath: null, rMod: 1.0, sMod: 1.0 });
      }
      state.paths.push(newItem);
      state.saveState();
      state.setTool("cursor");
      return;
    }

    // Drawing tools
    if (tool.startsWith("line-") || tool === "marker") {
      state.isDrawing = true;
      state.currentPath = [pos];
      if (tool.startsWith("line-")) state.currentPath.push({ ...pos });
    }
  }

  _moveAction(e) {
    if (e.touches) e.preventDefault();
    const pos = this._getPos(e);
    const state = this.state;

    if (state.isDragging && state.draggingItem) {
      const item = state.draggingItem;
      // Auto-steer
      if (state.autoSteerEnabled && (item.tool?.startsWith("car") || item.tool === "turn-arrow" || item.tool === "pedestrian")) {
        const dxAngle = pos.x - this.dragLastAngleX;
        const dyAngle = pos.y - this.dragLastAngleY;
        if (Math.abs(dxAngle) > 4 || Math.abs(dyAngle) > 4) {
          item.angle = (Math.atan2(dyAngle, dxAngle) * 180) / Math.PI + 90;
          this.dragLastAngleX = pos.x;
          this.dragLastAngleY = pos.y;
        }
      }
      item.x = pos.x;
      item.y = pos.y;
    }

    if (state.isDrawing) {
      if (state.currentTool.startsWith("line-") && state.currentPath.length === 2) {
        state.currentPath[1] = pos;
      } else {
        state.currentPath.push(pos);
      }
    }
  }

  _endAction(e) {
    const state = this.state;

    if (state.isDragging) {
      const item = state.draggingItem;
      if (item) {
        const dist = Math.hypot(item.x - this.dragStartX, item.y - this.dragStartY);
        if (dist < 5) {
          // Tap: cycle blinker or rotate traffic light
          if (item.tool && item.tool.startsWith("car") && item.tool !== "car-ai") {
            item.blinker = item.blinker === "none" ? "left" : item.blinker === "left" ? "right" : "none";
          }
          if (item.tool && item.tool.startsWith("traffic-light")) {
            item.angle = (item.angle || 0) + 90;
          }
        }
      }
      state.isDragging = false;
      state.draggingItem = null;
      state.saveState();
    }

    if (state.isDrawing && state.currentPath.length > 0) {
      const newPathItem = { tool: state.currentTool, points: [...state.currentPath] };
      if (state.currentTool === "marker") newPathItem.color = state.markerColor;
      state.paths.push(newPathItem);
      state.isDrawing = false;
      state.currentPath = [];
      state.saveState();
    }
  }
}
