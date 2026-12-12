// Emberfall engine: run state, branching tower map, turn-based card combat,
// rewards, shop, rest sites, events and treasure. Pure simulation — no DOM,
// no canvas — so the same code that drives the game also drives the smoke
// tests. Everything is deterministic from the run seed: each subsystem
// (map, combat, rewards, shop, events) draws from its own forked RNG stream.

import { Rng } from "./rng.js";
import {
  ACTS, ASCENSIONS, CARDS, CARD_BY_ID, CLASS_BY_ID, ENEMIES, ENEMY_BY_ID,
  EVENTS, POTIONS, POTION_BY_ID, RELICS, RELIC_BY_ID, SHOP_PRICES,
  cardNeedsTarget, cardStats,
} from "./data.js";

let nextUid = 1;
const uid = () => nextUid++;

// ------------------------------------------------------------ relic helpers
export function relicFx(run, key) {
  let total = 0;
  for (const id of run.relics) {
    const r = RELIC_BY_ID[id];
    if (r && typeof r.fx[key] === "number") total += r.fx[key];
  }
  return total;
}
export function hasRelic(run, id) { return run.relics.includes(id); }

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return null;
  run.relics.push(relicId);
  const r = RELIC_BY_ID[relicId];
  if (r.fx.maxHp) { run.maxHp += r.fx.maxHp; run.hp += r.fx.maxHp; }
  if (r.fx.startGold) run.gold += r.fx.startGold;
  if (r.fx.potionSlots) {
    for (let i = 0; i < r.fx.potionSlots; i++) run.potions.push(null);
  }
  return r;
}

function randomRelic(run, rng, rarities) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id) &&
    (!rarities || rarities.includes(r.rarity)));
  if (!pool.length) return null;
  return rng.weighted(pool, (r) =>
    r.rarity === "common" ? 50 : r.rarity === "uncommon" ? 32 : r.rarity === "rare" ? 15 : 3);
}
function randomPotion(rng) {
  return rng.weighted(POTIONS, (p) =>
    p.rarity === "common" ? 55 : p.rarity === "uncommon" ? 32 : 13);
}
function cardPool(run, { shop = false } = {}) {
  return CARDS.filter((c) => c.cls === run.classId || c.cls === "neutral");
}
function randomCardReward(run, rng) {
  const pool = cardPool(run);
  const rarity = rng.weighted(["common", "uncommon", "rare"], (r) =>
    r === "common" ? 58 : r === "uncommon" ? 32 : 10);
  const ofRarity = pool.filter((c) => c.rarity === rarity);
  return rng.pick(ofRarity.length ? ofRarity : pool);
}

// -------------------------------------------------------------------- run
export function createRun({ classId = "bellkeeper", seed = "emberfall", ascension = 0, daily = false } = {}) {
  const cls = CLASS_BY_ID[classId] || CLASS_BY_ID.bellkeeper;
  const master = new Rng(seed);
  const run = {
    seed: String(seed), daily, ascension: Math.max(0, Math.min(5, ascension | 0)),
    classId: cls.id, cls,
    hp: cls.hp, maxHp: cls.hp, gold: cls.gold,
    deck: cls.deck.map((id) => ({ uid: uid(), id, up: false })),
    relics: [], potions: [null, null, null],
    act: 1, floor: 0, map: null, nodeId: null, path: [],
    combat: null, reward: null, shop: null, event: null, treasure: null,
    removals: 0, over: false, victory: false,
    stats: { floors: 0, elites: 0, bosses: 0, kills: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0, damageTaken: 0, biggestHit: 0, potionsUsed: 0, goldSpent: 0, restsTaken: 0, upgradesMade: 0, eventsSeen: 0 },
    rng: {
      master,
      combat: master.fork("combat"),
      reward: master.fork("reward"),
      shop: master.fork("shop"),
      event: master.fork("event"),
      misc: master.fork("misc"),
    },
    log: [],
  };
  run.map = generateMap(run, 1);
  return run;
}

export function ascensionInfo(run) { return ASCENSIONS[run.ascension]; }

// ------------------------------------------------------------- map making
// 15 rows per act: row 0 is always a battle, row 13 a rest site before the
// boss on row 14. Edges only ever go to the next row, so every path climbs.
export const MAP_ROWS = 15;
const NODE_TYPES = ["battle", "elite", "event", "shop", "rest", "treasure"];

