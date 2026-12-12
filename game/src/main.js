// Emberfall main: app flow (title → class select → map → rooms → boss →
// next act → victory/defeat), input routing, animation loop, screenshot
// staging and seed handling. The engine simulates; the renderer draws;
// this file conducts.

import { CARD_BY_ID, CLASSES, cardNeedsTarget, cardStats } from "./data.js";
import {
  advanceAct, availableNodes, buyShopItem, claimReward, chooseEvent,
  createRun, endTurn, enterNode, generateMap, openTreasure, playCard,
  removeCardAtShop, restHeal, restUpgrade, score, serializeRun, usePotion,
} from "./engine.js";
import {
  DECK_FILTERS, LAYOUT, deckFilterRect, deckGridRects, draw, enemyRects, handCardRects, mapNodePos,
} from "./render.js";
import { Input, pointInRect } from "./input.js";
import { isMuted, setMusicMood, sfx, toggleMute, unlockAudio } from "./audio.js";
import { dailySeed, randomSeed } from "./rng.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = new Input(canvas);

const params = new URLSearchParams(window.location.search);
const shotName = params.get("shot");
const seedParam = params.get("seed");

function loadBest() {
  try { return Number(window.localStorage.getItem("emberfall-best")) || 0; }
  catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem("emberfall-best", String(value)); } catch { /* private mode */ }
}
function loadSave() {
  try {
    const raw = window.localStorage.getItem("emberfall-save");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
let lastSaveSignature = "";
function persistRun() {
  if (!state.run || state.screen !== "map" || shotName) return;
  const run = state.run;
  const signature = [run.act, run.nodeId, run.hp, run.gold, run.deck.length, run.relics.length].join(":");
  if (signature === lastSaveSignature) return;
  lastSaveSignature = signature;
  try {
    window.localStorage.setItem("emberfall-save", JSON.stringify(serializeRun(run)));
    state.hasSave = true;
  } catch { /* private mode */ }
}
function clearSave() {
  try { window.localStorage.removeItem("emberfall-save"); } catch { /* ignore */ }
  state.hasSave = false;
  lastSaveSignature = "";
}

const state = {
  screen: "title",
  run: null,
  time: 0,
  shake: 0,
  playerFlash: 0,
  classIdx: 0,
  ascension: 0,
  daily: false,
  seedLabel: seedParam || randomSeed(),
  dailySeedLabel: dailySeed(),
  bestScore: loadBest(),
  hasSave: !!loadSave(),
  saveLabel: (() => { const s0 = loadSave(); return s0 ? "Act " + s0.act + " · Floor " + s0.floor + " · " + s0.hp + " HP" : null; })(),
  muted: isMuted(),
  paused: false,
  help: false,
  message: null,
  messageT: 0,
  hoverCard: -1,
  hoverEnemy: null,
  hoverNode: null,
  hoverButton: null,
  hoverReward: -1,
  hoverShop: null,
  hoverPotion: -1,
  hoverDeck: -1,
  hoverRelic: -1,
  selectedCard: -1,
  mapSel: 0,
  availableNodeIds: [],
  restMode: null,
  shopRemoving: false,
  deckReturn: "map",
  scoreData: null,
  achievements: [],
  codexPage: 0,
  deckFilter: "all",
  shakeEnabled: true,
  codexReturn: "title",
  pending: null, // {screen, t} delayed transition after combat ends
};

window.__game = state;
window.__shotReady = false;

if (shotName) {
  stageShot(state, shotName, seedParam || "7");
  refreshAvailable();
}

// ------------------------------------------------------------------ helpers
function refreshAvailable() {
  state.availableNodeIds = state.run ? availableNodes(state.run).map((n) => n.id) : [];
}

function toast(message) {
  state.message = message;
  state.messageT = 2.6;
}

function startRun() {
  const seed = state.daily ? dailySeed() : state.seedLabel;
  state.run = createRun({
    classId: CLASSES[state.classIdx].id,
    seed,
    ascension: state.ascension,
    daily: state.daily,
  });
  state.screen = "map";
  state.mapSel = 0;
  state.selectedCard = -1;
  refreshAvailable();
  sfx.mapMove();
}

function goToRoom(kind) {
  state.selectedCard = -1;
  state.restMode = null;
  state.shopRemoving = false;
  if (kind === "combat") {
    state.screen = "combat";
    if (state.run.combat && state.run.combat.kind === "boss") sfx.bossSting();
  } else {
    state.screen = kind;
  }
  refreshAvailable();
}

function afterCombatResolved() {
  const run = state.run;
  if (!run || !run.combat || !run.combat.over) return;
  if (state.pending) return;
  if (run.combat.won) {
    sfx.victory();
    state.pending = { screen: "reward", t: 1.0 };
  } else {
    sfx.defeat();
    state.pending = { screen: "defeat", t: 1.4 };
  }
}

function finishRunScreen(screen) {
  clearSave();
  state.scoreData = score(state.run);
  state.achievements = checkAchievements(state.run);
  if (state.scoreData.total > state.bestScore) {
    state.bestScore = state.scoreData.total;
    saveBest(state.bestScore);
  }
  state.screen = screen;
}

function claimAndContinue(cardId) {
  const result = claimReward(state.run, cardId);
  if (!result.ok) return;
  sfx.gold();
  if (result.kind === "boss") {
    const next = advanceAct(state.run);
    if (next === "victory") { sfx.victory(); finishRunScreen("victory"); return; }
    toast("Act complete — you heal and climb on.");
  }
  state.screen = "map";
  state.mapSel = 0;
  refreshAvailable();
}

function playCardAt(index, targetUid) {
  const run = state.run;
  const card = run.combat && run.combat.hand[index];
  if (!card) return;
  const def = CARD_BY_ID[card.id];
  const hpBefore = run.hp;
  const killsBefore = run.stats.kills;
  const result = playCard(run, index, targetUid);
  if (!result.ok) {
    if (result.reason === "energy") toast("Not enough Energy.");
    return;
  }
  state.selectedCard = -1;
  const applies = (cardStats(def, card.up).apply || []).map((a) => a[0]);
  if (def.type === "attack") sfx.attack();
  else if (def.type === "power") sfx.power();
  else sfx.cardPlay();
  if (applies.includes("burn")) sfx.burn();
  if (applies.includes("chill")) sfx.chill();
  if (applies.includes("poison")) sfx.poison();
  if (run.stats.kills > killsBefore) sfx.enemyDeath();
  if (run.hp < hpBefore) { sfx.hurt(); state.playerFlash = 1; }
  afterCombatResolved();
}

function endPlayerTurn() {
  const run = state.run;
  const hpBefore = run.hp;
  const killsBefore = run.stats.kills;
  endTurn(run);
  state.selectedCard = -1;
  sfx.turnStart();
  if (run.stats.kills > killsBefore) sfx.enemyDeath();
  if (run.hp < hpBefore) { sfx.hurt(); state.playerFlash = 1; }
  afterCombatResolved();
}

// ------------------------------------------------------------- hover/clicks
const DECK_HUD = { x: 986, y: 6, w: 150, h: 46 };

function updateHover() {
  const { x, y } = input.mouse;
  state.hoverCard = -1;
  state.hoverEnemy = null;
  state.hoverNode = null;
  state.hoverButton = null;
  state.hoverReward = -1;
  state.hoverShop = null;
  state.hoverPotion = -1;
  state.hoverDeck = -1;
  state.hoverRelic = -1;
  const run = state.run;

  if (state.help) {
    if (pointInRect(x, y, { x: 515, y: 612, w: 250, h: 48 })) state.hoverButton = "closeHelp";
    return;
  }
  if (state.paused) {
    if (pointInRect(x, y, { x: 500, y: 324, w: 280, h: 48 })) state.hoverButton = "resume";
    else if (pointInRect(x, y, { x: 500, y: 384, w: 280, h: 48 })) state.hoverButton = "mute";
    else if (pointInRect(x, y, { x: 500, y: 444, w: 280, h: 48 })) state.hoverButton = "shake";
    else if (pointInRect(x, y, { x: 500, y: 504, w: 280, h: 48 })) state.hoverButton = "abandon";
    return;
  }

  switch (state.screen) {
    case "title":
      for (let i = 0; i < (state.hasSave ? 4 : 3); i++) {
        if (pointInRect(x, y, LAYOUT.menuButton(i))) state.hoverButton = "menu" + i;
      }
      break;
    case "classSelect":
      for (let i = 0; i < 3; i++) {
        if (pointInRect(x, y, LAYOUT.classCard(i))) state.hoverButton = "class" + i;
      }
      for (let i = 0; i < 6; i++) {
        if (pointInRect(x, y, LAYOUT.ascensionBtn(i))) state.hoverButton = "asc" + i;
      }
      if (pointInRect(x, y, LAYOUT.backBtn)) state.hoverButton = "back";
      if (pointInRect(x, y, LAYOUT.startRun)) state.hoverButton = "start";
      break;
    case "map":
      if (run) {
        for (const id of state.availableNodeIds) {
          const node = run.map.nodes[id];
          const p = mapNodePos(node);
          const r = node.type === "boss" ? 40 : 30;
          if ((x - p.x) ** 2 + (y - p.y) ** 2 <= r * r) state.hoverNode = id;
        }
      }
      break;
    case "combat":
      if (run && run.combat) {
        const rects = handCardRects(run.combat.hand.length);
        // Topmost card wins: scan from the end of the fan.
        for (let i = rects.length - 1; i >= 0; i--) {
          if (pointInRect(x, y, rects[i])) { state.hoverCard = i; break; }
        }
        const eRects = enemyRects(run.combat);
        for (const enemy of run.combat.enemies) {
          if (!enemy.dead && pointInRect(x, y, eRects.get(enemy.uid))) {
            state.hoverEnemy = enemy.uid;
          }
        }
        if (pointInRect(x, y, LAYOUT.endTurn)) state.hoverButton = "endTurn";
        run.potions.forEach((_, i) => {
          if (pointInRect(x, y, LAYOUT.potionSlot(i))) state.hoverPotion = i;
        });
      }
      break;
    case "reward":
      if (run && run.reward) {
        run.reward.choices.forEach((_, i) => {
          if (pointInRect(x, y, LAYOUT.rewardCard(i))) state.hoverReward = i;
        });
      }
      if (pointInRect(x, y, LAYOUT.skipReward)) state.hoverButton = "skip";
      break;
    case "shop":
      if (run && run.shop) {
        run.shop.cards.forEach((_, i) => {
          if (pointInRect(x, y, LAYOUT.shopCard(i))) state.hoverShop = "card" + i;
        });
        run.shop.relics.forEach((_, i) => {
          if (pointInRect(x, y, LAYOUT.shopRelic(i))) state.hoverShop = "relic" + i;
        });
        run.shop.potions.forEach((_, i) => {
          if (pointInRect(x, y, LAYOUT.shopPotion(i))) state.hoverShop = "potion" + i;
        });
        if (pointInRect(x, y, LAYOUT.shopRemove)) state.hoverShop = "remove";
      }
      if (pointInRect(x, y, LAYOUT.leaveBtn)) state.hoverButton = "leave";
      break;
    case "rest":
      if (state.restMode === "upgrade" && run) {
        deckGridRects(run.deck.length, 196).forEach((r, i) => {
          if (pointInRect(x, y, r)) state.hoverDeck = i;
        });
      } else {
        if (pointInRect(x, y, LAYOUT.restHeal)) state.hoverButton = "restHeal";
        if (pointInRect(x, y, LAYOUT.restUpgradeBtn)) state.hoverButton = "restUpgrade";
      }
      break;
    case "event":
      if (run && run.event && !run.event.resolved) {
        run.event.def.choices.forEach((_, i) => {
          if (pointInRect(x, y, LAYOUT.eventChoice(i))) state.hoverButton = "choice" + i;
        });
      } else if (pointInRect(x, y, LAYOUT.continueBtn)) state.hoverButton = "continue";
      break;
    case "treasure":
      if (run && run.treasure && !run.treasure.opened) {
        if (pointInRect(x, y, LAYOUT.treasureBtn)) state.hoverButton = "treasure";
      } else if (pointInRect(x, y, LAYOUT.continueBtn)) state.hoverButton = "continue";
      break;
    case "victory": case "defeat":
      if (pointInRect(x, y, { x: 400, y: 660, w: 220, h: 50 })) state.hoverButton = "again";
      if (pointInRect(x, y, { x: 660, y: 660, w: 220, h: 50 })) state.hoverButton = "title";
      break;
    case "codex":
      if (pointInRect(x, y, LAYOUT.codexPrev)) state.hoverButton = "codexPrev";
      if (pointInRect(x, y, LAYOUT.codexNext)) state.hoverButton = "codexNext";
      if (pointInRect(x, y, LAYOUT.codexClose)) state.hoverButton = "codexClose";
      break;
    case "deck":
      DECK_FILTERS.forEach((_, i) => {
        if (pointInRect(x, y, deckFilterRect(i))) state.hoverButton = "filter" + i;
      });
      if (run && state.shopRemoving) {
        deckGridRects(run.deck.length, 146).forEach((r, i) => {
          if (pointInRect(x, y, r)) state.hoverDeck = i;
        });
      }
      break;
  }
  if (run && ["map", "combat", "shop", "rest", "event", "treasure"].includes(state.screen)) {
    run.potions.forEach((_, i) => {
      if (pointInRect(x, y, LAYOUT.potionSlot(i))) state.hoverPotion = i;
    });
    run.relics.slice(0, 16).forEach((_, i) => {
      const rx = 22 + i * 46, ry = 66;
      if ((x - (rx + 17)) ** 2 + (y - (ry + 17)) ** 2 <= 21 * 21) state.hoverRelic = i;
    });
  }
}

function handleClick() {
  if (!input.mouse.clicked) return;
  unlockAudio();
  const run = state.run;
  const btn = state.hoverButton;

  if (state.help) {
    if (btn === "closeHelp") { state.help = false; sfx.click(); }
    return;
  }
  if (state.paused) {
    if (btn === "resume") { state.paused = false; sfx.click(); }
    else if (btn === "mute") { state.muted = toggleMute(); sfx.click(); }
    else if (btn === "shake") { state.shakeEnabled = state.shakeEnabled === false; sfx.click(); }
    else if (btn === "abandon") {
      state.paused = false;
      state.run = null;
      state.screen = "title";
      sfx.click();
    }
    return;
  }

  // Deck HUD toggle works from any in-run screen.
  if (run && pointInRect(input.mouse.x, input.mouse.y, DECK_HUD) &&
      ["map", "combat", "shop", "rest", "event", "treasure", "deck"].includes(state.screen)) {
    if (state.screen === "deck" && !state.shopRemoving) state.screen = state.deckReturn;
    else if (state.screen !== "deck") { state.deckReturn = state.screen; state.screen = "deck"; }
    sfx.click();
    return;
  }

  switch (state.screen) {
    case "title": {
      const continueIdx = state.hasSave ? 1 : -1;
      const dailyIdx = state.hasSave ? 2 : 1;
      const helpIdx = state.hasSave ? 3 : 2;
      if (btn === "menu0") {
        state.daily = false;
        if (!seedParam) state.seedLabel = randomSeed();
        state.screen = "classSelect"; sfx.click();
      } else if (btn === "menu" + continueIdx) {
        const restored = deserializeRun(loadSave());
        if (restored) {
          state.run = restored;
          state.screen = "map";
          state.mapSel = 0;
          refreshAvailable();
          toast("Welcome back, keeper.");
          sfx.mapMove();
        } else { clearSave(); toast("That save could not be read."); }
      } else if (btn === "menu" + dailyIdx) {
        state.daily = true;
        state.seedLabel = dailySeed();
        state.screen = "classSelect"; sfx.click();
      } else if (btn === "menu" + helpIdx) { state.help = true; sfx.click(); }
      break;
    }

    case "classSelect":
      if (btn && btn.startsWith("class")) { state.classIdx = Number(btn.slice(5)); sfx.click(); }
      else if (btn && btn.startsWith("asc")) { state.ascension = Number(btn.slice(3)); sfx.click(); }
      else if (btn === "back") { state.screen = "title"; sfx.click(); }
      else if (btn === "start") startRun();
      break;

    case "map":
      if (state.hoverNode) {
        const kind = enterNode(run, state.hoverNode);
        sfx.mapMove();
        goToRoom(kind);
      }
      break;

    case "combat": {
      if (!run.combat || run.combat.over) break;
      if (btn === "endTurn") { endPlayerTurn(); break; }
      if (state.hoverPotion >= 0 && run.potions[state.hoverPotion]) {
        const result = usePotion(run, state.hoverPotion, state.hoverEnemy);
        if (result.ok) { sfx.potion(); afterCombatResolved(); }
        break;
      }
      if (state.selectedCard >= 0 && state.hoverEnemy) {
        playCardAt(state.selectedCard, state.hoverEnemy);
        break;
      }
      if (state.hoverCard >= 0) {
        const card = run.combat.hand[state.hoverCard];
        const def = CARD_BY_ID[card.id];
        if (state.selectedCard === state.hoverCard) state.selectedCard = -1;
        else if (cardStats(def, card.up).cost > run.combat.energy) toast("Not enough Energy.");
        else if (cardNeedsTarget(def, card.up)) {
          state.selectedCard = state.hoverCard;
          sfx.hover();
        } else playCardAt(state.hoverCard, null);
      } else if (state.selectedCard >= 0 && !state.hoverEnemy) {
        state.selectedCard = -1;
      }
      break;
    }

    case "reward":
      if (state.hoverReward >= 0) claimAndContinue(run.reward.choices[state.hoverReward]);
      else if (btn === "skip") claimAndContinue(null);
      break;

    case "shop": {
      if (btn === "leave") {
        state.screen = "map"; state.mapSel = 0; refreshAvailable(); sfx.click();
        break;
      }
      const hs = state.hoverShop;
      if (!hs) break;
      if (hs === "remove") {
        if (run.gold < run.shop.removePrice) toast("Not enough Gold for removal.");
        else {
          state.shopRemoving = true;
          state.deckReturn = "shop";
          state.screen = "deck";
          sfx.click();
        }
        break;
      }
      const kind = hs.startsWith("card") ? "card" : hs.startsWith("relic") ? "relic" : "potion";
      const index = Number(hs.slice(kind.length));
      const result = buyShopItem(run, kind, index);
      if (result.ok) { sfx.shopBuy(); if (kind === "relic") sfx.relic(); }
      else if (result.reason === "gold") toast("Not enough Gold.");
      else if (result.reason === "slots") toast("Potion slots are full.");
      break;
    }

    case "deck":
      if (btn && btn.startsWith("filter")) {
        state.deckFilter = DECK_FILTERS[Number(btn.slice(6))];
        sfx.click();
        break;
      }
      if (state.shopRemoving && state.hoverDeck >= 0) {
        const result = removeCardAtShop(run, state.hoverDeck);
        if (result.ok) {
          toast("Removed " + CARD_BY_ID[result.removed.id].name + " from your deck.");
          sfx.shopBuy();
        } else if (result.reason === "gold") toast("Not enough Gold.");
        else if (result.reason === "deck-too-small") toast("Your deck is too small to remove more.");
        state.shopRemoving = false;
        state.screen = "shop";
      }
      break;

    case "rest":
      if (state.restMode === "upgrade") {
        if (state.hoverDeck >= 0) {
          const result = restUpgrade(run, state.hoverDeck);
          if (result.ok) {
            sfx.upgrade();
            toast("Upgraded " + CARD_BY_ID[result.card.id].name + "+.");
            state.restMode = null;
            state.screen = "map";
            state.mapSel = 0;
            refreshAvailable();
          } else toast("That card is already upgraded.");
        }
      } else if (btn === "restHeal") {
        const healed = restHeal(run);
        sfx.restHeal();
        toast("Rested and healed " + healed + " HP.");
        state.screen = "map";
        state.mapSel = 0;
        refreshAvailable();
      } else if (btn === "restUpgrade") {
        state.restMode = "upgrade";
        sfx.click();
      }
      break;

    case "event":
      if (btn && btn.startsWith("choice")) {
        const result = chooseEvent(run, Number(btn.slice(6)));
        sfx.eventChoice();
        if (result.fight) {
          state.screen = "combat";
          if (result.fight === "elite") sfx.eliteSting();
        } else if (run.over) {
          finishRunScreen("defeat");
        }
      } else if (btn === "continue") {
        state.screen = "map"; state.mapSel = 0; refreshAvailable(); sfx.click();
      }
      break;

    case "treasure":
      if (btn === "treasure") { openTreasure(run); sfx.treasure(); }
      else if (btn === "continue") {
        state.screen = "map"; state.mapSel = 0; refreshAvailable(); sfx.click();
      }
      break;

    case "codex":
      if (btn === "codexPrev") { state.codexPage = Math.max(0, state.codexPage - 1); sfx.click(); }
      else if (btn === "codexNext") { state.codexPage = Math.min(19, state.codexPage + 1); sfx.click(); }
      else if (btn === "codexClose") { state.screen = state.codexReturn; sfx.click(); }
      break;

    case "victory": case "defeat":
      if (btn === "again") {
        state.daily = false;
        state.seedLabel = randomSeed();
        state.screen = "classSelect";
        sfx.click();
      } else if (btn === "title") {
        state.run = null;
        state.screen = "title";
        sfx.click();
      }
      break;
  }
}

function handleKeys() {
  const run = state.run;
  if (input.wasPressed("m")) { unlockAudio(); state.muted = toggleMute(); }
  if (input.wasPressed("h")) { state.help = !state.help; sfx.click(); }
  if (state.help) {
    if (input.wasPressed("escape")) state.help = false;
    return;
  }
  if (input.wasPressed("p")) {
    if (run && !["title", "classSelect"].includes(state.screen)) state.paused = !state.paused;
  }
  if (input.wasPressed("escape")) {
    if (state.paused) state.paused = false;
    else if (state.selectedCard >= 0) state.selectedCard = -1;
    else if (state.screen === "deck") {
      state.shopRemoving = false;
      state.screen = state.deckReturn;
    } else if (state.screen === "rest" && state.restMode === "upgrade") state.restMode = null;
    else if (run && !["title", "classSelect", "victory", "defeat"].includes(state.screen)) state.paused = true;
  }
  if (state.paused) return;
  if (input.wasPressed("c") && state.screen !== "codex") {
    state.codexReturn = state.screen;
    state.screen = "codex";
    sfx.click();
    return;
  }
  if (state.screen === "codex") {
    const dir0 = input.pressedDir();
    if (dir0 === "left") state.codexPage = Math.max(0, state.codexPage - 1);
    if (dir0 === "right") state.codexPage = Math.min(19, state.codexPage + 1);
    if (input.wasPressed("c") || input.wasPressed("escape")) state.screen = state.codexReturn;
    return;
  }
  if (input.wasPressed("d") && run &&
      ["map", "combat", "shop", "rest", "event", "treasure", "deck"].includes(state.screen)) {
    if (state.screen === "deck") { state.shopRemoving = false; state.screen = state.deckReturn; }
    else { state.deckReturn = state.screen; state.screen = "deck"; }
    sfx.click();
    return;
  }

  const digit = input.pressedDigit();
  const dir = input.pressedDir();
  const enter = input.wasPressed("enter") || input.wasPressed("space");

  switch (state.screen) {
    case "title":
      if (enter) { state.daily = false; state.screen = "classSelect"; }
      break;
    case "classSelect":
      if (dir === "left") state.classIdx = (state.classIdx + 2) % 3;
      if (dir === "right") state.classIdx = (state.classIdx + 1) % 3;
      if (dir === "up") state.ascension = Math.min(5, state.ascension + 1);
      if (dir === "down") state.ascension = Math.max(0, state.ascension - 1);
      if (enter) startRun();
      break;
    case "map": {
      const ids = state.availableNodeIds;
      if (!ids.length) break;
      if (dir === "left" || dir === "up") state.mapSel = (state.mapSel + ids.length - 1) % ids.length;
      if (dir === "right" || dir === "down") state.mapSel = (state.mapSel + 1) % ids.length;
      state.hoverNode = ids[state.mapSel % ids.length];
      if (enter) {
        const kind = enterNode(run, state.hoverNode);
        sfx.mapMove();
        goToRoom(kind);
      }
      break;
    }
    case "combat": {
      if (!run.combat || run.combat.over) break;
      if (input.wasPressed("e")) { endPlayerTurn(); break; }
      if (digit >= 0 && digit < run.combat.hand.length) {
        const card = run.combat.hand[digit];
        const def = CARD_BY_ID[card.id];
        if (cardStats(def, card.up).cost > run.combat.energy) toast("Not enough Energy.");
        else if (cardNeedsTarget(def, card.up)) {
          state.selectedCard = digit;
          const enemies = run.combat.enemies.filter((e) => !e.dead);
          state.hoverEnemy = enemies[0] ? enemies[0].uid : null;
          toast("Target with arrows, Enter to strike.");
        } else playCardAt(digit, null);
        break;
      }
      if (state.selectedCard >= 0) {
        const enemies = run.combat.enemies.filter((e) => !e.dead);
        if (dir && enemies.length) {
          const idx = enemies.findIndex((e) => e.uid === state.hoverEnemy);
          const next = dir === "left" || dir === "up"
            ? (idx + enemies.length - 1) % enemies.length
            : (idx + 1) % enemies.length;
          state.hoverEnemy = enemies[next].uid;
        }
        if (enter && state.hoverEnemy) playCardAt(state.selectedCard, state.hoverEnemy);
      }
      break;
    }
    case "reward":
      if (digit >= 0 && digit < 3 && run.reward) claimAndContinue(run.reward.choices[digit]);
      if (input.wasPressed("s")) claimAndContinue(null);
      break;
    case "event":
      if (digit >= 0 && run.event && !run.event.resolved && digit < run.event.def.choices.length) {
        const result = chooseEvent(run, digit);
        sfx.eventChoice();
        if (result.fight) state.screen = "combat";
        else if (run.over) finishRunScreen("defeat");
      } else if (enter && run.event && run.event.resolved) {
        state.screen = "map"; state.mapSel = 0; refreshAvailable();
      }
      break;
    case "treasure":
      if (enter) {
        if (run.treasure && !run.treasure.opened) { openTreasure(run); sfx.treasure(); }
        else { state.screen = "map"; state.mapSel = 0; refreshAvailable(); }
      }
      break;
    case "shop":
      if (input.wasPressed("l") || enter) {
        state.screen = "map"; state.mapSel = 0; refreshAvailable();
      }
      break;
    case "victory": case "defeat":
      if (enter) { state.seedLabel = randomSeed(); state.screen = "classSelect"; }
      break;
  }
}

// -------------------------------------------------------------------- loop
let lastTime = performance.now();
let firstFrame = true;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!state.paused) state.time += dt;
  if (state.messageT > 0) {
    state.messageT -= dt;
    if (state.messageT <= 0) state.message = null;
  }
  if (state.playerFlash > 0) state.playerFlash = Math.max(0, state.playerFlash - dt * 2.4);

  const run = state.run;
  if (run && run.combat) {
    const combat = run.combat;
    for (const f of combat.floaters) f.t += dt;
    combat.floaters = combat.floaters.filter((f) => f.t < 1.2);
    for (const e of combat.enemies) {
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 3);
      if (e.shake > 0) e.shake = Math.max(0, e.shake - dt * 26);
    }
    state.shake = combat.shake;
    if (combat.shake > 0) combat.shake = Math.max(0, combat.shake - dt * 30);
  } else {
    state.shake = 0;
  }

  if (state.pending) {
    state.pending.t -= dt;
    if (state.pending.t <= 0) {
      const target = state.pending.screen;
      state.pending = null;
      if (target === "defeat") finishRunScreen("defeat");
      else state.screen = target;
    }
  }

  if (!shotName) {
    const mood = !state.run ? "title"
      : state.screen === "combat" && state.run.combat && state.run.combat.kind === "boss" ? "boss"
      : String(state.run.act);
    setMusicMood(mood);
    input.pollGamepad();
    persistRun();
    updateHover();
    handleKeys();
    // Keyboard map selection keeps its highlight after hover recompute.
    if (state.screen === "map" && state.availableNodeIds.length && !state.hoverNode) {
      state.hoverNode = state.availableNodeIds[state.mapSel % state.availableNodeIds.length];
    }
    handleClick();
  } else if (firstFrame) {
    // Staged screenshots keep their authored hover; still allow audio unlock.
    refreshAvailable();
  }

  draw(ctx, state);
  if (state.message && state.screen !== "shop") {
    ctx.save();
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    const w = ctx.measureText(state.message).width + 44;
    ctx.beginPath();
    ctx.roundRect(640 - w / 2, 660, w, 40, 12);
    ctx.fillStyle = "rgba(16,10,9,0.92)";
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#f3e5c8";
    ctx.textBaseline = "middle";
    ctx.fillText(state.message, 640, 681);
    ctx.restore();
  }
  if (firstFrame) {
    firstFrame = false;
    window.__shotReady = true;
  }
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
