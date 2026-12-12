// Emberfall renderer: all art is drawn in code on a fixed 1280x720 canvas.
// Layout helpers are exported so main.js hit-tests exactly what is drawn —
// the picture and the clickable truth can never drift apart.

import {
  ACTS, CARD_BY_ID, CLASSES, LORE, POTION_BY_ID, RARITY_COLORS, RELIC_BY_ID, TIPS,
  STATUSES, cardStats, describeCard,
} from "./data.js";
import { deckSummary, intentDamage, intentText, livingEnemies } from "./engine.js";

export const W = 1280, H = 720;
const FONT = "Georgia, 'Times New Roman', serif";

// ------------------------------------------------------------- layout truth
export const LAYOUT = {
  endTurn: { x: 1092, y: 388, w: 152, h: 52 },
  energyOrb: { x: 96, y: 618, r: 50 },
  drawPile: { x: 34, y: 452, w: 74, h: 100 },
  discardPile: { x: 1172, y: 452, w: 74, h: 100 },
  player: { x: 150, y: 268, w: 190, h: 250 },
  potionSlot: (i) => ({ x: 1052 + i * 56, y: 62, w: 48, h: 48 }),
  menuButton: (i) => ({ x: 440, y: 428 + i * 58, w: 400, h: 50 }),
  classCard: (i) => ({ x: 90 + i * 380, y: 150, w: 340, h: 400 }),
  ascensionBtn: (i) => ({ x: 430 + i * 72, y: 578, w: 62, h: 40 }),
  startRun: { x: 520, y: 636, w: 240, h: 52 },
  backBtn: { x: 36, y: 636, w: 150, h: 52 },
  rewardCard: (i) => ({ x: 250 + i * 280, y: 210, w: 240, h: 340 }),
  skipReward: { x: 545, y: 586, w: 190, h: 48 },
  shopCard: (i) => ({ x: 70 + i * 196, y: 128, w: 176, h: 248 }),
  shopRelic: (i) => ({ x: 70 + i * 196, y: 438, w: 176, h: 104 }),
  shopPotion: (i) => ({ x: 680 + i * 150, y: 438, w: 136, h: 104 }),
  shopRemove: { x: 1066, y: 128, w: 178, h: 248 },
  leaveBtn: { x: 1066, y: 600, w: 178, h: 52 },
  restHeal: { x: 180, y: 470, w: 380, h: 110 },
  restUpgradeBtn: { x: 720, y: 470, w: 380, h: 110 },
  eventChoice: (i) => ({ x: 290, y: 400 + i * 76, w: 700, h: 64 }),
  continueBtn: { x: 515, y: 600, w: 250, h: 54 },
  treasureBtn: { x: 515, y: 540, w: 250, h: 56 },
  codexPrev: { x: 300, y: 620, w: 170, h: 48 },
  codexNext: { x: 810, y: 620, w: 170, h: 48 },
  codexClose: { x: 545, y: 620, w: 190, h: 48 },
};

export function handCardRects(n, hoverIndex = -1) {
  const rects = [];
  const cardW = 152, cardH = 214;
  const spread = Math.min(118, n > 1 ? 760 / (n - 1) : 0);
  const totalW = spread * (n - 1);
  const startX = 640 - totalW / 2 - cardW / 2;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    const lift = i === hoverIndex ? 46 : 0;
    rects.push({
      x: startX + i * spread,
      y: 492 + Math.abs(t) * 18 - lift,
      w: cardW, h: cardH, rot: t * 0.055, cx: startX + i * spread + cardW / 2,
    });
  }
  return rects;
}

export function enemyRects(combat) {
  const map = new Map();
  if (!combat) return map;
  const living = combat.enemies;
  const boss = living.some((e) => e.def.tier === "boss");
  living.forEach((e, i) => {
    const isBoss = e.def.tier === "boss";
    const w = isBoss ? 300 : boss ? 170 : 190;
    const h = isBoss ? 330 : 240;
    const count = living.length;
    const zoneX = boss && !isBoss ? 430 : 560;
    const zoneW = 1280 - zoneX - 60;
    const cx = count === 1 ? zoneX + zoneW / 2 : zoneX + (zoneW * (i + 0.5)) / count;
    map.set(e.uid, { x: cx - w / 2, y: 518 - h, w, h, cx, groundY: 518, scale: isBoss ? 1.55 : 1 });
  });
  return map;
}

export function mapNodePos(node) {
  return { x: 230 + node.x * 820, y: 660 - node.row * 37 };
}

// ------------------------------------------------------------ text helpers
function text(ctx, str, x, y, { size = 16, color = "#e8dcc8", align = "center", bold = false, italic = false, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = (italic ? "italic " : "") + (bold ? "bold " : "") + size + "px " + FONT;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
  ctx.restore();
}

function wrap(ctx, str, x, y, maxW, lineH, { size = 14, color = "#e8dcc8", align = "center", italic = false, maxLines = 6 } = {}) {
  ctx.save();
  ctx.font = (italic ? "italic " : "") + size + "px " + FONT;
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  ctx.restore();
  lines.slice(0, maxLines).forEach((l, i) => text(ctx, l, x, y + i * lineH, { size, color, align, italic }));
  return Math.min(lines.length, maxLines);
}

function panel(ctx, x, y, w, h, { fill = "rgba(24,14,12,0.92)", stroke = "#6a4a33", radius = 14, lineWidth = 2 } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
}

function button(ctx, r, label, { hover = false, disabled = false, sub = null, color = "#ffd166" } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 12);
  const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  if (disabled) { grad.addColorStop(0, "#3a3230"); grad.addColorStop(1, "#2a2422"); }
  else if (hover) { grad.addColorStop(0, "#7a3d1e"); grad.addColorStop(1, "#5a2a12"); }
  else { grad.addColorStop(0, "#4a2c1a"); grad.addColorStop(1, "#35200f"); }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = disabled ? "#554a44" : hover ? color : "#8a5f3a";
  ctx.lineWidth = hover ? 3 : 2;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 - (sub ? 11 : 0),
    { size: 20, bold: true, color: disabled ? "#8a7a6a" : "#f3e5c8" });
  if (sub) text(ctx, sub, r.x + r.w / 2, r.y + r.h / 2 + 15, { size: 13, color: "#c9b18a" });
}

// --------------------------------------------------------------- backdrop
// Precomputed particle field (deterministic positions, animated by time).
const PARTICLES = Array.from({ length: 90 }, (_, i) => ({
  x: (i * 137.5) % 1280, y: (i * 89.3) % 720,
  s: 1 + ((i * 7) % 3), speed: 6 + ((i * 13) % 18), drift: ((i * 29) % 40) - 20,
}));