export function generateMap(run, act) {
  const rng = run.rng.master.fork("map-act-" + act);
  const rows = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    if (row === MAP_ROWS - 1) {
      rows.push([{ id: act + "-" + row + "-0", row, col: 0, x: 0.5, type: "boss", edges: [], visited: false }]);
      continue;
    }
    const count = row === 0 ? 3 : rng.int(2, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      nodes.push({
        id: act + "-" + row + "-" + col, row, col,
        x: count === 1 ? 0.5 : 0.12 + (0.76 * col) / (count - 1) + rng.range(-0.03, 0.03),
        type: "battle", edges: [], visited: false,
      });
    }
    rows.push(nodes);
  }
  // Assign room types with gentle constraints so runs feel authored.
  let treasurePlaced = false;
  for (let row = 1; row < MAP_ROWS - 1; row++) {
    for (const node of rows[row]) {
      if (row === MAP_ROWS - 2) { node.type = "rest"; continue; }
      const weights = {
        battle: 44,
        elite: row >= 4 ? 13 : 0,
        event: 20,
        shop: row >= 2 ? 11 : 0,
        rest: row >= 3 ? 10 : 0,
        treasure: !treasurePlaced && row >= 5 && row <= 9 ? 6 : 0,
      };
      node.type = rng.weighted(NODE_TYPES, (t) => weights[t]);
      if (node.type === "treasure") treasurePlaced = true;
    }
  }
  if (!treasurePlaced) {
    const row = rng.int(6, 8);
    rng.pick(rows[row]).type = "treasure";
  }
  // Guarantee at least one shop and one rest in the back half.
  const flat = rows.flat();
  if (!flat.some((n) => n.type === "shop")) rng.pick(rows[8]).type = "shop";
  if (!flat.some((n) => n.type === "rest" && n.row < MAP_ROWS - 2)) rng.pick(rows[10]).type = "rest";
  // Edges: each node links to 1-3 nodes in the next row near its column;
  // then repair any next-row node nobody can reach.
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const cur = rows[row], nxt = rows[row + 1];
    for (const node of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      const linkCount = nxt.length === 1 ? 1 : rng.int(1, Math.min(3, nxt.length));
      const chosen = new Set();
      chosen.add(sorted[0].id);
      for (let i = 1; i < linkCount; i++) chosen.add(rng.pick(sorted.slice(0, 3)).id);
      node.edges = [...chosen];
    }
    for (const target of nxt) {
      if (!cur.some((n) => n.edges.includes(target.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  return { act, rows, nodes: Object.fromEntries(flat.map((n) => [n.id, n])) };
}

export function availableNodes(run) {
  if (!run.map) return [];
  if (!run.nodeId) return run.map.rows[0].slice();
  const cur = run.map.nodes[run.nodeId];
  if (!cur) return [];
  return cur.edges.map((id) => run.map.nodes[id]).filter(Boolean);
}

/** Move to a node and set up whatever room it holds. Returns the room kind. */
export function enterNode(run, nodeId) {
  const node = run.map.nodes[nodeId];
  if (!node) return null;
  node.visited = true;
  run.nodeId = nodeId;
  run.path.push(nodeId);
  run.floor = (run.act - 1) * MAP_ROWS + node.row + 1;
  run.stats.floors = Math.max(run.stats.floors, run.floor);
  run.reward = null; run.shop = null; run.event = null; run.treasure = null;
  switch (node.type) {
    case "battle": startCombat(run, "normal"); return "combat";
    case "elite": startCombat(run, "elite"); return "combat";
    case "boss": startCombat(run, "boss"); return "combat";
    case "shop": run.shop = makeShop(run); return "shop";
    case "event": run.event = makeEvent(run); return "event";
    case "treasure": run.treasure = makeTreasure(run); return "treasure";
    case "rest": return "rest";
    default: return node.type;
  }
}

/** After a boss: heal, climb to the next act, or win the run. */
export function advanceAct(run) {
  if (run.act >= 3) {
    run.over = true; run.victory = true; run.combat = null;
    return "victory";
  }
  run.act += 1;
  const healFrac = run.ascension >= 3 ? 0.18 : 0.3;
  run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * healFrac));
  run.map = generateMap(run, run.act);
  run.nodeId = null;
  run.path = [];
  run.combat = null; run.reward = null;
  return "map";
}

export function score(run) {
  const s = run.stats;
  const parts = [
    ["Floors climbed", s.floors * 10],
    ["Elites defeated", s.elites * 50],
    ["Bosses defeated", s.bosses * 150],
    ["Enemies slain", s.kills * 5],
    ["Health remaining", Math.max(0, run.hp)],
    ["Deck size", run.deck.length * 2],
    ["Gold held", Math.floor(run.gold / 5)],
    ["Relics held", run.relics.length * 15],
  ];
  if (run.victory) parts.push(["Tower conquered", 500]);
  if (run.ascension > 0) parts.push(["Ascension " + run.ascension, run.ascension * 100]);
  return { parts, total: parts.reduce((a, p) => a + p[1], 0) };
}

// ------------------------------------------------------------------ combat
function makeEnemy(run, defId, rng) {
  const def = ENEMY_BY_ID[defId];
  let hp = rng.int(def.hp[0], def.hp[1]);
  // Balance pass: groups of foes should fall in 3-4 good turns, not 6.
  const tierScale = def.tier === "normal" ? 0.8 : def.tier === "elite" ? 0.88 : 0.92;
  hp = Math.round(hp * tierScale);
  if (run.ascension >= 2) hp = Math.round(hp * 1.08);
  // Gentle floor scaling inside an act so late rooms bite a little harder.
  const row = run.nodeId ? run.map.nodes[run.nodeId].row : 0;
  if (def.tier === "normal") hp = Math.round(hp * (1 + row * 0.012));
  return {
    uid: uid(), defId, def, name: def.name, hp, maxHp: hp, block: 0,
    statuses: {}, intent: null, lastMoves: [], phase: 1, dead: false,
    flash: 0, shake: 0,
  };
}

function pickEnemyGroup(run, kind, rng) {
  const act = run.act;
  if (kind === "boss") return [ACTS[act - 1].bossId];
  if (kind === "elite") {
    const elites = ENEMIES.filter((e) => e.act === act && e.tier === "elite");
    const group = [rng.pick(elites).id];
    if (act >= 2 && rng.chance(0.35)) {
      group.push(rng.pick(ENEMIES.filter((e) => e.act === act && e.tier === "normal")).id);
    }
    return group;
  }
  const normals = ENEMIES.filter((e) => e.act === act && e.tier === "normal");
  const row = run.nodeId ? run.map.nodes[run.nodeId].row : 0;
  const count = row < 2 ? rng.int(1, 2) : rng.weighted([1, 2, 3], (n) => [30, 50, 20][n - 1]);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(normals).id);
  // Avoid triple copies of the tankiest foes early.
  return group;
}

