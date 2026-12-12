// Emberfall input: mouse (hover + click, in fixed 1280x720 game
// coordinates regardless of canvas scaling) and keyboard with a latched
// "pressed this frame" set so held keys never machine-gun actions.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: -100, y: -100, down: false, clicked: false, rightClicked: false };
    this.keys = new Set();       // currently held
    this.pressed = new Set();    // latched: went down since last frame
    this._bind();
  }

  _toGame(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: -100, y: -100 };
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW_W,
      y: ((clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  _bind() {
    const c = this.canvas;
    c.addEventListener("mousemove", (e) => {
      const p = this._toGame(e.clientX, e.clientY);
      this.mouse.x = p.x; this.mouse.y = p.y;
    });
    c.addEventListener("mousedown", (e) => {
      const p = this._toGame(e.clientX, e.clientY);
      this.mouse.x = p.x; this.mouse.y = p.y;
      this.mouse.down = true;
      if (e.button === 2) this.mouse.rightClicked = true;
      else this.mouse.clicked = true;
    });
    window.addEventListener("mouseup", () => { this.mouse.down = false; });
    c.addEventListener("mouseleave", () => { this.mouse.x = -100; this.mouse.y = -100; });
    c.addEventListener("contextmenu", (e) => e.preventDefault());
    c.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      if (!t) return;
      const p = this._toGame(t.clientX, t.clientY);
      this.mouse.x = p.x; this.mouse.y = p.y;
      this.mouse.down = true;
      this.mouse.clicked = true;
      e.preventDefault();
    }, { passive: false });
    c.addEventListener("touchmove", (e) => {
      const t = e.touches[0];
      if (!t) return;
      const p = this._toGame(t.clientX, t.clientY);
      this.mouse.x = p.x; this.mouse.y = p.y;
      e.preventDefault();
    }, { passive: false });
    c.addEventListener("touchend", () => { this.mouse.down = false; });

    window.addEventListener("keydown", (e) => {
      const key = normalizeKey(e);
      if (!key) return;
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "space"].includes(key)) {
        e.preventDefault();
      }
      if (!this.keys.has(key)) this.pressed.add(key);
      this.keys.add(key);
    });
    window.addEventListener("keyup", (e) => {
      const key = normalizeKey(e);
      if (key) this.keys.delete(key);
    });
    window.addEventListener("blur", () => {
      this.keys.clear();
      this.mouse.down = false;
    });
  }

  /** Was this key pressed (latched) since the last endFrame()? */
  wasPressed(key) { return this.pressed.has(key); }
  isDown(key) { return this.keys.has(key); }

  /** Number keys 1-9 as a 0-based index, or -1. */
  pressedDigit() {
    for (let i = 1; i <= 9; i++) if (this.pressed.has(String(i))) return i - 1;
    return -1;
  }

  /** Direction from arrow keys / WASD pressed this frame, or null. */
  pressedDir() {
    if (this.pressed.has("arrowleft") || this.pressed.has("a")) return "left";
    if (this.pressed.has("arrowright") || this.pressed.has("d")) return "right";
    if (this.pressed.has("arrowup") || this.pressed.has("w")) return "up";
    if (this.pressed.has("arrowdown") || this.pressed.has("s")) return "down";
    return null;
  }

  /** Point-in-rect test against the current mouse position. */
  hover(rect) {
    return rect && this.mouse.x >= rect.x && this.mouse.x <= rect.x + rect.w &&
      this.mouse.y >= rect.y && this.mouse.y <= rect.y + rect.h;
  }
  clickedIn(rect) { return this.mouse.clicked && this.hover(rect); }

  /**
   * Poll a gamepad and translate it into the same latched key presses the
   * keyboard produces: d-pad/stick = arrows, A = Enter, B = Escape,
   * X = E (end turn), Y = H (help), bumpers = Q/W card cycling helpers.
   * Edge-triggered, so holding a button never machine-guns actions.
   */
  pollGamepad() {
    let pad = null;
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      pad = [...pads].find((p) => p && p.connected) || null;
    } catch { pad = null; }
    if (!pad) { this._padPrev = new Set(); return; }
    const now = new Set();
    const btn = (i) => !!(pad.buttons[i] && pad.buttons[i].pressed);
    if (btn(14) || (pad.axes[0] || 0) < -0.55) now.add("arrowleft");
    if (btn(15) || (pad.axes[0] || 0) > 0.55) now.add("arrowright");
    if (btn(12) || (pad.axes[1] || 0) < -0.55) now.add("arrowup");
    if (btn(13) || (pad.axes[1] || 0) > 0.55) now.add("arrowdown");
    if (btn(0)) now.add("enter");
    if (btn(1)) now.add("escape");
    if (btn(2)) now.add("e");
    if (btn(3)) now.add("h");
    if (btn(9)) now.add("p");
    if (btn(8)) now.add("m");
    const prev = this._padPrev || new Set();
    for (const key of now) {
      if (!prev.has(key)) this.pressed.add(key);
      this.keys.add(key);
    }
    for (const key of prev) {
      if (!now.has(key)) this.keys.delete(key);
    }
    this._padPrev = now;
  }

  /** Clear latched state; call once at the end of every frame. */
  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
    this.mouse.rightClicked = false;
  }
}

function normalizeKey(e) {
  if (!e.key) return null;
  if (e.key === " ") return "space";
  if (e.key === "Escape") return "escape";
  if (e.key === "Enter") return "enter";
  return e.key.toLowerCase();
}

/** Shared rect helper used by render + main for hit-testing. */
export function rect(x, y, w, h) { return { x, y, w, h }; }
export function pointInRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