function drawBackdrop(ctx, act, time, dim = 0) {
  const pal = ACTS[act - 1].palette;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyMid);
  grad.addColorStop(1, pal.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Far tower wall: arched windows with glowing glass.
  ctx.fillStyle = pal.far;
  ctx.fillRect(0, 60, W, 460);
  for (let i = 0; i < 7; i++) {
    const x = 70 + i * 180;
    const flicker = 0.75 + 0.25 * Math.sin(time * 2.1 + i * 1.7);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, 400); ctx.lineTo(x, 190);
    ctx.quadraticCurveTo(x + 45, 120, x + 90, 190);
    ctx.lineTo(x + 90, 400); ctx.closePath();
    const wg = ctx.createLinearGradient(0, 130, 0, 400);
    wg.addColorStop(0, pal.glow);
    wg.addColorStop(1, pal.mid);
    ctx.globalAlpha = 0.34 * flicker + 0.2;
    ctx.fillStyle = wg;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 45, 150); ctx.lineTo(x + 45, 400);
    ctx.moveTo(x, 280); ctx.lineTo(x + 90, 280);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }
  // Mid pillars and hanging banners.
  ctx.fillStyle = pal.mid;
  for (let i = 0; i < 5; i++) {
    const x = i * 320 - 30;
    ctx.fillRect(x, 40, 56, 480);
    ctx.fillRect(x - 8, 40, 72, 22);
    ctx.fillRect(x - 8, 496, 72, 22);
  }
  for (let i = 0; i < 4; i++) {
    const x = 190 + i * 320;
    const sway = Math.sin(time * 0.9 + i * 2) * 4;
    ctx.save();
    ctx.fillStyle = act === 2 ? "#17394d" : act === 3 ? "#2e1a47" : "#571f12";
    ctx.beginPath();
    ctx.moveTo(x, 62); ctx.lineTo(x + 64, 62);
    ctx.lineTo(x + 64 + sway, 210); ctx.lineTo(x + 32 + sway, 182);
    ctx.lineTo(x + sway, 210); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawMotif(ctx, "bell", x + 32 + sway * 0.6, 118, 34, pal.trim);
    ctx.restore();
  }
  drawSetPiece(ctx, act, time, pal);
  // Floor: stone slabs with a warm pool of light.
  ctx.fillStyle = pal.floor;
  ctx.fillRect(0, 518, W, H - 518);
  ctx.strokeStyle = "rgba(0,0,0,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(i * 160 - 40, 518); ctx.lineTo(i * 190 - 120, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 518); ctx.lineTo(W, 518);
  ctx.strokeStyle = pal.trim; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
  const pool = ctx.createRadialGradient(640, 540, 60, 640, 540, 620);
  pool.addColorStop(0, pal.fog);
  pool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pool;
  ctx.fillRect(0, 380, W, 340);
  // Drifting embers / bubbles / ash motes.
  ctx.save();
  for (const p of PARTICLES) {
    const rise = act === 2 ? 1 : -1;
    const y = ((p.y + rise * time * p.speed) % 720 + 720) % 720;
    const x = p.x + Math.sin(time * 0.7 + p.drift) * 12;
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(time + p.drift));
    ctx.fillStyle = pal.glow;
    ctx.beginPath();
    ctx.arc(x, y, p.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawForeground(ctx, act, time);
  if (dim > 0) { ctx.fillStyle = "rgba(5,3,4," + dim + ")"; ctx.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------ motif art
// Small original glyphs drawn with paths; used on cards, relics, potions,
// status icons and map nodes so every object has a face.
export function drawMotif(ctx, motif, cx, cy, size, color) {
  const s = size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.07);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const circle = (x, y, r, fill = true) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) ctx.fill(); else ctx.stroke();
  };
  const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  switch (motif) {
    case "bell": case "bellboss":
      ctx.beginPath();
      ctx.moveTo(-s * 0.55, s * 0.55); ctx.quadraticCurveTo(-s * 0.5, -s * 0.5, 0, -s * 0.72);
      ctx.quadraticCurveTo(s * 0.5, -s * 0.5, s * 0.55, s * 0.55);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-s * 0.68, s * 0.5, s * 1.36, s * 0.16);
      circle(0, s * 0.82, s * 0.16);
      circle(0, -s * 0.85, s * 0.14, false);
      break;
    case "flame": case "pyre": case "coal": case "match": case "candle":
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.75, -s * 0.1, s * 0.45, s * 0.55);
      ctx.quadraticCurveTo(s * 0.2, s, 0, s);
      ctx.quadraticCurveTo(-s * 0.55, s, -s * 0.5, s * 0.35);
      ctx.quadraticCurveTo(-s * 0.45, -s * 0.25, 0, -s);
      ctx.fill();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = "#fff3d6";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.25);
      ctx.quadraticCurveTo(s * 0.35, s * 0.35, 0, s * 0.8);
      ctx.quadraticCurveTo(-s * 0.35, s * 0.35, 0, -s * 0.25);
      ctx.fill();
      break;
    case "wave": case "pool": case "spring": case "drop":
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        const yy = -s * 0.45 + r * s * 0.45;
        ctx.moveTo(-s, yy);
        ctx.quadraticCurveTo(-s * 0.5, yy - s * 0.4, 0, yy);
        ctx.quadraticCurveTo(s * 0.5, yy + s * 0.4, s, yy);
        ctx.stroke();
      }
      break;
    case "snow":
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        line(0, 0, Math.cos(a) * s, Math.sin(a) * s);
        const bx = Math.cos(a) * s * 0.62, by = Math.sin(a) * s * 0.62;
        line(bx, by, bx + Math.cos(a + 0.7) * s * 0.32, by + Math.sin(a + 0.7) * s * 0.32);
        line(bx, by, bx + Math.cos(a - 0.7) * s * 0.32, by + Math.sin(a - 0.7) * s * 0.32);
      }
      break;
    case "shield": case "armour": case "castle": case "wall": case "shell":
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.75, -s * 0.65); ctx.lineTo(s * 0.75, s * 0.15);
      ctx.quadraticCurveTo(s * 0.75, s * 0.8, 0, s);
      ctx.quadraticCurveTo(-s * 0.75, s * 0.8, -s * 0.75, s * 0.15);
      ctx.lineTo(-s * 0.75, -s * 0.65); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72); ctx.lineTo(s * 0.48, -s * 0.48); ctx.lineTo(s * 0.48, s * 0.1);
      ctx.quadraticCurveTo(s * 0.48, s * 0.6, 0, s * 0.76);
      ctx.quadraticCurveTo(-s * 0.48, s * 0.6, -s * 0.48, s * 0.1);
      ctx.lineTo(-s * 0.48, -s * 0.48); ctx.closePath(); ctx.fill();
      break;
    case "thorn": case "bramble": case "vine": case "root": case "branch":
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, s);
      ctx.quadraticCurveTo(s * 0.7, s * 0.2, -s * 0.1, -s * 0.5);
      ctx.quadraticCurveTo(-s * 0.5, -s, s * 0.2, -s);
      ctx.stroke();
      for (const [x, y, a] of [[0.15, 0.45, -0.6], [0.3, -0.05, -0.9], [-0.15, -0.55, 0.6]]) {
        line(x * s, y * s, x * s + Math.cos(a) * s * 0.55, y * s + Math.sin(a) * s * 0.55);
      }
      break;
    case "leaf": case "herb": case "canopy": case "tree": case "flower": case "berry": case "wheat": case "nettle": case "seed":
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.quadraticCurveTo(s * 0.95, s * 0.1, s * 0.55, -s);
      ctx.quadraticCurveTo(-s * 0.6, -s * 0.75, -s * 0.55, s * 0.25);
      ctx.quadraticCurveTo(-s * 0.5, s * 0.85, 0, s);
      ctx.fill();
      ctx.globalAlpha = 0.5; ctx.strokeStyle = "#10240f";
      line(0, s * 0.9, s * 0.42, -s * 0.8);
      break;
    case "eye":
      ctx.beginPath();
      ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.95, s, 0);
      ctx.quadraticCurveTo(0, s * 0.95, -s, 0);
      ctx.stroke();
      circle(0, 0, s * 0.36);
      ctx.fillStyle = "#14100c"; circle(0, 0, s * 0.16);
      break;
    case "fist": case "hand": case "rage":
      ctx.beginPath(); ctx.roundRect(-s * 0.62, -s * 0.35, s * 1.24, s * 1.1, s * 0.3); ctx.fill();
      for (let i = 0; i < 4; i++) circle(-s * 0.45 + i * s * 0.3, -s * 0.5, s * 0.17);
      break;
    case "axe": case "hammer": case "anvil": case "knife": case "needle": case "shard":
      line(-s * 0.55, s * 0.85, s * 0.45, -s * 0.45);
      ctx.beginPath();
      ctx.moveTo(s * 0.1, -s * 0.95); ctx.lineTo(s * 0.95, -s * 0.55);
      ctx.quadraticCurveTo(s * 0.55, s * 0.05, s * 0.05, -s * 0.1);
      ctx.closePath(); ctx.fill();
      break;
    case "coin": case "gold":
      circle(0, 0, s * 0.85);
      ctx.fillStyle = "#7a5410";
      ctx.font = "bold " + Math.round(size * 0.72) + "px " + FONT;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("G", 0, s * 0.05);
      break;
    case "heart":
      ctx.beginPath();
      ctx.moveTo(0, s * 0.85);
      ctx.quadraticCurveTo(-s * 1.05, s * 0.05, -s * 0.62, -s * 0.55);
      ctx.quadraticCurveTo(-s * 0.25, -s, 0, -s * 0.45);
      ctx.quadraticCurveTo(s * 0.25, -s, s * 0.62, -s * 0.55);
      ctx.quadraticCurveTo(s * 1.05, s * 0.05, 0, s * 0.85);
      ctx.fill();
      break;
    case "star": case "halo": case "crown": case "phoenix":
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
        const r = i % 2 === 0 ? s : s * 0.45;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill();
      break;
    case "moon": case "rite":
      ctx.beginPath(); ctx.arc(0, 0, s * 0.85, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.38, 0, s * 0.68, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
      break;
    case "key":
      circle(-s * 0.35, -s * 0.35, s * 0.42, false);
      line(-s * 0.05, -s * 0.05, s * 0.8, s * 0.8);
      line(s * 0.45, s * 0.45, s * 0.85, s * 0.2);
      line(s * 0.68, s * 0.68, s, s * 0.45);
      break;
    case "flask": case "vial": case "bottle": case "bomb": case "cup": case "urn": case "egg":
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, -s); ctx.lineTo(s * 0.22, -s); ctx.lineTo(s * 0.3, -s * 0.35);
      ctx.quadraticCurveTo(s * 0.85, s * 0.25, s * 0.6, s * 0.8);
      ctx.quadraticCurveTo(s * 0.35, s, 0, s);
      ctx.quadraticCurveTo(-s * 0.35, s, -s * 0.6, s * 0.8);
      ctx.quadraticCurveTo(-s * 0.85, s * 0.25, -s * 0.3, -s * 0.35);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.45; ctx.fillStyle = "#fff";
      circle(-s * 0.25, s * 0.3, s * 0.14);
      break;
    case "hourglass":
      line(-s * 0.6, -s); line(s * 0.6, -s, -s * 0.6, -s);
      ctx.beginPath();
      ctx.moveTo(-s * 0.55, -s); ctx.lineTo(s * 0.55, -s); ctx.lineTo(-s * 0.55, s); ctx.lineTo(s * 0.55, s);
      ctx.closePath(); ctx.stroke();
      break;
    case "lantern": case "lamp":
      ctx.beginPath(); ctx.roundRect(-s * 0.55, -s * 0.6, s * 1.1, s * 1.45, s * 0.18); ctx.stroke();
      circle(0, s * 0.1, s * 0.34);
      line(0, -s * 0.6, 0, -s);
      break;
    case "book": case "scroll": case "map": case "cards":
      ctx.beginPath(); ctx.roundRect(-s * 0.7, -s * 0.85, s * 1.4, s * 1.7, s * 0.12); ctx.fill();
      ctx.globalAlpha = 0.45; ctx.strokeStyle = "#14100c";
      line(-s * 0.42, -s * 0.45, s * 0.42, -s * 0.45);
      line(-s * 0.42, -s * 0.05, s * 0.42, -s * 0.05);
      line(-s * 0.42, s * 0.35, s * 0.2, s * 0.35);
      break;
    case "mushroom": case "spore":
      ctx.beginPath();
      ctx.arc(0, s * 0.05, s * 0.95, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-s * 0.22, s * 0.05, s * 0.44, s * 0.85);
      ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.6;
      circle(-s * 0.4, -s * 0.4, s * 0.14); circle(s * 0.3, -s * 0.55, s * 0.11);
      break;
    case "feather": case "moth": case "bee":
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, s * 0.9);
      ctx.quadraticCurveTo(-s * 0.7, -s * 0.6, s * 0.75, -s * 0.95);
      ctx.quadraticCurveTo(s * 0.8, s * 0.45, -s * 0.6, s * 0.9);
      ctx.fill();
      ctx.globalAlpha = 0.5; ctx.strokeStyle = "#14100c";
      line(-s * 0.55, s * 0.85, s * 0.62, -s * 0.82);
      break;
    case "bolt": case "echo":
      ctx.beginPath();
      ctx.moveTo(s * 0.25, -s); ctx.lineTo(-s * 0.55, s * 0.15); ctx.lineTo(-s * 0.02, s * 0.15);
      ctx.lineTo(-s * 0.25, s); ctx.lineTo(s * 0.55, -s * 0.15); ctx.lineTo(s * 0.02, -s * 0.15);
      ctx.closePath(); ctx.fill();
      break;
    case "mask": case "veil": case "mist": case "smoke": case "ash":
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.9, s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#14100c";
      ctx.beginPath(); ctx.ellipse(-s * 0.36, -s * 0.08, s * 0.17, s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.36, -s * 0.08, s * 0.17, s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case "drum": case "note":
      circle(-s * 0.25, s * 0.45, s * 0.34);
      line(s * 0.08, s * 0.45, s * 0.08, -s * 0.8);
      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.8);
      ctx.quadraticCurveTo(s * 0.8, -s * 0.55, s * 0.55, s * 0.05);
      ctx.quadraticCurveTo(s * 0.35, -s * 0.3, s * 0.08, -s * 0.35);
      ctx.closePath(); ctx.fill();
      break;
    case "target": case "gauge": case "compass":
      circle(0, 0, s * 0.9, false);
      circle(0, 0, s * 0.55, false);
      circle(0, 0, s * 0.2);
      break;
    case "whale": case "fish": case "maw":
      ctx.beginPath();
      ctx.moveTo(-s, s * 0.15);
      ctx.quadraticCurveTo(-s * 0.2, -s * 0.85, s * 0.65, -s * 0.25);
      ctx.lineTo(s, -s * 0.75); ctx.lineTo(s * 0.9, s * 0.35);
      ctx.quadraticCurveTo(0, s * 0.85, -s, s * 0.15);
      ctx.fill();
      ctx.fillStyle = "#0d1b26"; circle(-s * 0.55, -s * 0.05, s * 0.1);
      break;
    default:
      // Generic rune diamond for the long tail of motifs.
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.7, 0);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#14100c"; circle(0, 0, s * 0.22);
      break;
  }
  ctx.restore();
}

const STATUS_ICON = {
  burn: "flame", chill: "snow", weak: "droop", vulnerable: "crack", frail: "web",
  poison: "drop", strength: "fist", dexterity: "feather", thorns: "thorn",
  regen: "leaf", ward: "shield", pyre: "flame", tide: "wave", insight: "eye",
  bramble: "bramble", ritual: "moon", shell: "shell",
};

function drawStatusRow(ctx, statuses, cx, y, alignCenter = true) {
  const entries = Object.entries(statuses || {}).filter(([, v]) => v);
  if (!entries.length) return;
  const w = entries.length * 44;
  let x = alignCenter ? cx - w / 2 : cx;
  for (const [key, value] of entries) {
    const def = STATUSES[key];
    if (!def) continue;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, 40, 24, 7);
    ctx.fillStyle = "rgba(10,6,6,0.78)";
    ctx.fill();
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    drawMotif(ctx, STATUS_ICON[key] || "star", x + 12, y + 12, 15, def.color);
    text(ctx, String(value), x + 29, y + 13, { size: 14, bold: true, color: "#f3e5c8" });
    x += 44;
  }
}

function healthBar(ctx, cx, y, w, hp, maxHp, block, color = "#c93b3b") {
  const x = cx - w / 2;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, 20, 9);
  ctx.fillStyle = "rgba(8,5,5,0.85)"; ctx.fill();
  ctx.strokeStyle = "rgba(232,220,200,0.55)"; ctx.lineWidth = 1.5; ctx.stroke();
  const frac = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  if (frac > 0) {
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, (w - 4) * frac, 16, 7);
    const g = ctx.createLinearGradient(x, y, x, y + 20);
    g.addColorStop(0, color); g.addColorStop(1, "#5e1414");
    ctx.fillStyle = g; ctx.fill();
  }
  ctx.restore();
  text(ctx, hp + " / " + maxHp, cx, y + 11, { size: 14, bold: true, color: "#fff" });
  if (block > 0) {
    const bx = x - 20;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx, y - 4); ctx.lineTo(bx + 15, y + 1); ctx.lineTo(bx + 15, y + 13);
    ctx.quadraticCurveTo(bx + 15, y + 22, bx, y + 27);
    ctx.quadraticCurveTo(bx - 15, y + 22, bx - 15, y + 13);
    ctx.lineTo(bx - 15, y + 1); ctx.closePath();
    ctx.fillStyle = "#3d6ea6"; ctx.fill();
    ctx.strokeStyle = "#b8d8ff"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
    text(ctx, String(block), bx, y + 12, { size: 14, bold: true, color: "#fff" });
  }
}