export function startCombat(run, kind, enemyIds) {
  const rng = run.rng.combat;
  const ids = enemyIds && enemyIds.length ? enemyIds : pickEnemyGroup(run, kind, rng);
  const combat = {
    kind, turn: 0, over: false, won: false,
    enemies: ids.map((id) => makeEnemy(run, id, rng)),
    hand: [], drawPile: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: run.cls.energy,
    playerBlock: 0, statuses: {}, firstBurnDone: false,
    log: [], floaters: [], shake: 0,
  };
  combat.drawPile = rng.shuffled(run.deck.map((c) => ({ ...c })));
  run.combat = combat;
  // Relic + class opening bonuses.
  const st = combat.statuses;
  const add = (k, v) => { if (v) st[k] = (st[k] || 0) + v; };
  add("strength", relicFx(run, "startStrength"));
  add("dexterity", relicFx(run, "startDex"));
  add("thorns", relicFx(run, "startThorns") + (run.classId === "cantor" ? 3 : 0));
  add("regen", relicFx(run, "startRegen"));
  add("ward", relicFx(run, "startWard"));
  combat.playerBlock += relicFx(run, "startBlock");
  for (const e of combat.enemies) chooseIntent(run, combat, e);
  beginPlayerTurn(run, combat, true);
  return combat;
}

function drawCards(run, combat, n) {
  const rng = run.rng.combat;
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = rng.shuffled(combat.discardPile);
      combat.discardPile = [];
      combat.log.push("Discard pile reshuffled into the draw pile.");
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function beginPlayerTurn(run, combat, first = false) {
  combat.turn += 1;
  const st = combat.statuses;
  // Block falls away unless retained by relic or Shell.
  if (!first) {
    const retain = Math.max(relicFx(run, "retainBlock"), st.shell || 0);
    combat.playerBlock = Math.min(combat.playerBlock, retain);
  }
  // Start-of-turn status ticks for the player.
  if (st.regen) { heal(run, st.regen); st.regen -= 1; if (!st.regen) delete st.regen; }
  if (st.poison) { loseHp(run, st.poison); st.poison -= 1; if (!st.poison) delete st.poison; }
  if (st.burn) { damagePlayer(run, combat, st.burn, null, true); st.burn -= 1; if (!st.burn) delete st.burn; }
  if (run.hp <= 0) return finishCombat(run, combat, false);
  if (st.ward) combat.playerBlock += st.ward;
  if (st.bramble) st.thorns = (st.thorns || 0) + st.bramble;
  if (st.pyre) {
    for (const e of livingEnemies(combat)) applyStatus(run, combat, e, "burn", st.pyre, false);
  }
  combat.maxEnergy = run.cls.energy + relicFx(run, "energyPerTurn") + (st.tide || 0);
  combat.energy = combat.maxEnergy;
  if (first) combat.energy += relicFx(run, "firstTurnEnergy");
  let draw = 5 + relicFx(run, "handSize") + relicFx(run, "drawPerTurn") + (st.insight || 0);
  if (first) {
    draw += relicFx(run, "firstTurnDraw");
    if (run.classId === "oracle") draw += 1;
  }
  drawCards(run, combat, draw);
  combat.log.push("Turn " + combat.turn + " — your move.");
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => !e.dead && e.hp > 0);
}

function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}
function loseHp(run, amount) {
  run.hp -= amount;
}

function applyStatus(run, combat, target, status, amount, fromPlayer = true) {
  if (!amount) return;
  let amt = amount;
  if (fromPlayer && target !== "player") {
    if (status === "burn") {
      amt += relicFx(run, "burnBonus");
      if (run.classId === "bellkeeper" && combat && !combat.firstBurnDone) {
        amt *= 2; combat.firstBurnDone = true;
      }
    }
    if (status === "poison") amt += relicFx(run, "poisonBonus");
    if (status === "chill") amt += relicFx(run, "chillBonus");
  }
  const bag = target === "player" ? combat.statuses : target.statuses;
  bag[status] = (bag[status] || 0) + amt;
  if (bag[status] <= 0) delete bag[status];
}

/** Damage an enemy, honouring Vulnerable and Block. Returns HP lost. */
function damageEnemy(run, combat, enemy, raw, { isAttack = true } = {}) {
  if (enemy.dead) return 0;
  let dmg = raw;
  if (isAttack && enemy.statuses.vulnerable) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const hpLoss = dmg - blocked;
  enemy.hp -= hpLoss;
  enemy.flash = 1; enemy.shake = Math.min(10, 2 + hpLoss * 0.4);
  run.stats.damageDealt += hpLoss;
  if (hpLoss > run.stats.biggestHit) run.stats.biggestHit = hpLoss;
  combat.floaters.push({ targetUid: enemy.uid, text: hpLoss > 0 ? "-" + hpLoss : "Blocked", kind: hpLoss > 0 ? "dmg" : "block", t: 0 });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    run.stats.kills += 1;
    combat.floaters.push({ targetUid: enemy.uid, text: "Slain!", kind: "kill", t: 0 });
    combat.log.push(enemy.name + " is slain.");
  } else {
    maybeBossPhase(run, combat, enemy);
  }
  return hpLoss;
}

/** Damage the player, honouring Block and Thorns (attacker may be null). */
function damagePlayer(run, combat, raw, attacker = null, ignoreBlock = false) {
  let dmg = Math.max(0, raw);
  if (!ignoreBlock) {
    const blocked = Math.min(combat.playerBlock, dmg);
    combat.playerBlock -= blocked;
    dmg -= blocked;
    if (blocked > 0) combat.floaters.push({ targetUid: "player", text: "Blocked " + blocked, kind: "block", t: 0 });
  }
  if (dmg > 0) {
    run.hp -= dmg;
    run.stats.damageTaken += dmg;
    combat.shake = Math.min(12, 3 + dmg * 0.5);
    combat.floaters.push({ targetUid: "player", text: "-" + dmg, kind: "hurt", t: 0 });
  }
  if (attacker && !attacker.dead && combat.statuses.thorns) {
    damageEnemy(run, combat, attacker, combat.statuses.thorns, { isAttack: false });
  }
  if (run.hp <= 0) finishCombat(run, combat, false);
  return dmg;
}

function maybeBossPhase(run, combat, enemy) {
  const def = enemy.def;
  if (!def.phase2 || enemy.phase >= 2) return;
  if (enemy.hp <= enemy.maxHp * def.phase2.at) {
    enemy.phase = 2;
    if (run.ascension >= 4) enemy.hp = Math.min(enemy.maxHp, enemy.hp + Math.round(enemy.maxHp * 0.12));
    for (const [status, amt] of def.phase2.applySelf || []) {
      enemy.statuses[status] = (enemy.statuses[status] || 0) + amt;
    }
    combat.log.push(def.phase2.announce);
    combat.floaters.push({ targetUid: enemy.uid, text: "Phase II!", kind: "kill", t: 0 });
    chooseIntent(run, combat, enemy);
  }
}

function enemyMoves(enemy) {
  return enemy.phase >= 2 && enemy.def.phase2 ? enemy.def.phase2.moves : enemy.def.moves;
}

export function chooseIntent(run, combat, enemy) {
  const rng = run.rng.combat;
  const moves = enemyMoves(enemy);
  let pool = moves;
  // Never the same move three times running; summoners rest between calls.
  const last = enemy.lastMoves;
  if (last.length >= 2 && last[last.length - 1] === last[last.length - 2]) {
    pool = moves.filter((m) => m.label !== last[last.length - 1]);
    if (!pool.length) pool = moves;
  }
  if (livingEnemies(combat).length >= 4) {
    const noSummon = pool.filter((m) => m.kind !== "summon");
    if (noSummon.length) pool = noSummon;
  }
  enemy.intent = rng.pick(pool);
  enemy.lastMoves.push(enemy.intent.label);
  if (enemy.lastMoves.length > 4) enemy.lastMoves.shift();
  return enemy.intent;
}

/** The damage an intent will actually deal right now (per hit). */
export function intentDamage(run, combat, enemy) {
  const m = enemy.intent;
  if (!m || !m.dmg) return 0;
  let dmg = m.dmg + (enemy.statuses.strength || 0);
  if (enemy.def.tier === "normal" && dmg > 2) dmg -= 1;
  if (enemy.statuses.weak) dmg = Math.floor(dmg * 0.75);
  dmg -= enemy.statuses.chill || 0;
  if (run.ascension >= 1 && enemy.def.tier !== "normal") dmg = Math.ceil(dmg * 1.1);
  return Math.max(0, dmg);
}

export function intentText(run, combat, enemy) {
  const m = enemy.intent;
  if (!m) return "";
  switch (m.kind) {
    case "attack": case "special": {
      if (m.dmg) {
        const d = intentDamage(run, combat, enemy);
        return m.hits > 1 ? d + "×" + m.hits : String(d);
      }
      return m.label;
    }
    case "defend": return "+" + (m.block || 0);
    case "buff": return "Buff";
    case "debuff": return "Debuff";
    case "summon": return "Summon";
    default: return m.label;
  }
}

/** Resolve a card's effects. Shared by playCard and potions (fx-shaped). */
function resolveEffects(run, combat, fx, target) {
  const st = combat.statuses;
  if (fx.dmg) {
    const hits = fx.hits || 1;
    const targets = fx.aoe ? livingEnemies(combat) : target ? [target] : [];
    for (let h = 0; h < hits; h++) {
      for (const e of targets) {
        if (e.dead) continue;
        let dmg = fx.dmg + (st.strength || 0);
        if (st.weak) dmg = Math.floor(dmg * 0.75);
        dmg -= st.chill || 0;
        damageEnemy(run, combat, e, Math.max(0, dmg));
      }
    }
  }
  if (fx.block) {
    let block = fx.block + (st.dexterity || 0);
    if (st.frail) block = Math.floor(block * 0.75);
    combat.playerBlock += Math.max(0, block);
    combat.floaters.push({ targetUid: "player", text: "+" + Math.max(0, block) + " Block", kind: "block", t: 0 });
  }
  if (fx.doubleBlock) combat.playerBlock *= 2;
  if (fx.draw) drawCards(run, combat, fx.draw);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) { heal(run, fx.heal); combat.floaters.push({ targetUid: "player", text: "+" + fx.heal + " HP", kind: "heal", t: 0 }); }
  if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; }
  if (fx.selfDmg) loseHp(run, fx.selfDmg);
  if (fx.clearDebuff) {
    for (const k of ["weak", "vulnerable", "frail", "poison", "burn", "chill"]) delete st[k];
  }
  for (const [status, amount, who] of fx.apply || []) {
    if (who === "self") applyStatus(run, combat, "player", status, amount);
    else if (who === "all") for (const e of livingEnemies(combat)) applyStatus(run, combat, e, status, amount);
    else if (who === "enemy" && target) applyStatus(run, combat, target, status, amount);
    else if (who === "player") applyStatus(run, combat, "player", status, amount, false);
  }
}