// ------------------------------------------------------------- characters
function shadow(ctx, cx, groundY, w) {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 6, w, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx, run, time, hurtFlash = 0) {
  const { x, y, w, h } = LAYOUT.player;
  const cx = x + w / 2, groundY = y + h;
  const bob = Math.sin(time * 2) * 3;
  const cls = run.cls;
  shadow(ctx, cx, groundY, 72);
  ctx.save();
  ctx.translate(cx, groundY + bob);
  if (hurtFlash > 0) ctx.translate((Math.random() - 0.5) * 6 * hurtFlash, 0);
  // Cloak / robe: layered bell-shaped silhouette.
  const robe = ctx.createLinearGradient(0, -210, 0, 0);
  robe.addColorStop(0, cls.color);
  robe.addColorStop(1, "#1c1210");
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(0, -208);
  ctx.quadraticCurveTo(52, -196, 58, -120);
  ctx.quadraticCurveTo(74, -40, 82, 0);
  ctx.quadraticCurveTo(40, -14, 0, 0);
  ctx.quadraticCurveTo(-40, -14, -82, 0);
  ctx.quadraticCurveTo(-74, -40, -58, -120);
  ctx.quadraticCurveTo(-52, -196, 0, -208);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 2; ctx.stroke();
  // Sash and trim.
  ctx.strokeStyle = cls.accent; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-44, -108); ctx.quadraticCurveTo(0, -92, 44, -108); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-66, -26); ctx.quadraticCurveTo(0, -10, 66, -26); ctx.stroke();
  // Hood and face in shadow with glowing eyes.
  ctx.fillStyle = "#241612";
  ctx.beginPath(); ctx.arc(0, -196, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = cls.accent; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#120b09";
  ctx.beginPath(); ctx.ellipse(0, -192, 21, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = cls.accent;
  ctx.beginPath(); ctx.arc(-8, -196, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -196, 3, 0, Math.PI * 2); ctx.fill();
  // Class implement in the raised hand.
  ctx.strokeStyle = "#e8dcc8"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(40, -140); ctx.quadraticCurveTo(78, -150, 88, -182); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -140); ctx.quadraticCurveTo(-70, -118, -76, -88); ctx.stroke();
  if (run.classId === "bellkeeper") {
    drawMotif(ctx, "bell", 94, -198, 52, "#ffd166");
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(time * 3);
    ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(94, -198, 40 + Math.sin(time * 3) * 5, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (run.classId === "oracle") {
    drawMotif(ctx, "wave", 94, -198, 52, "#9fe3ff");
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = "#b8ecff";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(70 + i * 12, -160 - Math.sin(time * 2.4 + i) * 8, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    drawMotif(ctx, "thorn", 94, -198, 52, "#a4d65e");
    ctx.strokeStyle = "#5e8a4a"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-76, -88);
    ctx.quadraticCurveTo(-96, -40, -70, -6);
    ctx.stroke();
  }
  ctx.restore();
}

const HUMANOID = new Set(["acolyte", "knight", "wraith", "shade", "cantor_foe", "revenant", "warden", "mother"]);
const BEAST = new Set(["hound", "rat", "eel", "fish", "kelp", "wyrm", "whale"]);
const WINGED = new Set(["imp", "moth", "gargoyle", "seraph", "cherub", "star"]);

function drawEnemy(ctx, run, enemy, rect, time, hovered) {
  const cx = rect.cx, groundY = rect.groundY;
  const s = rect.scale;
  const bob = Math.sin(time * 2.2 + enemy.uid) * 4;
  const shakeX = enemy.shake > 0.2 ? (Math.random() - 0.5) * enemy.shake : 0;
  shadow(ctx, cx, groundY, 66 * s);
  ctx.save();
  ctx.translate(cx + shakeX, groundY + bob);
  ctx.scale(s, s);
  if (enemy.dead) ctx.globalAlpha = 0.25;
  const color = enemy.color || enemy.def.color;
  const dark = "rgba(10,6,6,0.55)";
  const bodyGrad = ctx.createLinearGradient(0, -210, 0, 0);
  bodyGrad.addColorStop(0, color);
  bodyGrad.addColorStop(1, "#191008");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.5;

  if (enemy.def.shape === "bellboss" || enemy.def.shape === "golem") {
    // A walking bell / stone bulk.
    ctx.beginPath();
    ctx.moveTo(-72, 0);
    ctx.quadraticCurveTo(-66, -150, -30, -196);
    ctx.quadraticCurveTo(0, -222, 30, -196);
    ctx.quadraticCurveTo(66, -150, 72, 0);
    ctx.quadraticCurveTo(0, -20, -72, 0);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(-74, -34, 148, 16);
    drawMotif(ctx, "bell", 0, -120, 74, "rgba(255,240,210,0.85)");
    // Arms like clappers.
    ctx.strokeStyle = color; ctx.lineWidth = 15; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-62, -120); ctx.quadraticCurveTo(-104, -84, -98, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(62, -120); ctx.quadraticCurveTo(104, -84, 98, -34); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(-98, -28, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(98, -28, 17, 0, Math.PI * 2); ctx.fill();
  } else if (BEAST.has(enemy.def.shape)) {
    // Four-legged / serpentine bulk facing left toward the player.
    ctx.beginPath();
    ctx.ellipse(6, -78, 82, 52, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-74, -112, 38, 32, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Snout and teeth.
    ctx.beginPath();
    ctx.moveTo(-104, -104); ctx.lineTo(-132, -88); ctx.lineTo(-102, -78); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff6e0";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const tx = -124 + i * 10;
      ctx.moveTo(tx, -90); ctx.lineTo(tx + 4, -90); ctx.lineTo(tx + 2, -78); ctx.closePath(); ctx.fill();
    }
    // Legs / fins.
    ctx.strokeStyle = color; ctx.lineWidth = 13; ctx.lineCap = "round";
    for (const lx of [-46, -18, 38, 64]) {
      ctx.beginPath(); ctx.moveTo(lx, -42); ctx.lineTo(lx - 4, 0); ctx.stroke();
    }
    // Tail.
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(84, -92);
    ctx.quadraticCurveTo(128, -120 + Math.sin(time * 3 + enemy.uid) * 10, 122, -64);
    ctx.stroke();
    // Spines.
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      const sx = -40 + i * 26;
      ctx.beginPath();
      ctx.moveTo(sx, -122); ctx.lineTo(sx + 10, -152); ctx.lineTo(sx + 20, -120);
      ctx.closePath(); ctx.fill();
    }
  } else if (WINGED.has(enemy.def.shape)) {
    // Wings first, then a robed body.
    const flap = Math.sin(time * 5 + enemy.uid) * 14;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.82;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 18, -150);
      ctx.quadraticCurveTo(dir * 108, -208 - flap, dir * 122, -128 - flap);
      ctx.quadraticCurveTo(dir * 84, -148, dir * 92, -92);
      ctx.quadraticCurveTo(dir * 52, -118, dir * 30, -96);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(0, -196);
    ctx.quadraticCurveTo(44, -186, 50, -110);
    ctx.quadraticCurveTo(62, -40, 68, 0);
    ctx.quadraticCurveTo(0, -16, -68, 0);
    ctx.quadraticCurveTo(-62, -40, -50, -110);
    ctx.quadraticCurveTo(-44, -186, 0, -196);
    ctx.fill(); ctx.stroke();
    // Halo / horns.
    if (enemy.def.shape === "seraph" || enemy.def.shape === "cherub" || enemy.def.shape === "star") {
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, -222, 26, 8, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-18, -206); ctx.quadraticCurveTo(-34, -234, -46, -238); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -206); ctx.quadraticCurveTo(34, -234, 46, -238); ctx.stroke();
    }
  } else {
    // Humanoid / brute / choir: hooded robe, arms, implement.
    const bulk = enemy.def.shape === "brute" || enemy.def.shape === "warden" ? 1.28 : 1;
    ctx.scale(bulk, 1);
    ctx.beginPath();
    ctx.moveTo(0, -206);
    ctx.quadraticCurveTo(52, -194, 58, -118);
    ctx.quadraticCurveTo(72, -40, 80, 0);
    ctx.quadraticCurveTo(0, -16, -80, 0);
    ctx.quadraticCurveTo(-72, -40, -58, -118);
    ctx.quadraticCurveTo(-52, -194, 0, -206);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,240,210,0.5)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-46, -104); ctx.quadraticCurveTo(0, -90, 46, -104); ctx.stroke();
    // Arms reaching toward the player (left).
    ctx.strokeStyle = color; ctx.lineWidth = 14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-42, -142); ctx.quadraticCurveTo(-88, -128, -100, -92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(42, -142); ctx.quadraticCurveTo(76, -118, 84, -78); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(-102, -88, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(86, -74, 13, 0, Math.PI * 2); ctx.fill();
    if (enemy.def.shape === "knight" || enemy.def.shape === "warden") {
      // Shield and blade.
      ctx.fillStyle = "#4a4238";
      ctx.beginPath();
      ctx.moveTo(-118, -150); ctx.lineTo(-78, -138); ctx.lineTo(-78, -70);
      ctx.quadraticCurveTo(-98, -44, -118, -70); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#d8dde2"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(86, -74); ctx.lineTo(126, -146); ctx.stroke();
    }
    if (enemy.def.shape === "choir" || enemy.def.shape === "cantor_foe") {
      drawMotif(ctx, "note", 0, -128, 46, "rgba(255,240,210,0.9)");
    }
  }
  // Head + eyes (all shapes except the bell bulk, which has its motif).
  if (enemy.def.shape !== "bellboss" && enemy.def.shape !== "golem") {
    const headY = BEAST.has(enemy.def.shape) ? -118 : -196;
    const headX = BEAST.has(enemy.def.shape) ? -78 : 0;
    ctx.fillStyle = "#170f0c";
    ctx.beginPath(); ctx.ellipse(headX, headY, 24, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#ffdf6b";
    ctx.beginPath(); ctx.arc(headX - 9, headY - 3, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(headX + 9, headY - 3, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  if (enemy.flash > 0) {
    ctx.globalAlpha = enemy.flash * 0.45;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(0, -110, 78, 112, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (enemy.dead) return;
  // Name, HP bar, statuses, intent bubble.
  const topY = rect.y;
  text(ctx, enemy.name, cx, enemy.def.tier === "boss" ? topY - 8 : topY - 46, { size: enemy.def.tier === "boss" ? 24 : 18, bold: true, color: "#f3e5c8" });
  if (hovered) {
    ctx.save();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.roundRect(rect.x - 6, rect.y - 34, rect.w + 12, rect.h + 44, 16); ctx.stroke();
    ctx.restore();
  }
  healthBar(ctx, cx, groundY + 16, Math.min(210, rect.w), enemy.hp, enemy.maxHp, enemy.block);
  drawStatusRow(ctx, enemy.statuses, cx, groundY + 42);
  drawIntent(ctx, run, enemy, cx, Math.max(122, topY - 96), time);
}

function drawIntent(ctx, run, enemy, cx, cy, time) {
  const m = enemy.intent;
  if (!m || enemy.dead) return;
  const pulse = 1 + Math.sin(time * 3.4 + enemy.uid) * 0.05;
  const colors = { attack: "#ff5d4d", special: "#ff8a3d", defend: "#5ec8e6", buff: "#ffd166", debuff: "#c792ff", summon: "#8ee06a" };
  const color = colors[m.kind] || "#e8dcc8";
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  // Speech bubble with a tail.
  ctx.beginPath();
  ctx.roundRect(-52, -27, 104, 54, 16);
  ctx.fillStyle = "rgba(16,9,9,0.92)";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-9, 26); ctx.lineTo(0, 42); ctx.lineTo(11, 26);
  ctx.closePath();
  ctx.fillStyle = "rgba(16,9,9,0.92)";
  ctx.fill();
  ctx.stroke();
  const icon = m.kind === "attack" || m.kind === "special" ? "axe"
    : m.kind === "defend" ? "shield" : m.kind === "buff" ? "star"
    : m.kind === "debuff" ? "mask" : "moth";
  drawMotif(ctx, icon, -30, 0, 30, color);
  ctx.restore();
  text(ctx, intentText(run, run.combat, enemy), cx + 18, cy + 1,
    { size: 24, bold: true, color: "#fff" });
  text(ctx, m.label, cx, cy - 42, { size: 13, italic: true, color: "#d8c9a8" });
}

// -------------------------------------------------------------------- cards
const CLASS_COLORS = { bellkeeper: "#ff8a3d", oracle: "#4fc3e8", cantor: "#7bc96f", neutral: "#b8ab90" };

export function drawCard(ctx, cardId, upgraded, r, { hover = false, playable = true, selected = false, showFlavor = false, price = null, sold = false } = {}) {
  const def = CARD_BY_ID[cardId];
  if (!def) return;
  const s = cardStats(def, upgraded);
  const classColor = CLASS_COLORS[def.cls] || "#b8ab90";
  const rarityColor = RARITY_COLORS[def.rarity] || "#b8ab90";
  ctx.save();
  if (r.rot) {
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    ctx.rotate(r.rot);
    ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
  }
  if (!playable) ctx.globalAlpha = 0.62;
  // Body.
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 14);
  const body = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  body.addColorStop(0, "#2e2018");
  body.addColorStop(0.5, "#241812");
  body.addColorStop(1, "#180f0b");
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = selected ? "#ffffff" : hover ? "#ffd166" : rarityColor;
  ctx.lineWidth = selected || hover ? 4 : 3;
  ctx.stroke();
  // Playable glow.
  if (playable && hover) {
    ctx.shadowColor = classColor;
    ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14);
    ctx.strokeStyle = classColor; ctx.lineWidth = 2; ctx.stroke();
    ctx.shadowBlur = 0;
  }
  // Name banner.
  ctx.beginPath();
  ctx.roundRect(r.x + 6, r.y + 6, r.w - 12, 34, 9);
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fill();
  ctx.strokeStyle = classColor; ctx.lineWidth = 1.5; ctx.stroke();
  const nameSize = def.name.length > 18 ? 14 : def.name.length > 13 ? 16 : 18;
  text(ctx, def.name + (upgraded ? "+" : ""), r.x + r.w / 2 + 10, r.y + 24,
    { size: nameSize * (r.w / 190), bold: true, color: upgraded ? "#8ee06a" : "#f3e5c8" });
  // Art window with motif over a class-tinted scene.
  const artY = r.y + 46, artH = r.h * 0.34;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(r.x + 10, artY, r.w - 20, artH, 9); ctx.clip();
  const art = ctx.createLinearGradient(r.x, artY, r.x, artY + artH);
  art.addColorStop(0, classColor);
  art.addColorStop(1, "#140c09");
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = art;
  ctx.fillRect(r.x + 10, artY, r.w - 20, artH);
  ctx.globalAlpha = 1;
  // Little tower silhouette behind the motif.
  ctx.fillStyle = "rgba(10,6,6,0.55)";
  ctx.fillRect(r.x + r.w / 2 - 16, artY + 8, 32, artH);
  ctx.beginPath();
  ctx.moveTo(r.x + r.w / 2 - 24, artY + 14);
  ctx.lineTo(r.x + r.w / 2, artY - 6);
  ctx.lineTo(r.x + r.w / 2 + 24, artY + 14);
  ctx.closePath(); ctx.fill();
  // Deterministic sparkles seeded by the card id, so each card's art window
  // has its own small constellation behind the motif.
  ctx.fillStyle = "rgba(255,243,214,0.75)";
  let hash = 0;
  for (const ch of def.id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = 0; i < 9; i++) {
    hash = (Math.imul(hash, 1103515245) + 12345) >>> 0;
    const sx = r.x + 16 + (hash % Math.max(10, r.w - 32));
    hash = (Math.imul(hash, 1103515245) + 12345) >>> 0;
    const sy = artY + 8 + (hash % Math.max(10, artH - 16));
    ctx.globalAlpha = 0.3 + ((hash >> 8) % 50) / 100;
    ctx.beginPath(); ctx.arc(sx, sy, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawMotif(ctx, def.motif, r.x + r.w / 2, artY + artH / 2 + 4, Math.min(74, artH * 0.92), "#fff3d6");
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(r.x + 10, artY, r.w - 20, artH, 9);
  ctx.strokeStyle = "rgba(232,220,200,0.4)"; ctx.lineWidth = 1.5; ctx.stroke();
  // Type + rarity line.
  const typeY = artY + artH + 15;
  text(ctx, def.type.toUpperCase() + " · " + def.rarity.toUpperCase(), r.x + r.w / 2, typeY,
    { size: 11.5 * (r.w / 190) + 2, bold: true, color: rarityColor });
  // Rules text.
  const rules = describeCard(def, upgraded);
  const fontScale = r.w / 190;
  wrap(ctx, rules, r.x + r.w / 2, typeY + 20, r.w - 22, 17 * fontScale + 3,
    { size: 13.5 * fontScale + 2.5, color: "#efe3cb", maxLines: showFlavor ? 4 : 5 });
  if (showFlavor && r.h > 300) {
    wrap(ctx, "“" + def.flavor + "”", r.x + r.w / 2, r.y + r.h - 34, r.w - 24, 15,
      { size: 11.5, color: "#b9a888", italic: true, maxLines: 2 });
  }
  // Cost gem.
  const gx = r.x + 4, gy = r.y + 4, gr = 21 * (r.w / 190) + 5;
  ctx.save();
  const gem = ctx.createRadialGradient(gx - 5, gy - 6, 3, gx, gy, gr + 4);
  gem.addColorStop(0, "#ffe9a8");
  gem.addColorStop(0.55, "#ffb347");
  gem.addColorStop(1, "#b85c14");
  ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2);
  ctx.fillStyle = gem; ctx.fill();
  ctx.strokeStyle = "#fff3d6"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  text(ctx, String(s.cost), gx, gy + 1, { size: 24 * (r.w / 190) + 4, bold: true, color: "#2a1608" });
  if (price !== null) {
    text(ctx, sold ? "SOLD" : price + " Gold", r.x + r.w / 2, r.y + r.h + 16,
      { size: 17, bold: true, color: sold ? "#8a7a6a" : "#ffd166" });
  }
  if (sold) {
    ctx.fillStyle = "rgba(8,5,5,0.55)";
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------- HUD
function drawHud(ctx, state) {
  const run = state.run;
  if (!run) return;
  ctx.save();
  ctx.fillStyle = "rgba(12,7,7,0.88)";
  ctx.fillRect(0, 0, W, 56);
  ctx.strokeStyle = "rgba(255,209,102,0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(W, 56); ctx.stroke();
  ctx.restore();
  // Class + HP.
  drawMotif(ctx, run.classId === "oracle" ? "wave" : run.classId === "cantor" ? "thorn" : "bell",
    30, 28, 34, run.cls.color);
  text(ctx, run.cls.name, 56, 20, { size: 16, bold: true, align: "left", color: "#f3e5c8" });
  drawMotif(ctx, "heart", 64, 42, 17, "#ff5d73");
  text(ctx, run.hp + " / " + run.maxHp, 78, 43, { size: 16, bold: true, align: "left", color: run.hp <= run.maxHp * 0.3 ? "#ff8a7a" : "#fff" });
  // Gold.
  drawMotif(ctx, "coin", 228, 28, 30, "#ffd166");
  text(ctx, String(run.gold), 250, 29, { size: 19, bold: true, align: "left", color: "#ffd166" });
  // Act / floor.
  text(ctx, ACTS[run.act - 1].short, 640, 19, { size: 16, bold: true, color: "#f3e5c8" });
  text(ctx, "Floor " + Math.max(1, run.floor) + " · Seed " + run.seed + (run.ascension ? " · Ascension " + run.ascension : ""),
    640, 42, { size: 13, color: "#c9b18a" });
  // Deck count (clickable in main).
  const deck = deckSummary(run);
  drawMotif(ctx, "cards", 1010, 28, 30, "#e8dcc8");
  text(ctx, "Deck " + deck.total, 1032, 29, { size: 17, bold: true, align: "left", color: "#f3e5c8" });
  // Mute / help hints.
  text(ctx, state.muted ? "Muted (M)" : "Sound (M) · Help (H)", 1246, 29,
    { size: 13, align: "right", color: "#b9a888" });
  // Relic row under the bar.
  run.relics.slice(0, 16).forEach((id, i) => {
    const r = RELIC_BY_ID[id];
    if (!r) return;
    const x = 22 + i * 46, y = 66;
    ctx.save();
    ctx.beginPath(); ctx.arc(x + 17, y + 17, 19, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(16,10,9,0.88)"; ctx.fill();
    ctx.strokeStyle = RARITY_COLORS[r.rarity] || "#b8ab90"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    drawMotif(ctx, r.icon, x + 17, y + 17, 26, "#f3e5c8");
  });
  if (state.hoverRelic >= 0 && run.relics[state.hoverRelic]) {
    const r = RELIC_BY_ID[run.relics[state.hoverRelic]];
    const tx = Math.min(22 + state.hoverRelic * 46, 960);
    panel(ctx, tx, 112, 300, 96, { fill: "rgba(18,11,10,0.95)", stroke: RARITY_COLORS[r.rarity] });
    text(ctx, r.name, tx + 150, 134, { size: 16, bold: true, color: "#ffd166" });
    wrap(ctx, r.desc, tx + 150, 156, 272, 16, { size: 13, color: "#efe3cb", maxLines: 2 });
    wrap(ctx, "“" + r.flavor + "”", tx + 150, 188, 272, 15,
      { size: 12, italic: true, color: "#b9a888", maxLines: 1 });
  }
  if (run.relics.length > 16) {
    text(ctx, "+" + (run.relics.length - 16), 22 + 16 * 46 + 16, 84, { size: 15, bold: true, color: "#ffd166" });
  }
}

function drawPotions(ctx, state) {
  const run = state.run;
  run.potions.forEach((potionId, i) => {
    const r = LAYOUT.potionSlot(i);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = "rgba(16,10,9,0.88)"; ctx.fill();
    ctx.strokeStyle = state.hoverPotion === i ? "#ffd166" : "rgba(232,220,200,0.45)";
    ctx.lineWidth = state.hoverPotion === i ? 3 : 1.5;
    ctx.stroke();
    ctx.restore();
    if (potionId) {
      const p = POTION_BY_ID[potionId];
      drawMotif(ctx, p.icon, r.x + r.w / 2, r.y + r.h / 2, 34,
        p.rarity === "rare" ? "#ffd166" : p.rarity === "uncommon" ? "#5ec8e6" : "#e8dcc8");
    } else {
      text(ctx, "·", r.x + r.w / 2, r.y + r.h / 2, { size: 22, color: "#6a5a4a" });
    }
  });
  if (state.hoverPotion >= 0 && run.potions[state.hoverPotion]) {
    const p = POTION_BY_ID[run.potions[state.hoverPotion]];
    const r = LAYOUT.potionSlot(state.hoverPotion);
    panel(ctx, Math.min(r.x - 90, 980), r.y + 56, 270, 92);
    text(ctx, p.name, Math.min(r.x - 90, 980) + 135, r.y + 78, { size: 16, bold: true, color: "#ffd166" });
    wrap(ctx, p.desc + " (click to use)", Math.min(r.x - 90, 980) + 135, r.y + 102, 248, 16,
      { size: 13, color: "#efe3cb", maxLines: 2 });
  }
}

function drawPile(ctx, r, count, label, color) {
  ctx.save();
  for (let i = 2; i >= 0; i--) {
    ctx.beginPath();
    ctx.roundRect(r.x + i * 3, r.y - i * 3, r.w, r.h, 9);
    ctx.fillStyle = i === 0 ? "#2e2018" : "#1c130e";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
  drawMotif(ctx, "bell", r.x + r.w / 2 + 3, r.y + 34, 40, color);
  text(ctx, String(count), r.x + r.w / 2 + 3, r.y + 74, { size: 24, bold: true, color: "#fff" });
  text(ctx, label, r.x + r.w / 2 + 3, r.y + r.h + 16, { size: 14, bold: true, color: "#e8dcc8" });
}

// ------------------------------------------------------------ combat screen
function drawCombat(ctx, state) {
  const run = state.run;
  const combat = run.combat;
  if (!combat) return;
  const time = state.time;
  drawBackdrop(ctx, run.act, time);
  drawHud(ctx, state);
  drawPotions(ctx, state);
  // Player + player status/HP.
  drawPlayer(ctx, run, time, state.playerFlash || 0);
  healthBar(ctx, 232, 534, 182, run.hp, run.maxHp, combat.playerBlock, "#4f9a6a");
  drawStatusRow(ctx, combat.statuses, 232, 560);
  text(ctx, run.cls.name, LAYOUT.player.x + LAYOUT.player.w / 2, 252, { size: 18, bold: true, color: "#f3e5c8" });
  // Enemies.
  const rects = enemyRects(combat);
  for (const enemy of combat.enemies) {
    drawEnemy(ctx, run, enemy, rects.get(enemy.uid), time, state.hoverEnemy === enemy.uid);
  }
  // Targeting line from selected card to hovered enemy.
  if (state.selectedCard >= 0 && state.hoverEnemy) {
    const er = rects.get(state.hoverEnemy);
    const hand = handCardRects(combat.hand.length, state.hoverCard);
    const cr = hand[state.selectedCard];
    if (er && cr) {
      ctx.save();
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.moveTo(cr.x + cr.w / 2, cr.y);
      ctx.quadraticCurveTo(640, 300, er.cx, er.y + er.h / 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Energy orb: big, unmissable.
  const orb = LAYOUT.energyOrb;
  ctx.save();
  const pulse = 1 + Math.sin(time * 3) * 0.03;
  ctx.translate(orb.x, orb.y);
  ctx.scale(pulse, pulse);
  const og = ctx.createRadialGradient(-14, -16, 8, 0, 0, orb.r + 6);
  og.addColorStop(0, "#fff3d6");
  og.addColorStop(0.45, "#ffb347");
  og.addColorStop(1, "#9a4a10");
  ctx.beginPath(); ctx.arc(0, 0, orb.r, 0, Math.PI * 2);
  ctx.fillStyle = og; ctx.fill();
  ctx.strokeStyle = "#fff3d6"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, orb.r - 9, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(90,42,18,0.65)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  text(ctx, combat.energy + "/" + combat.maxEnergy, orb.x, orb.y + 2,
    { size: 36, bold: true, color: "#2a1608" });
  text(ctx, "ENERGY", orb.x, orb.y + orb.r + 16, { size: 13, bold: true, color: "#ffd166" });
  // Piles.
  drawPile(ctx, LAYOUT.drawPile, combat.drawPile.length, "Draw pile", "#5ec8e6");
  drawPile(ctx, LAYOUT.discardPile, combat.discardPile.length, "Discard", "#c9a86a");
  if (combat.exhaustPile.length) {
    text(ctx, "Exhausted: " + combat.exhaustPile.length, 1208, 436, { size: 13, color: "#b9a888" });
  }
  // Hand of cards, fanned.
  const handRects = handCardRects(combat.hand.length, state.hoverCard);
  combat.hand.forEach((card, i) => {
    if (i === state.hoverCard) return; // drawn last, on top
    const def = CARD_BY_ID[card.id];
    drawCard(ctx, card.id, card.up, handRects[i], {
      playable: cardStats(def, card.up).cost <= combat.energy,
      selected: i === state.selectedCard,
    });
    text(ctx, String(i + 1), handRects[i].x + handRects[i].w - 14, handRects[i].y + handRects[i].h - 14,
      { size: 13, bold: true, color: "rgba(243,229,200,0.75)" });
  });
  if (state.hoverCard >= 0 && combat.hand[state.hoverCard]) {
    const i = state.hoverCard;
    const card = combat.hand[i];
    const def = CARD_BY_ID[card.id];
    drawCard(ctx, card.id, card.up, handRects[i], {
      hover: true, showFlavor: true,
      playable: cardStats(def, card.up).cost <= combat.energy,
      selected: i === state.selectedCard,
    });
  }
  // End turn + turn banner.
  button(ctx, LAYOUT.endTurn, "End Turn", {
    hover: state.hoverButton === "endTurn", sub: "press E",
  });
  text(ctx, "Turn " + combat.turn + (combat.kind === "boss" ? " · BOSS" : combat.kind === "elite" ? " · ELITE" : ""),
    640, 128, { size: 17, bold: true, color: "rgba(243,229,200,0.9)" });
  if (state.selectedCard >= 0) {
    text(ctx, "Choose a target — click an enemy (Esc to cancel)", 640, 156,
      { size: 16, bold: true, color: "#ffd166" });
  }
  drawFloaters(ctx, state, rects);
  drawCombatLog(ctx, combat);
  // Enemy inspection tooltip: who they are and what they can do.
  if (state.hoverEnemy) {
    const enemy = combat.enemies.find((e) => e.uid === state.hoverEnemy);
    const er = rects.get(state.hoverEnemy);
    if (enemy && er && !enemy.dead) {
      const tw = 300, th = 132;
      const tx = Math.max(16, Math.min(er.cx - tw / 2, W - tw - 16));
      const ty = Math.max(120, er.y - th - 64);
      panel(ctx, tx, ty, tw, th, { fill: "rgba(18,11,10,0.95)", stroke: "#8a5f3a" });
      text(ctx, enemy.name, tx + tw / 2, ty + 22, { size: 17, bold: true, color: "#ffd166" });
      wrap(ctx, enemy.def.flavor, tx + tw / 2, ty + 46, tw - 28, 17,
        { size: 13, italic: true, color: "#d8c9a8", maxLines: 2 });
      const moves = (enemy.phase >= 2 && enemy.def.phase2 ? enemy.def.phase2.moves : enemy.def.moves)
        .map((m) => m.label).join(" · ");
      wrap(ctx, "Moves: " + moves, tx + tw / 2, ty + 92, tw - 28, 16,
        { size: 12.5, color: "#efe3cb", maxLines: 2 });
    }
  }
}

function drawFloaters(ctx, state, enemyRectMap) {
  const combat = state.run.combat;
  if (!combat) return;
  for (const f of combat.floaters) {
    let x = LAYOUT.player.x + LAYOUT.player.w / 2, y = 300;
    if (f.targetUid !== "player") {
      const r = enemyRectMap.get(f.targetUid);
      if (r) { x = r.cx; y = r.y + 60; }
    }
    const rise = f.t * 46;
    const alpha = Math.max(0, 1 - f.t / 1.15);
    const colors = { dmg: "#ffd166", hurt: "#ff7a6a", block: "#9fc7ff", heal: "#8ee06a", kill: "#fff3d6" };
    text(ctx, f.text, x, y - rise, {
      size: f.kind === "kill" ? 30 : 25, bold: true,
      color: colors[f.kind] || "#fff", alpha,
    });
  }
}

function drawCombatLog(ctx, combat) {
  const lines = combat.log.slice(-3);
  lines.forEach((line, i) => {
    text(ctx, line, 24, 126 + i * 18, { size: 13, italic: true, align: "left", color: "rgba(216,201,168,0.9)" });
  });
}

// ---------------------------------------------------------------- map screen
const NODE_STYLE = {
  battle: { icon: "axe", color: "#ff8a6a", label: "Battle" },
  elite: { icon: "star", color: "#ffd166", label: "Elite" },
  event: { icon: "eye", color: "#c792ff", label: "Event" },
  shop: { icon: "coin", color: "#ffe9a8", label: "Shop" },
  rest: { icon: "flame", color: "#8ee06a", label: "Rest" },
  treasure: { icon: "key", color: "#5ec8e6", label: "Treasure" },
  boss: { icon: "bell", color: "#ff5d4d", label: "BOSS" },
};

function drawMap(ctx, state) {
  const run = state.run;
  const time = state.time;
  drawBackdrop(ctx, run.act, time, 0.35);
  drawHud(ctx, state);
  drawPotions(ctx, state);
  text(ctx, ACTS[run.act - 1].name, 640, 88, { size: 30, bold: true, color: "#f3e5c8" });
  text(ctx, ACTS[run.act - 1].subtitle, 640, 116, { size: 15, italic: true, color: "#c9b18a" });
  const available = new Set(state.availableNodeIds || []);
  const pathSet = new Set(run.path);
  // Edges first.
  for (const row of run.map.rows) {
    for (const node of row) {
      const a = mapNodePos(node);
      for (const edgeId of node.edges) {
        const target = run.map.nodes[edgeId];
        const b = mapNodePos(target);
        const onPath = pathSet.has(node.id) && pathSet.has(edgeId);
        const isNext = available.has(edgeId) && (run.nodeId === node.id || !run.nodeId);
        ctx.save();
        ctx.strokeStyle = onPath ? "#ffd166" : isNext ? "rgba(255,209,102,0.75)" : "rgba(216,201,168,0.28)";
        ctx.lineWidth = onPath ? 4 : isNext ? 3 : 2;
        ctx.setLineDash(onPath || isNext ? [] : [5, 7]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 8, b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  // Nodes.
  for (const row of run.map.rows) {
    for (const node of row) {
      const p = mapNodePos(node);
      const style = NODE_STYLE[node.type];
      const isAvailable = available.has(node.id);
      const isCurrent = run.nodeId === node.id;
      const isHover = state.hoverNode === node.id;
      const r = node.type === "boss" ? 34 : isAvailable ? 24 + Math.sin(time * 4) * 2 : 21;
      ctx.save();
      if (isAvailable || isHover) {
        ctx.shadowColor = style.color;
        ctx.shadowBlur = 18;
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = node.visited ? "#4a3420" : isAvailable ? "#33200f" : "rgba(24,16,13,0.92)";
      ctx.fill();
      ctx.strokeStyle = isCurrent ? "#ffffff" : style.color;
      ctx.lineWidth = isCurrent || isHover ? 4 : 2.5;
      ctx.stroke();
      ctx.restore();
      drawMotif(ctx, style.icon, p.x, p.y, node.type === "boss" ? 42 : 28,
        node.visited && !isCurrent ? "#a88f6a" : style.color);
      if (isAvailable || node.type === "boss" || isHover) {
        text(ctx, style.label, p.x, p.y + r + 13, { size: 13, bold: true, color: "#f3e5c8" });
      }
      if (isCurrent) {
        text(ctx, "YOU", p.x, p.y - r - 13, { size: 13, bold: true, color: "#ffffff" });
        drawMotif(ctx, "bell", p.x, p.y - r - 34, 22, "#ffd166");
      }
    }
  }
  // Legend + run summary panel.
  panel(ctx, 26, 470, 176, 228, { fill: "rgba(16,10,9,0.9)" });
  text(ctx, "Rooms", 114, 492, { size: 17, bold: true, color: "#ffd166" });
  Object.entries(NODE_STYLE).forEach(([type, style], i) => {
    const y = 522 + i * 25;
    drawMotif(ctx, style.icon, 52, y, 20, style.color);
    text(ctx, style.label, 72, y + 1, { size: 14, align: "left", color: "#e8dcc8" });
  });
  const deck = deckSummary(run);
  panel(ctx, 1078, 470, 176, 228, { fill: "rgba(16,10,9,0.9)" });
  text(ctx, "Your Climb", 1166, 492, { size: 17, bold: true, color: "#ffd166" });
  const lines = [
    "HP " + run.hp + " / " + run.maxHp,
    "Gold " + run.gold,
    "Deck " + deck.total + " cards",
    deck.attack + " atk · " + deck.skill + " skill",
    deck.power + " power · " + deck.upgraded + " upgraded",
    "Relics " + run.relics.length,
    "Elites slain " + run.stats.elites,
  ];
  lines.forEach((line, i) => text(ctx, line, 1166, 524 + i * 24, { size: 14.5, color: "#e8dcc8" }));
  const hoveredNode = state.hoverNode ? run.map.nodes[state.hoverNode] : null;
  const roomDesc = {
    battle: "Battle — fight for gold and a card reward.",
    elite: "Elite — a harder fight for a relic.",
    event: "Event — a strange room with a choice.",
    shop: "Shop — cards, relics, potions, card removal.",
    rest: "Rest — heal, or upgrade a card.",
    treasure: "Treasure — gold and a relic, unguarded.",
    boss: "BOSS — defeat it to climb to the next act.",
  };
  text(ctx, hoveredNode ? roomDesc[hoveredNode.type] : "Click a glowing node, or use arrows + Enter.",
    640, 706, { size: 14, bold: !!hoveredNode, italic: !hoveredNode, color: hoveredNode ? "#ffd166" : "#d8c9a8" });
}

// ------------------------------------------------------------- reward screen
function drawReward(ctx, state) {
  const run = state.run;
  if (run.combat) {
    drawCombat(ctx, { ...state, hoverCard: -1, selectedCard: -1 });
    ctx.fillStyle = "rgba(5,3,4,0.62)";
    ctx.fillRect(0, 0, W, H);
  } else {
    drawBackdrop(ctx, run.act, state.time, 0.55);
  }
  drawHud(ctx, state);
  const reward = run.reward;
  if (!reward) return;
  const title = reward.kind === "boss" ? "Boss Defeated!" : reward.kind === "elite" ? "Elite Defeated!" : "Victory!";
  text(ctx, title, 640, 104, { size: 40, bold: true, color: "#ffd166" });
  const gained = ["+" + reward.gold + " Gold"];
  if (reward.relicId) gained.push("Relic: " + RELIC_BY_ID[reward.relicId].name);
  if (reward.potionId) gained.push("Potion: " + POTION_BY_ID[reward.potionId].name);
  text(ctx, gained.join("    ·    "), 640, 142, { size: 19, bold: true, color: "#f3e5c8" });
  if (reward.relicId) {
    const r = RELIC_BY_ID[reward.relicId];
    drawMotif(ctx, r.icon, 640 - ctx.measureText(r.desc).width / 2 - 30, 168, 26, RARITY_COLORS[r.rarity]);
    text(ctx, r.desc, 640, 169, { size: 14, italic: true, color: "#c9b18a" });
  }
  text(ctx, "Choose a card to add to your deck", 640, 194, { size: 17, color: "#e8dcc8" });
  reward.choices.forEach((cardId, i) => {
    const r = LAYOUT.rewardCard(i);
    const lift = state.hoverReward === i ? -12 : 0;
    drawCard(ctx, cardId, false, { ...r, y: r.y + lift }, {
      hover: state.hoverReward === i, showFlavor: true,
    });
    text(ctx, String(i + 1), r.x + r.w / 2, r.y + r.h + 20, { size: 15, bold: true, color: "#b9a888" });
  });
  button(ctx, LAYOUT.skipReward, "Skip Card", { hover: state.hoverButton === "skip" });
}

// --------------------------------------------------------------- shop screen
function drawShop(ctx, state) {
  const run = state.run;
  drawBackdrop(ctx, run.act, state.time, 0.45);
  drawHud(ctx, state);
  drawPotions(ctx, state);
  const shop = run.shop;
  if (!shop) return;
  text(ctx, "The Ash Market", 640, 92, { size: 34, bold: true, color: "#ffd166" });
  text(ctx, "“Everything must go. The tower insists.”  ·  You have " + run.gold + " Gold",
    640, 120, { size: 15, italic: true, color: "#d8c9a8" });
  shop.cards.forEach((item, i) => {
    drawCard(ctx, item.cardId, false, LAYOUT.shopCard(i), {
      hover: state.hoverShop === "card" + i, price: item.price, sold: item.sold,
      playable: run.gold >= item.price,
    });
  });
  // Card removal service.
  const rr = LAYOUT.shopRemove;
  panel(ctx, rr.x, rr.y, rr.w, rr.h, { stroke: state.hoverShop === "remove" ? "#ffd166" : "#6a4a33" });
  drawMotif(ctx, "knife", rr.x + rr.w / 2, rr.y + 52, 54, "#ff8a6a");
  text(ctx, "Card Removal", rr.x + rr.w / 2, rr.y + 100, { size: 19, bold: true, color: "#f3e5c8" });
  wrap(ctx, "The peddler will un-remember one card from your deck, permanently.",
    rr.x + rr.w / 2, rr.y + 128, rr.w - 24, 18, { size: 13.5, color: "#d8c9a8", maxLines: 4 });
  text(ctx, shop.removePrice + " Gold", rr.x + rr.w / 2, rr.y + rr.h - 26,
    { size: 18, bold: true, color: run.gold >= shop.removePrice ? "#ffd166" : "#8a7a6a" });
  // Relics and potions shelves.
  text(ctx, "Relics", 70, 424, { size: 17, bold: true, align: "left", color: "#ffd166" });
  shop.relics.forEach((item, i) => {
    const r = LAYOUT.shopRelic(i);
    const relic = RELIC_BY_ID[item.relicId];
    panel(ctx, r.x, r.y, r.w, r.h, { stroke: state.hoverShop === "relic" + i ? "#ffd166" : RARITY_COLORS[relic.rarity] });
    drawMotif(ctx, relic.icon, r.x + 34, r.y + 36, 42, RARITY_COLORS[relic.rarity]);
    wrap(ctx, relic.name, r.x + 104, r.y + 24, 132, 17, { size: 15, color: "#f3e5c8", maxLines: 2 });
    wrap(ctx, relic.desc, r.x + r.w / 2, r.y + 66, r.w - 18, 15, { size: 12, color: "#c9b18a", maxLines: 2 });
    text(ctx, item.sold ? "SOLD" : item.price + " Gold", r.x + r.w / 2, r.y + r.h - 13,
      { size: 15, bold: true, color: item.sold ? "#8a7a6a" : "#ffd166" });
  });
  text(ctx, "Potions", 680, 424, { size: 17, bold: true, align: "left", color: "#ffd166" });
  shop.potions.forEach((item, i) => {
    const r = LAYOUT.shopPotion(i);
    const potion = POTION_BY_ID[item.potionId];
    panel(ctx, r.x, r.y, r.w, r.h, { stroke: state.hoverShop === "potion" + i ? "#ffd166" : "#6a4a33" });
    drawMotif(ctx, potion.icon, r.x + r.w / 2, r.y + 30, 40, "#9fe3ff");
    wrap(ctx, potion.name, r.x + r.w / 2, r.y + 58, r.w - 14, 15, { size: 13.5, color: "#f3e5c8", maxLines: 2 });
    text(ctx, item.sold ? "SOLD" : item.price + " Gold", r.x + r.w / 2, r.y + r.h - 13,
      { size: 15, bold: true, color: item.sold ? "#8a7a6a" : "#ffd166" });
  });
  // The peddler herself, behind her shelves at the right edge.
  ctx.save();
  ctx.translate(116, 700);
  ctx.scale(0.52, 0.52);
  ctx.translate(-(LAYOUT.player.x + LAYOUT.player.w / 2), -(LAYOUT.player.y + LAYOUT.player.h));
  drawPlayer(ctx, { classId: "oracle", cls: { ...CLASSES[1], color: "#b85c8a", accent: "#ffd166" } }, state.time);
  ctx.restore();
  text(ctx, "the peddler", 116, 710, { size: 12, italic: true, color: "#c9b18a" });
  button(ctx, LAYOUT.leaveBtn, "Leave Shop", { hover: state.hoverButton === "leave" });
  if (state.message) {
    text(ctx, state.message, 640, 580, { size: 16, bold: true, color: "#ff9a7a" });
  }
}

// --------------------------------------------------------------- rest screen
function drawRest(ctx, state) {
  const run = state.run;
  drawBackdrop(ctx, run.act, state.time, 0.3);
  drawHud(ctx, state);
  drawPotions(ctx, state);
  text(ctx, "Rest Site", 640, 100, { size: 38, bold: true, color: "#ffd166" });
  text(ctx, "A brazier, a bedroll, and a moment the tower is not trying to kill you.",
    640, 134, { size: 16, italic: true, color: "#d8c9a8" });
  // Campfire.
  const fx = 640, fy = 420;
  ctx.save();
  ctx.fillStyle = "#3a2415";
  for (const a of [-0.5, 0, 0.5]) {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(a);
    ctx.fillRect(-70, -8, 140, 16); ctx.restore();
  }
  ctx.restore();
  const flick = 1 + Math.sin(state.time * 7) * 0.08;
  ctx.save();
  ctx.translate(fx, fy - 56);
  ctx.scale(flick, flick * (1 + Math.sin(state.time * 9) * 0.06));
  drawMotif(ctx, "flame", 0, 0, 130, "#ff8a3d");
  ctx.restore();
  drawPlayer(ctx, run, state.time);
  if (state.restMode === "upgrade") {
    text(ctx, "Choose a card to upgrade (Esc to go back)", 640, 168, { size: 19, bold: true, color: "#f3e5c8" });
    drawDeckGrid(ctx, state, { y: 196, selectable: true });
    return;
  }
  const healAmt = Math.round(run.maxHp * 0.3);
  button(ctx, LAYOUT.restHeal, "Rest", {
    hover: state.hoverButton === "restHeal",
    sub: "Heal " + healAmt + " HP (" + run.hp + " → " + Math.min(run.maxHp, run.hp + healAmt) + ")",
  });
  button(ctx, LAYOUT.restUpgradeBtn, "Smith", {
    hover: state.hoverButton === "restUpgrade",
    sub: "Upgrade a card in your deck",
  });
}

export function deckGridRects(count, y = 196) {
  const cols = count <= 10 ? 5 : count <= 18 ? 6 : count <= 28 ? 7 : 8;
  const rows = Math.ceil(count / cols);
  const cardW = Math.min(168, (1180 / cols) - 14);
  const cardH = Math.min(236, (452 / Math.max(1, rows)) - 12);
  const totalW = cols * (cardW + 14) - 14;
  const startX = 640 - totalW / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: startX + (i % cols) * (cardW + 14),
    y: y + Math.floor(i / cols) * (cardH + 12),
    w: cardW, h: cardH,
  }));
}

function drawDeckGrid(ctx, state, { y = 196, selectable = false } = {}) {
  const run = state.run;
  const rects = deckGridRects(run.deck.length, y);
  run.deck.forEach((card, i) => {
    drawCard(ctx, card.id, card.up, rects[i], {
      hover: selectable && state.hoverDeck === i && !card.up,
      playable: !selectable || !card.up,
    });
  });
  return rects;
}

// -------------------------------------------------------------- event screen
function drawEvent(ctx, state) {
  const run = state.run;
  drawBackdrop(ctx, run.act, state.time, 0.4);
  drawHud(ctx, state);
  drawPotions(ctx, state);
  const ev = run.event;
  if (!ev) return;
  panel(ctx, 240, 120, 800, 250, { fill: "rgba(20,12,16,0.94)" });
  const motifByKeyword = [
    ["bell", "bell"], ["furnace", "flame"], ["drowned", "wave"], ["cistern", "wave"],
    ["thorn", "thorn"], ["garden", "leaf"], ["market", "coin"], ["merchant", "coin"],
    ["mirror", "eye"], ["frozen", "snow"], ["moth", "moth"], ["grave", "bell"],
    ["library", "book"], ["chapel", "note"], ["door", "key"], ["statue", "eye"],
    ["well", "drop"], ["choir", "note"], ["lantern", "lantern"], ["tomb", "bell"],
    ["orchard", "leaf"], ["cathedral", "bell"], ["pool", "wave"], ["cache", "key"],
  ];
  const titleLower = ev.def.title.toLowerCase();
  const found = motifByKeyword.find(([word]) => titleLower.includes(word));
  const eventMotif = found ? found[1] : "eye";
  ctx.save();
  ctx.globalAlpha = 0.16;
  drawMotif(ctx, eventMotif, 360, 245, 190, "#c792ff");
  drawMotif(ctx, eventMotif, 920, 245, 190, "#c792ff");
  ctx.restore();
  drawMotif(ctx, eventMotif, 640, 168, 46, "#c792ff");
  text(ctx, ev.def.title, 640, 212, { size: 32, bold: true, color: "#ffd166" });
  wrap(ctx, ev.def.body, 640, 252, 720, 24, { size: 17, color: "#efe3cb", maxLines: 4 });
  if (!ev.resolved) {
    ev.def.choices.forEach((choice, i) => {
      const r = LAYOUT.eventChoice(i);
      button(ctx, r, choice.label, {
        hover: state.hoverButton === "choice" + i, sub: choice.detail,
      });
    });
  } else {
    panel(ctx, 290, 396, 700, 150, { fill: "rgba(20,14,10,0.94)" });
    wrap(ctx, ev.resultText, 640, 428, 640, 23, { size: 16.5, italic: true, color: "#efe3cb", maxLines: 3 });
    (ev.gained || []).forEach((line, i) => {
      text(ctx, line, 640, 492 + i * 22, { size: 16, bold: true, color: "#8ee06a" });
    });
    button(ctx, LAYOUT.continueBtn, "Continue", { hover: state.hoverButton === "continue" });
  }
}

// ----------------------------------------------------------- treasure screen
function drawTreasure(ctx, state) {
  const run = state.run;
  drawBackdrop(ctx, run.act, state.time, 0.35);
  drawHud(ctx, state);
  drawPotions(ctx, state);
  const t = run.treasure;
  text(ctx, "Treasure Room", 640, 110, { size: 38, bold: true, color: "#ffd166" });
  // Chest.
  const cx = 640, cy = 400;
  ctx.save();
  ctx.translate(cx, cy);
  const glow = ctx.createRadialGradient(0, -30, 20, 0, -30, 240);
  glow.addColorStop(0, "rgba(255,209,102,0.4)");
  glow.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-260, -280, 520, 420);
  ctx.fillStyle = "#4a2c14";
  ctx.beginPath(); ctx.roundRect(-150, -60, 300, 150, 12); ctx.fill();
  ctx.strokeStyle = "#8a5f3a"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = t && t.opened ? "#5e3a1a" : "#6a421e";
  ctx.save();
  if (t && t.opened) { ctx.translate(-150, -60); ctx.rotate(-0.5); ctx.translate(150, 60); }
  ctx.beginPath();
  ctx.moveTo(-150, -60);
  ctx.quadraticCurveTo(0, -170, 150, -60);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-158, -68, 316, 18);
  ctx.beginPath(); ctx.roundRect(-26, -78, 52, 64, 8); ctx.fill();
  ctx.fillStyle = "#7a5410";
  ctx.beginPath(); ctx.arc(0, -52, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-4, -52, 8, 22);
  if (t && t.opened) {
    for (let i = 0; i < 14; i++) {
      const gx = -120 + (i * 53) % 240;
      const gy = -84 - Math.abs(Math.sin(i * 2.3)) * 26;
      drawMotif(ctx, "coin", gx, gy, 26, "#ffd166");
    }
  }
  ctx.restore();
  if (t && !t.opened) {
    text(ctx, "A strongbox of the old keepers, sealed with bell-bronze.", 640, 160,
      { size: 16, italic: true, color: "#d8c9a8" });
    button(ctx, LAYOUT.treasureBtn, "Open the Chest", { hover: state.hoverButton === "treasure" });
  } else if (t) {
    const lines = ["+" + t.gold + " Gold"];
    if (t.relicId) lines.push("Relic: " + RELIC_BY_ID[t.relicId].name + " — " + RELIC_BY_ID[t.relicId].desc);
    lines.forEach((line, i) => text(ctx, line, 640, 168 + i * 28, { size: 19, bold: true, color: "#f3e5c8" }));
    button(ctx, LAYOUT.continueBtn, "Continue", { hover: state.hoverButton === "continue" });
  }
}

// ------------------------------------------------------- title / class pick
function drawTitle(ctx, state) {
  drawBackdrop(ctx, 1, state.time, 0.15);
  // The great bell, centre stage.
  const sway = Math.sin(state.time * 0.8) * 0.045;
  ctx.save();
  ctx.translate(640, 40);
  ctx.rotate(sway);
  ctx.strokeStyle = "#6a4a33"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 66); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(640, 196);
  ctx.rotate(sway);
  drawMotif(ctx, "bell", 0, 0, 210, "#e8b45c");
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.16 + 0.06 * Math.sin(state.time * 2);
  ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 3;
  for (const r of [150, 205, 262]) {
    ctx.beginPath(); ctx.arc(640, 196, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  text(ctx, "EMBERFALL", 640, 344, { size: 76, bold: true, color: "#f3e5c8" });
  text(ctx, "Ashes of the Ninth Bell", 640, 388, { size: 27, italic: true, color: "#ffb347" });
  text(ctx, "A roguelike deckbuilder — climb the burning tower, ring the ninth bell, or join the ash.",
    640, 414, { size: 15.5, color: "#d8c9a8" });
  const labels = [
    ["New Run", "choose your keeper"],
    ["Daily Seed", state.dailySeedLabel || "today's shared tower"],
    ["How to Play", "controls & rules · C for the codex"],
  ];
  if (state.hasSave) labels.splice(1, 0, ["Continue Run", state.saveLabel || "resume your climb"]);
  labels.forEach(([label, sub], i) => {
    button(ctx, LAYOUT.menuButton(i), label, { hover: state.hoverButton === "menu" + i, sub });
  });
  // The three keepers stand at the foot of the tower, waiting to be chosen.
  [CLASSES[0], CLASSES[2]].forEach((cls, i) => {
    ctx.save();
    const cx = i === 0 ? 140 : 1140;
    ctx.translate(cx, 716);
    ctx.scale(0.62, 0.62);
    ctx.translate(-(LAYOUT.player.x + LAYOUT.player.w / 2), -(LAYOUT.player.y + LAYOUT.player.h));
    ctx.globalAlpha = 0.92;
    drawPlayer(ctx, { classId: cls.id, cls }, state.time + i * 1.7);
    ctx.restore();
    text(ctx, cls.name, i === 0 ? 140 : 1140, 700, { size: 13, bold: true, color: cls.color });
  });
  const tip = TIPS[Math.floor(state.time / 6) % TIPS.length];
  text(ctx, "Keeper's tip: " + tip, 640, 682, { size: 13.5, italic: true, color: "#b9a888" });
  if (state.bestScore) {
    text(ctx, "Best score: " + state.bestScore, 640, 656, { size: 15, color: "#ffd166" });
  }
}

function drawClassSelect(ctx, state) {
  drawBackdrop(ctx, 1, state.time, 0.4);
  text(ctx, "Choose Your Keeper", 640, 62, { size: 40, bold: true, color: "#f3e5c8" });
  text(ctx, "Seed: " + state.seedLabel + (state.daily ? " (daily)" : ""), 640, 98,
    { size: 16, color: "#c9b18a" });
  CLASSES.forEach((cls, i) => {
    const r = LAYOUT.classCard(i);
    const selected = state.classIdx === i;
    const hover = state.hoverButton === "class" + i;
    panel(ctx, r.x, r.y, r.w, r.h, {
      fill: selected ? "rgba(46,30,18,0.96)" : "rgba(20,13,11,0.92)",
      stroke: selected ? "#ffd166" : hover ? cls.color : "#6a4a33",
      lineWidth: selected ? 4 : 2,
    });
    // Mini portrait: reuse the player painter on a fake run shell.
    ctx.save();
    ctx.beginPath(); ctx.roundRect(r.x + 12, r.y + 12, r.w - 24, 168, 10); ctx.clip();
    const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + 180);
    g.addColorStop(0, cls.color); g.addColorStop(1, "#140c09");
    ctx.globalAlpha = 0.4; ctx.fillStyle = g;
    ctx.fillRect(r.x + 12, r.y + 12, r.w - 24, 168);
    ctx.globalAlpha = 1;
    ctx.translate(r.x + r.w / 2, r.y + 182);
    ctx.scale(0.72, 0.72);
    ctx.translate(-(LAYOUT.player.x + LAYOUT.player.w / 2), -(LAYOUT.player.y + LAYOUT.player.h));
    drawPlayer(ctx, { classId: cls.id, cls }, state.time);
    ctx.restore();
    text(ctx, cls.name, r.x + r.w / 2, r.y + 206, { size: 25, bold: true, color: cls.color });
    text(ctx, cls.title, r.x + r.w / 2, r.y + 232, { size: 14.5, italic: true, color: "#c9b18a" });
    text(ctx, "HP " + cls.hp + "   ·   Energy " + cls.energy + "   ·   Gold " + cls.gold,
      r.x + r.w / 2, r.y + 258, { size: 16, bold: true, color: "#f3e5c8" });
    wrap(ctx, cls.passive, r.x + r.w / 2, r.y + 284, r.w - 36, 19,
      { size: 14.5, color: "#ffd166", maxLines: 2 });
    wrap(ctx, cls.playstyle, r.x + r.w / 2, r.y + 330, r.w - 36, 18,
      { size: 13.5, color: "#d8c9a8", maxLines: 3 });
    text(ctx, selected ? "◆ SELECTED ◆" : "Click to select", r.x + r.w / 2, r.y + r.h - 22,
      { size: 14, bold: true, color: selected ? "#ffd166" : "#8a7a6a" });
  });
  text(ctx, "Ascension:", 360, 600, { size: 17, bold: true, align: "right", color: "#f3e5c8" });
  for (let i = 0; i < 6; i++) {
    const r = LAYOUT.ascensionBtn(i);
    button(ctx, r, String(i), { hover: state.hoverButton === "asc" + i });
    if (state.ascension === i) {
      ctx.save();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 13); ctx.stroke();
      ctx.restore();
    }
  }
  button(ctx, LAYOUT.backBtn, "Back", { hover: state.hoverButton === "back" });
  button(ctx, LAYOUT.startRun, "Begin the Climb", { hover: state.hoverButton === "start" });
}

// ------------------------------------------------------------- results/deck
function drawResults(ctx, state) {
  const run = state.run;
  drawBackdrop(ctx, run.act, state.time, 0.5);
  // Victory embers rise gold; defeat ash falls grey.
  ctx.save();
  for (let i = 0; i < 70; i++) {
    const speed = 18 + (i % 7) * 7;
    const x = (i * 181) % 1280 + Math.sin(state.time * 1.4 + i) * 16;
    const raw = (i * 97 + state.time * speed) % 760;
    const y = state.screen === "victory" ? 740 - raw : raw - 20;
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(state.time + i * 1.3));
    ctx.fillStyle = state.screen === "victory" ? "#ffd166" : "#9a8a7a";
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawHud(ctx, state);
  const won = state.screen === "victory";
  if (won) {
    ctx.save();
    ctx.translate(640, 150);
    ctx.rotate(Math.sin(state.time * 1.2) * 0.05);
    drawMotif(ctx, "bell", 0, 0, 150, "#ffd166");
    ctx.restore();
    text(ctx, "THE NINTH BELL RINGS TRUE", 640, 268, { size: 42, bold: true, color: "#ffd166" });
    text(ctx, "Dawn breaks over a tower that is finally, only, a tower.", 640, 306,
      { size: 17, italic: true, color: "#d8c9a8" });
  } else {
    drawMotif(ctx, "bell", 640, 150, 130, "#8a7a6a");
    text(ctx, "THE BELL TOLLS FOR YOU", 640, 268, { size: 42, bold: true, color: "#ff8a6a" });
    text(ctx, "The ash keeps what it catches. Climb again, keeper.", 640, 306,
      { size: 17, italic: true, color: "#d8c9a8" });
  }
  const { parts, total } = state.scoreData;
  panel(ctx, 440, 330, 400, 48 + parts.length * 21, { fill: "rgba(18,11,10,0.94)" });
  text(ctx, "Score", 640, 354, { size: 20, bold: true, color: "#ffd166" });
  parts.forEach(([label, value], i) => {
    const y = 380 + i * 21;
    text(ctx, label, 472, y, { size: 15.5, align: "left", color: "#e8dcc8" });
    text(ctx, String(value), 808, y, { size: 15.5, bold: true, align: "right", color: "#f3e5c8" });
  });
  const totalY = 380 + parts.length * 21 + 10;
  text(ctx, "TOTAL  " + total, 640, totalY, { size: 24, bold: true, color: "#ffd166" });
  text(ctx, run.cls.name + " · Seed " + run.seed + " · " + run.stats.cardsPlayed + " cards played",
    640, totalY + 32, { size: 14, color: "#c9b18a" });
  if (state.achievements && state.achievements.length) {
    text(ctx, "★ " + state.achievements.map((a) => a.name).join("  ·  ★ "), 640, totalY + 54,
      { size: 13.5, bold: true, color: "#ffd166" });
  }
  button(ctx, { x: 400, y: 660, w: 220, h: 50 }, "Climb Again", { hover: state.hoverButton === "again" });
  button(ctx, { x: 660, y: 660, w: 220, h: 50 }, "Title", { hover: state.hoverButton === "title" });
}

export const DECK_FILTERS = ["all", "attack", "skill", "power"];
export function deckFilterRect(i) { return { x: 452 + i * 104, y: 132, w: 94, h: 34 }; }

function drawDeckView(ctx, state) {
  const run = state.run;
  drawBackdrop(ctx, run.act, state.time, 0.55);
  drawHud(ctx, state);
  const deck = deckSummary(run);
  text(ctx, state.shopRemoving ? "Choose a card to remove" : "Your Deck — " + deck.total + " cards",
    640, 92, { size: 32, bold: true, color: "#f3e5c8" });
  text(ctx, deck.attack + " attacks · " + deck.skill + " skills · " + deck.power + " powers · " +
    deck.upgraded + " upgraded   (Esc or click Deck to close)", 640, 120,
    { size: 15, color: "#c9b18a" });
  if (!state.shopRemoving) {
    DECK_FILTERS.forEach((filter, i) => {
      const r = deckFilterRect(i);
      button(ctx, r, filter === "all" ? "All" : filter[0].toUpperCase() + filter.slice(1), {
        hover: state.hoverButton === "filter" + i,
      });
      if ((state.deckFilter || "all") === filter) {
        ctx.save();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.stroke();
        ctx.restore();
      }
    });
    const filter = state.deckFilter || "all";
    const shown = run.deck.filter((c) => filter === "all" || CARD_BY_ID[c.id].type === filter);
    const rects = deckGridRects(shown.length, 182);
    shown.forEach((card, i) => drawCard(ctx, card.id, card.up, rects[i], {}));
    if (!shown.length) {
      text(ctx, "No cards of this type yet.", 640, 360, { size: 18, italic: true, color: "#c9b18a" });
    }
  } else {
    drawDeckGrid(ctx, state, { y: 146, selectable: true });
  }
}

// ------------------------------------------------------------------ overlays
function drawHelp(ctx, state) {
  ctx.fillStyle = "rgba(5,3,4,0.72)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 170, 46, 940, 628, { fill: "rgba(22,14,12,0.97)" });
  text(ctx, "How to Play", 640, 84, { size: 34, bold: true, color: "#ffd166" });
  const lines = [
    ["The Climb", "Choose a room on the branching map each floor. Battles, elites, events, shops, rest sites and treasure lead to the act boss. Survive all three acts and ring the Ninth Bell."],
    ["Combat", "You have 3 Energy each turn. Click a card (or press 1–9) to play it; attacks ask you to click a target. Enemy intents show exactly what they will do — plan Block, Weak and Chill around them."],
    ["Cards", "Draw 5 each turn. Played cards go to the discard pile, which reshuffles into your draw pile. Powers stay in effect all combat. Exhausted cards are gone until the next fight."],
    ["Statuses", "Burn and Poison tick each turn. Vulnerable takes +50% attack damage, Weak deals −25%, Frail blocks −25%, Chill blunts attacks. Strength, Dexterity, Thorns, Regen and Ward keep you climbing."],
    ["Growth", "Win cards, relics, potions and gold. Rest to heal or upgrade a card. Shops sell cards, relics and potions, and will remove a card for a fee. A lean deck beats a fat one."],
    ["Keys", "1–9 play/select card · E end turn · Arrows + Enter choose · D deck · C codex · H help · P/Esc pause · M mute. Gamepad: d-pad + A/B/X/Y."],
  ];
  lines.forEach(([title, body], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 212 + col * 452;
    const y = 128 + row * 118;
    text(ctx, title, x, y, { size: 18, bold: true, align: "left", color: "#ffb347" });
    wrap(ctx, body, x, y + 24, 408, 20, { size: 14.5, color: "#efe3cb", align: "left", maxLines: 4 });
  });
  // Status glossary strip.
  const keys = Object.keys(STATUSES);
  text(ctx, "Statuses", 212, 492, { size: 18, bold: true, align: "left", color: "#ffb347" });
  keys.forEach((key, i) => {
    const def = STATUSES[key];
    const col = i % 6, row = Math.floor(i / 6);
    const x = 212 + col * 152, y = 522 + row * 34;
    drawMotif(ctx, STATUS_ICON[key] || "star", x + 11, y, 22, def.color);
    text(ctx, def.name, x + 28, y + 1, { size: 14.5, align: "left", color: "#e8dcc8" });
  });
  button(ctx, { x: 515, y: 612, w: 250, h: 48 }, "Close (H)", { hover: state.hoverButton === "closeHelp" });
}

function drawPause(ctx, state) {
  ctx.fillStyle = "rgba(5,3,4,0.68)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 440, 160, 400, 400, { fill: "rgba(22,14,12,0.97)" });
  drawMotif(ctx, "bell", 640, 218, 58, "#ffd166");
  text(ctx, "Paused", 640, 268, { size: 36, bold: true, color: "#f3e5c8" });
  text(ctx, "The tower holds its breath.", 640, 298, { size: 15, italic: true, color: "#c9b18a" });
  button(ctx, { x: 500, y: 324, w: 280, h: 48 }, "Resume (P)", { hover: state.hoverButton === "resume" });
  button(ctx, { x: 500, y: 384, w: 280, h: 48 }, state.muted ? "Unmute (M)" : "Mute (M)", { hover: state.hoverButton === "mute" });
  button(ctx, { x: 500, y: 444, w: 280, h: 48 },
    state.shakeEnabled === false ? "Screen Shake: Off" : "Screen Shake: On",
    { hover: state.hoverButton === "shake" });
  button(ctx, { x: 500, y: 504, w: 280, h: 48 }, "Abandon Run", { hover: state.hoverButton === "abandon" });
}

// -------------------------------------------------------------------- entry
export function draw(ctx, state) {
  ctx.save();
  if (state.shake > 0.2 && state.shakeEnabled !== false) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  switch (state.screen) {
    case "title": drawTitle(ctx, state); break;
    case "classSelect": drawClassSelect(ctx, state); break;
    case "map": drawMap(ctx, state); break;
    case "combat": drawCombat(ctx, state); break;
    case "reward": drawReward(ctx, state); break;
    case "shop": drawShop(ctx, state); break;
    case "rest": drawRest(ctx, state); break;
    case "event": drawEvent(ctx, state); break;
    case "treasure": drawTreasure(ctx, state); break;
    case "victory": case "defeat": drawResults(ctx, state); break;
    case "deck": drawDeckView(ctx, state); break;
    case "codex": drawCodex(ctx, state); break;
    default: drawTitle(ctx, state); break;
  }
  ctx.restore();
  if (state.help) drawHelp(ctx, state);
  else if (state.paused) drawPause(ctx, state);
}

// ------------------------------------------------------- foreground & codex
function drawForeground(ctx, act, time) {
  // Silhouetted foreground: hanging chains, broken arches and rubble at the
  // frame edges give the flat backdrop depth without hiding gameplay.
  ctx.save();
  ctx.fillStyle = "rgba(6,3,4,0.82)";
  ctx.strokeStyle = "rgba(6,3,4,0.9)";
  // Broken arch corners.
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(150, 0);
  ctx.quadraticCurveTo(70, 60, 46, 190);
  ctx.quadraticCurveTo(30, 300, 0, 340);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, 0); ctx.lineTo(W - 150, 0);
  ctx.quadraticCurveTo(W - 70, 60, W - 46, 190);
  ctx.quadraticCurveTo(W - 30, 300, W, 340);
  ctx.closePath(); ctx.fill();
  // Hanging chains with hooks, swaying gently.
  for (const [x, len] of [[120, 150], [1160, 190], [210, 96], [1070, 110]]) {
    const sway = Math.sin(time * 0.7 + x) * 7;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + sway * 0.4, len * 0.6, x + sway, len);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let y = 14; y < len; y += 18) {
      ctx.beginPath();
      ctx.ellipse(x + sway * (y / len), y, 5, 8, sway * 0.01, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x + sway, len + 12, 11, Math.PI * 0.2, Math.PI * 1.5);
    ctx.stroke();
  }
  // Rubble along the floor line.
  ctx.beginPath();
  ctx.moveTo(0, H);
  const rubble = [0, 90, 210, 340, 520, 700, 880, 1040, 1180, 1280];
  rubble.forEach((x, i) => {
    const hgt = 14 + ((i * 37 + act * 13) % 30);
    ctx.lineTo(x + 40, H - hgt);
    ctx.lineTo(x + 90, H - 6);
  });
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawCodex(ctx, state) {
  drawBackdrop(ctx, state.run ? state.run.act : 1, state.time, 0.55);
  if (state.run) drawHud(ctx, state);
  const page = Math.max(0, Math.min(LORE.length - 1, state.codexPage || 0));
  const entry = LORE[page];
  panel(ctx, 290, 110, 700, 480, { fill: "rgba(22,15,11,0.97)", stroke: "#8a5f3a" });
  drawMotif(ctx, "book", 640, 162, 52, "#ffd166");
  text(ctx, "Codex of the Tower", 640, 204, { size: 19, bold: true, color: "#c9b18a" });
  text(ctx, entry.title, 640, 244, { size: 34, bold: true, color: "#f3e5c8" });
  ctx.save();
  ctx.strokeStyle = "#8a5f3a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(440, 272); ctx.lineTo(840, 272); ctx.stroke();
  ctx.restore();
  wrap(ctx, entry.body, 640, 306, 600, 27, { size: 18, color: "#efe3cb", maxLines: 9 });
  text(ctx, "Chapter " + (page + 1) + " of " + LORE.length, 640, 560, { size: 14, color: "#b9a888" });
  button(ctx, LAYOUT.codexPrev, "← Prev", { hover: state.hoverButton === "codexPrev", disabled: page === 0 });
  button(ctx, LAYOUT.codexClose, "Close (C)", { hover: state.hoverButton === "codexClose" });
  button(ctx, LAYOUT.codexNext, "Next →", { hover: state.hoverButton === "codexNext", disabled: page === LORE.length - 1 });
}

function drawSetPiece(ctx, act, time, pal) {
  // One large silhouette per act anchors the backdrop: the great furnace,
  // the cistern wheel, or the silent bells.
  ctx.save();
  ctx.globalAlpha = 0.5;
  if (act === 1) {
    // Great furnace with a glowing mouth, centre-back.
    ctx.fillStyle = "#241209";
    ctx.beginPath();
    ctx.moveTo(520, 518); ctx.lineTo(545, 300);
    ctx.quadraticCurveTo(640, 238, 735, 300);
    ctx.lineTo(760, 518); ctx.closePath(); ctx.fill();
    ctx.fillRect(612, 168, 56, 120);
    const flick = 0.75 + 0.25 * Math.sin(time * 5.3);
    const mouth = ctx.createRadialGradient(640, 440, 10, 640, 440, 95);
    mouth.addColorStop(0, "rgba(255,220,150," + (0.95 * flick) + ")");
    mouth.addColorStop(0.55, "rgba(255,122,51," + (0.8 * flick) + ")");
    mouth.addColorStop(1, "rgba(120,40,10,0)");
    ctx.fillStyle = mouth;
    ctx.beginPath();
    ctx.moveTo(572, 518); ctx.lineTo(584, 408);
    ctx.quadraticCurveTo(640, 368, 696, 408);
    ctx.lineTo(708, 518); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 6;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(640 + i * 26, 398); ctx.lineTo(640 + i * 30, 518); ctx.stroke();
    }
  } else if (act === 2) {
    // Cistern waterwheel turning slowly behind the flood line.
    ctx.translate(640, 372);
    ctx.rotate(time * 0.12);
    ctx.strokeStyle = "#0e2a3a"; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(0, 0, 138, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
      ctx.lineTo(Math.cos(a) * 138, Math.sin(a) * 138);
      ctx.stroke();
      ctx.fillStyle = "#0e2a3a";
      ctx.save();
      ctx.translate(Math.cos(a) * 138, Math.sin(a) * 138);
      ctx.rotate(a);
      ctx.fillRect(-12, -26, 24, 52);
      ctx.restore();
    }
    ctx.fillStyle = "#0e2a3a";
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Flood line with reflections.
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = pal.trim;
    ctx.fillRect(0, 492, W, 3);
    for (let i = 0; i < 26; i++) {
      const x = (i * 173) % 1280;
      const wob = Math.sin(time * 2 + i * 1.7) * 14;
      ctx.fillRect(x + wob, 500 + (i % 4) * 5, 44, 2);
    }
  } else {
    // Three silent bells hanging in the belfry gloom.
    for (const [x, size, phase] of [[430, 150, 0], [640, 205, 1.4], [850, 150, 2.8]]) {
      const sway = Math.sin(time * 0.6 + phase) * 0.03;
      ctx.strokeStyle = "rgba(10,6,14,0.9)"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x + Math.sin(sway) * 120, 150); ctx.stroke();
      ctx.save();
      ctx.translate(x + Math.sin(sway) * 150, 150 + size / 2);
      ctx.rotate(sway);
      drawMotif(ctx, "bell", 0, 0, size, "rgba(46,30,66,0.95)");
      ctx.restore();
    }
    // Cold moon through the belfry arch.
    const moon = ctx.createRadialGradient(1060, 150, 8, 1060, 150, 90);
    moon.addColorStop(0, "rgba(243,229,200,0.9)");
    moon.addColorStop(0.35, "rgba(217,184,255,0.45)");
    moon.addColorStop(1, "rgba(217,184,255,0)");
    ctx.fillStyle = moon;
    ctx.beginPath(); ctx.arc(1060, 150, 90, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