export function canPlay(run, combat, cardInst) {
  if (!combat || combat.over) return false;
  const def = CARD_BY_ID[cardInst.id];
  return cardStats(def, cardInst.up).cost <= combat.energy;
}

/**
 * Play the card at handIndex, optionally at targetUid.
 * Returns {ok, reason} — never throws on illegal plays.
 */
export function playCard(run, handIndex, targetUid) {
  const combat = run.combat;
  if (!combat || combat.over) return { ok: false, reason: "no-combat" };
  const card = combat.hand[handIndex];
  if (!card) return { ok: false, reason: "no-card" };
  const def = CARD_BY_ID[card.id];
  const s = cardStats(def, card.up);
  if (s.cost > combat.energy) return { ok: false, reason: "energy" };
  let target = null;
  if (cardNeedsTarget(def, card.up)) {
    target = livingEnemies(combat).find((e) => e.uid === targetUid) || livingEnemies(combat)[0] || null;
    if (!target) return { ok: false, reason: "no-target" };
  }
  combat.energy -= s.cost;
  combat.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  combat.log.push("Played " + def.name + (card.up ? "+" : "") + (target ? " on " + target.name : "") + ".");
  resolveEffects(run, combat, s, target);
  if (def.type === "power" || s.exhaust) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  if (run.hp <= 0) finishCombat(run, combat, false);
  else if (!livingEnemies(combat).length) finishCombat(run, combat, true);
  return { ok: true };
}

export function usePotion(run, slot, targetUid) {
  const combat = run.combat;
  const potionId = run.potions[slot];
  if (!potionId) return { ok: false, reason: "empty" };
  if (!combat || combat.over) return { ok: false, reason: "no-combat" };
  const def = POTION_BY_ID[potionId];
  let target = null;
  if (def.fx.target === "enemy" || (def.fx.apply || []).some((a) => a[2] === "enemy")) {
    target = livingEnemies(combat).find((e) => e.uid === targetUid) || livingEnemies(combat)[0] || null;
    if (!target) return { ok: false, reason: "no-target" };
  }
  run.potions[slot] = null;
  run.stats.potionsUsed += 1;
  combat.log.push("Drank " + def.name + ".");
  resolveEffects(run, combat, def.fx, target);
  if (run.hp <= 0) finishCombat(run, combat, false);
  else if (!livingEnemies(combat).length) finishCombat(run, combat, true);
  return { ok: true };
}

function decayStatuses(bag, keys) {
  for (const k of keys) {
    if (bag[k]) { bag[k] -= 1; if (bag[k] <= 0) delete bag[k]; }
  }
}

/** End the player's turn: discard, tick enemy statuses, enemies act. */
export function endTurn(run) {
  const combat = run.combat;
  if (!combat || combat.over) return { ok: false };
  // Discard hand (Retain stays, Ethereal exhausts).
  const kept = [];
  for (const card of combat.hand) {
    const s = cardStats(CARD_BY_ID[card.id], card.up);
    if (s.retain) kept.push(card);
    else if (s.ethereal) combat.exhaustPile.push(card);
    else combat.discardPile.push(card);
  }
  combat.hand = kept;
  if (combat.statuses.ritual) {
    combat.statuses.strength = (combat.statuses.strength || 0) + combat.statuses.ritual;
  }
  decayStatuses(combat.statuses, ["weak", "vulnerable", "frail", "chill"]);

  // Enemy start-of-turn ticks: Burn, Poison, Regen.
  for (const e of livingEnemies(combat)) {
    if (e.statuses.regen) { e.hp = Math.min(e.maxHp, e.hp + e.statuses.regen); decayStatuses(e.statuses, ["regen"]); }
    if (e.statuses.burn) { damageEnemy(run, combat, e, e.statuses.burn, { isAttack: false }); decayStatuses(e.statuses, ["burn"]); }
    if (!e.dead && e.statuses.poison) { damageEnemy(run, combat, e, e.statuses.poison, { isAttack: false }); decayStatuses(e.statuses, ["poison"]); }
  }
  if (!livingEnemies(combat).length) { finishCombat(run, combat, true); return { ok: true }; }

  // Enemies act on their intents.
  for (const e of livingEnemies(combat)) {
    if (combat.over) break;
    e.block = 0;
    const m = e.intent;
    if (m) {
      combat.log.push(e.name + ": " + m.label + ".");
      if (m.dmg) {
        const hits = m.hits || 1;
        for (let h = 0; h < hits; h++) {
          if (combat.over || e.dead) break;
          let dmg = intentDamage(run, combat, e);
          if (combat.statuses.vulnerable) dmg = Math.floor(dmg * 1.5);
          damagePlayer(run, combat, dmg, e);
        }
      }
      if (m.block) e.block += m.block;
      for (const [status, amount, who] of m.apply || []) {
        if (who === "self") e.statuses[status] = (e.statuses[status] || 0) + amount;
        else applyStatus(run, combat, "player", status, amount, false);
      }
      if (m.kind === "summon" && m.summon && livingEnemies(combat).length < 4) {
        const minion = makeEnemy(run, m.summon, run.rng.combat);
        combat.enemies.push(minion);
        chooseIntent(run, combat, minion);
        combat.log.push(e.name + " summons " + minion.name + "!");
      }
    }
    if (e.statuses.ritual) e.statuses.strength = (e.statuses.strength || 0) + e.statuses.ritual;
    decayStatuses(e.statuses, ["weak", "vulnerable", "frail", "chill"]);
    if (!e.dead) chooseIntent(run, combat, e);
  }
  if (combat.over) return { ok: true };
  if (!livingEnemies(combat).length) { finishCombat(run, combat, true); return { ok: true }; }
  beginPlayerTurn(run, combat);
  return { ok: true };
}

function finishCombat(run, combat, won) {
  if (combat.over) return;
  combat.over = true;
  combat.won = won;
  if (!won) {
    run.over = true; run.victory = false;
    combat.log.push("The bell tolls for you.");
    return;
  }
  const rng = run.rng.reward;
  let gold = 0;
  for (const e of combat.enemies) gold += rng.int(e.def.gold[0], e.def.gold[1]);
  gold = Math.round(gold * (1 + relicFx(run, "goldBonus")));
  run.gold += gold;
  run.stats.goldEarned += gold;
  // Post-combat healing from relics.
  let healAmt = relicFx(run, "healAfterCombat");
  if (combat.kind === "elite") { run.stats.elites += 1; healAmt += relicFx(run, "eliteHeal"); }
  if (combat.kind === "boss") { run.stats.bosses += 1; healAmt += relicFx(run, "bossHeal"); }
  if (healAmt) heal(run, healAmt);
  // Rewards: 3 card choices, maybe a potion, a relic from elites/bosses.
  const choices = [];
  const seen = new Set();
  for (let i = 0; i < 12 && choices.length < 3; i++) {
    const c = randomCardReward(run, rng);
    if (!seen.has(c.id)) { seen.add(c.id); choices.push(c.id); }
  }
  let potionId = null;
  if (rng.chance(combat.kind === "normal" ? 0.4 : 0.75)) potionId = randomPotion(rng).id;
  let relicId = null;
  if (combat.kind === "elite") { const r = randomRelic(run, rng, ["common", "uncommon", "rare"]); relicId = r && r.id; }
  if (combat.kind === "boss") { const r = randomRelic(run, rng, ["boss", "rare"]); relicId = r && r.id; }
  run.reward = { gold, choices, potionId, relicId, kind: combat.kind, claimed: false };
}

/** Claim the card reward (or skip with null) plus potion/relic/gold. */
export function claimReward(run, cardId) {
  const reward = run.reward;
  if (!reward || reward.claimed) return { ok: false };
  reward.claimed = true;
  if (cardId) run.deck.push({ uid: uid(), id: cardId, up: false });
  if (reward.potionId) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = reward.potionId;
  }
  if (reward.relicId) gainRelic(run, reward.relicId);
  const kind = reward.kind;
  run.reward = null;
  run.combat = null;
  return { ok: true, kind };
}

// ------------------------------------------------------- shop/rest/events
function priceWithModifiers(run, base) {
  let p = base * (1 - relicFx(run, "shopDiscount"));
  if (run.ascension >= 5) p *= 1.15;
  return Math.max(1, Math.round(p));
}

export function makeShop(run) {
  const rng = run.rng.shop;
  const cards = [];
  const seen = new Set();
  for (let i = 0; i < 20 && cards.length < 5; i++) {
    const c = randomCardReward(run, rng);
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    const band = SHOP_PRICES.card[c.rarity] || SHOP_PRICES.card.common;
    cards.push({ cardId: c.id, price: priceWithModifiers(run, rng.int(band[0], band[1])), sold: false });
  }
  const relics = [];
  for (let i = 0; i < 10 && relics.length < 3; i++) {
    const r = randomRelic(run, rng, ["common", "uncommon", "rare"]);
    if (!r || relics.some((x) => x.relicId === r.id)) continue;
    const band = SHOP_PRICES.relic[r.rarity] || SHOP_PRICES.relic.common;
    relics.push({ relicId: r.id, price: priceWithModifiers(run, rng.int(band[0], band[1])), sold: false });
  }
  const potions = [];
  for (let i = 0; i < 3; i++) {
    const p = randomPotion(rng);
    const band = SHOP_PRICES.potion[p.rarity] || SHOP_PRICES.potion.common;
    potions.push({ potionId: p.id, price: priceWithModifiers(run, rng.int(band[0], band[1])), sold: false });
  }
  return {
    cards, relics, potions,
    removePrice: priceWithModifiers(run, SHOP_PRICES.removeBase + run.removals * SHOP_PRICES.removeStep),
  };
}

export function buyShopItem(run, kind, index) {
  const shop = run.shop;
  if (!shop) return { ok: false, reason: "no-shop" };
  const list = kind === "card" ? shop.cards : kind === "relic" ? shop.relics : shop.potions;
  const item = list[index];
  if (!item || item.sold) return { ok: false, reason: "sold" };
  if (run.gold < item.price) return { ok: false, reason: "gold" };
  if (kind === "potion" && run.potions.indexOf(null) < 0) return { ok: false, reason: "slots" };
  run.gold -= item.price;
  run.stats.goldSpent += item.price;
  item.sold = true;
  if (kind === "card") run.deck.push({ uid: uid(), id: item.cardId, up: false });
  if (kind === "relic") gainRelic(run, item.relicId);
  if (kind === "potion") run.potions[run.potions.indexOf(null)] = item.potionId;
  return { ok: true };
}

export function removeCardAtShop(run, deckIndex) {
  const shop = run.shop;
  if (!shop) return { ok: false, reason: "no-shop" };
  if (run.gold < shop.removePrice) return { ok: false, reason: "gold" };
  if (deckIndex < 0 || deckIndex >= run.deck.length) return { ok: false, reason: "index" };
  if (run.deck.length <= 5) return { ok: false, reason: "deck-too-small" };
  run.gold -= shop.removePrice;
  const [removed] = run.deck.splice(deckIndex, 1);
  run.removals += 1;
  shop.removePrice = priceWithModifiers(run, SHOP_PRICES.removeBase + run.removals * SHOP_PRICES.removeStep);
  return { ok: true, removed };
}

export function restHeal(run) {
  const amount = Math.round(run.maxHp * 0.3 * (1 + relicFx(run, "restHealBonus")));
  run.stats.restsTaken += 1;
  heal(run, amount);
  return amount;
}

export function restUpgrade(run, deckIndex) {
  const card = run.deck[deckIndex];
  if (!card || card.up) return { ok: false };
  card.up = true;
  run.stats.upgradesMade += 1;
  return { ok: true, card };
}

export function makeEvent(run) {
  const rng = run.rng.event;
  const pool = EVENTS.filter((e) => e.acts.includes(run.act));
  const def = rng.pick(pool.length ? pool : EVENTS);
  run.stats.eventsSeen += 1;
  return { def, resolved: false, resultText: null, fight: null };
}

export function chooseEvent(run, choiceIndex) {
  const ev = run.event;
  if (!ev || ev.resolved) return { ok: false };
  const choice = ev.def.choices[choiceIndex];
  if (!choice) return { ok: false };
  const o = choice.outcome || {};
  const rng = run.rng.event;
  const gained = [];
  if (o.gamble) {
    if (run.gold >= o.gamble.stake) {
      if (rng.chance(0.5)) { run.gold += o.gamble.prize - o.gamble.stake; gained.push("+" + o.gamble.prize + " Gold"); }
      else { run.gold -= o.gamble.stake; gained.push("-" + o.gamble.stake + " Gold"); }
    } else gained.push("You cannot cover the stake; the ghosts shrug.");
  }
  if (o.gold) {
    run.gold = Math.max(0, run.gold + o.gold);
    if (o.gold > 0) run.stats.goldEarned += o.gold;
    gained.push((o.gold > 0 ? "+" : "") + o.gold + " Gold");
  }
  if (o.maxHp) { run.maxHp += o.maxHp; run.hp += o.maxHp; gained.push("+" + o.maxHp + " Max HP"); }
  if (o.heal) { heal(run, o.heal); gained.push("Healed " + o.heal + " HP"); }
  if (o.hurt) { loseHp(run, o.hurt); gained.push("Lost " + o.hurt + " HP"); }
  if (o.card) {
    const c = randomCardReward(run, rng);
    run.deck.push({ uid: uid(), id: c.id, up: false });
    gained.push("Gained card: " + c.name);
  }
  if (o.relic) {
    const r = randomRelic(run, rng, ["common", "uncommon", "rare"]);
    if (r) { gainRelic(run, r.id); gained.push("Gained relic: " + r.name); }
    else { run.gold += 50; gained.push("+50 Gold (no relics left)"); }
  }
  if (o.potion) {
    const p = randomPotion(rng);
    const slot = run.potions.indexOf(null);
    if (slot >= 0) { run.potions[slot] = p.id; gained.push("Gained potion: " + p.name); }
    else gained.push("Potion slots full — left behind.");
  }
  if (o.upgrade) {
    const candidates = run.deck.filter((c) => !c.up);
    if (candidates.length) {
      const c = rng.pick(candidates);
      c.up = true;
      gained.push("Upgraded: " + CARD_BY_ID[c.id].name + "+");
    }
  }
  if (o.remove && run.deck.length > 5) {
    const idx = rng.int(0, run.deck.length - 1);
    const [removed] = run.deck.splice(idx, 1);
    gained.push("Removed: " + CARD_BY_ID[removed.id].name);
  }
  ev.resolved = true;
  ev.resultText = o.text || "";
  ev.gained = gained;
  if (run.hp <= 0) { run.over = true; run.victory = false; }
  if (o.fight && run.hp > 0) {
    ev.fight = o.fight;
    startCombat(run, o.fight);
    return { ok: true, fight: o.fight, gained };
  }
  return { ok: true, gained };
}

export function makeTreasure(run) {
  const rng = run.rng.reward;
  const gold = rng.int(35, 75);
  const r = randomRelic(run, rng, ["common", "uncommon", "rare"]);
  return { gold, relicId: r ? r.id : null, opened: false };
}

export function openTreasure(run) {
  const t = run.treasure;
  if (!t || t.opened) return { ok: false };
  t.opened = true;
  run.gold += t.gold;
  run.stats.goldEarned += t.gold;
  if (t.relicId) gainRelic(run, t.relicId);
  return { ok: true, gold: t.gold, relicId: t.relicId };
}

/** Deck composition summary for HUD / results screens. */
export function deckSummary(run) {
  const byType = { attack: 0, skill: 0, power: 0 };
  let upgraded = 0;
  for (const c of run.deck) {
    const def = CARD_BY_ID[c.id];
    if (def && byType[def.type] !== undefined) byType[def.type] += 1;
    if (c.up) upgraded += 1;
  }
  return { total: run.deck.length, upgraded, ...byType };
}

// ------------------------------------------------------------- achievements
// Checked at the end of a run (and safe to call any time): each entry is a
// small story the tower tells about how this particular climb went.
export const ACHIEVEMENTS = [
  { id: "first_blood", name: "First Toll", desc: "Slay your first enemy.", test: (run) => run.stats.kills >= 1 },
  { id: "elite_hunter", name: "Elite Hunter", desc: "Defeat 3 elites in one run.", test: (run) => run.stats.elites >= 3 },
  { id: "boss_slayer", name: "Bell Breaker", desc: "Defeat a boss.", test: (run) => run.stats.bosses >= 1 },
  { id: "ninth_rung", name: "The Ninth Rung True", desc: "Conquer the tower.", test: (run) => run.victory },
  { id: "rich", name: "Ash Market Regular", desc: "Hold 400 Gold at once.", test: (run) => run.gold >= 400 },
  { id: "lean_deck", name: "Lean and True", desc: "Finish with a deck of 12 or fewer cards.", test: (run) => run.deck.length <= 12 },
  { id: "big_deck", name: "Collector", desc: "Finish with a deck of 30 or more cards.", test: (run) => run.deck.length >= 30 },
  { id: "relic_hoard", name: "Relic Hoard", desc: "Hold 8 or more relics.", test: (run) => run.relics.length >= 8 },
  { id: "big_hit", name: "Deafening", desc: "Deal 30+ damage with a single hit.", test: (run) => run.stats.biggestHit >= 30 },
  { id: "untouched_act", name: "Through the Fire", desc: "Reach Act III.", test: (run) => run.act >= 3 },
  { id: "ascendant", name: "White Heat", desc: "Win on Ascension 3 or higher.", test: (run) => run.victory && run.ascension >= 3 },
  { id: "potion_master", name: "Alchemist", desc: "Drink 5 potions in one run.", test: (run) => run.stats.potionsUsed >= 5 },
  { id: "smith", name: "Bell-Smith", desc: "Upgrade 4 cards in one run.", test: (run) => run.stats.upgradesMade >= 4 },
  { id: "storyteller", name: "Storyteller", desc: "Witness 6 events in one run.", test: (run) => run.stats.eventsSeen >= 6 },
  { id: "survivor", name: "By a Thread", desc: "Win with 10 or less HP remaining.", test: (run) => run.victory && run.hp <= 10 },
  { id: "full_health", name: "Unburned", desc: "Win at full health.", test: (run) => run.victory && run.hp >= run.maxHp },
];

export function checkAchievements(run) {
  return ACHIEVEMENTS.filter((a) => {
    try { return a.test(run); } catch { return false; }
  });
}

// --------------------------------------------------------------- save/load
// A run can be suspended between rooms (on the map) and resumed later.
// Only plain data crosses the boundary: RNG stream states are saved so the
// resumed tower is exactly the tower that was left.
export function serializeRun(run) {
  const rngState = {};
  for (const [name, stream] of Object.entries(run.rng)) {
    rngState[name] = { seedLabel: stream.seedLabel, state: stream.state, calls: stream.calls };
  }
  return {
    version: 1,
    seed: run.seed, daily: run.daily, ascension: run.ascension,
    classId: run.classId, hp: run.hp, maxHp: run.maxHp, gold: run.gold,
    deck: run.deck, relics: run.relics, potions: run.potions,
    act: run.act, floor: run.floor, nodeId: run.nodeId, path: run.path,
    removals: run.removals, stats: run.stats, map: run.map, rngState,
  };
}

export function deserializeRun(data) {
  if (!data || data.version !== 1 || !CLASS_BY_ID[data.classId]) return null;
  const run = createRun({
    classId: data.classId, seed: data.seed,
    ascension: data.ascension, daily: data.daily,
  });
  run.hp = data.hp; run.maxHp = data.maxHp; run.gold = data.gold;
  run.deck = data.deck; run.relics = data.relics; run.potions = data.potions;
  run.act = data.act; run.floor = data.floor;
  run.nodeId = data.nodeId; run.path = data.path || [];
  run.removals = data.removals || 0;
  run.stats = { ...run.stats, ...data.stats };
  run.map = data.map;
  for (const [name, saved] of Object.entries(data.rngState || {})) {
    if (run.rng[name]) {
      run.rng[name].seedLabel = saved.seedLabel;
      run.rng[name].state = saved.state;
      run.rng[name].calls = saved.calls;
    }
  }
  run.combat = null; run.reward = null; run.shop = null;
  run.event = null; run.treasure = null;
  run.over = false; run.victory = false;
  return run;
}
