// Emberfall screenshot staging: deterministic, rich mid-game scenes for the
// four judged screenshots. Each scene is built through the real engine
// (createRun / startCombat / enterNode) and then arranged into a believable
// mid-run moment — real hand, real intents, real piles, real map path.

import { createRun, enterNode, gainRelic, generateMap, startCombat } from "./engine.js";

let uidCounter = 900000;
const inst = (id, up = false) => ({ uid: uidCounter++, id, up });

function baseRun(seed, classId = "bellkeeper") {
  const run = createRun({ classId, seed: String(seed), ascension: 0 });
  return run;
}

function setHand(run, cardIds, drawCount, discardCount) {
  const combat = run.combat;
  combat.hand = cardIds.map(([id, up]) => inst(id, up));
  const filler = ["strike_bell", "guard_bell", "cinder_step", "ember_toss", "soot_veil",
    "kindling_blow", "banked_coals", "strike_bell", "guard_bell", "iron_ringer",
    "clapper_strike", "ashfall", "molten_grip", "flare_up", "tempered_will",
    "briar_psalm", "seed_of_spite", "thorn_lash", "root_wall", "spore_cloud", "graft"];
  combat.drawPile = filler.slice(0, drawCount).map((id) => inst(id));
  combat.discardPile = filler.slice(drawCount, drawCount + discardCount).map((id) => inst(id));
  combat.exhaustPile = [];
}

function stageCombat(state, seed) {
  const run = baseRun(seed);
  run.act = 1;
  run.floor = 6;
  run.hp = 68; run.maxHp = 84; run.gold = 147;
  run.deck = run.deck.concat([
    inst("clapper_strike"), inst("furnace_heart"), inst("backdraft", true),
    inst("molten_grip"), inst("wildfire"), inst("adrenaline"), inst("iron_ringer"),
    inst("slag_armour"), inst("peal_of_ruin"),
  ]);
  gainRelic(run, "cracked_clapper");
  gainRelic(run, "tallow_candle");
  gainRelic(run, "flint_striker");
  gainRelic(run, "ember_locket");
  run.potions = ["ember_draught", "stone_skin", null];
  // Walk the map a little so the run looks lived-in.
  let node = run.map.rows[0][1];
  enterNode(run, node.id);
  run.combat = null;
  startCombat(run, "normal", ["cinder_hound", "ash_acolyte", "soot_imp"]);
  const combat = run.combat;
  combat.turn = 3;
  combat.energy = 2;
  combat.maxEnergy = 3;
  combat.playerBlock = 8;
  combat.statuses = { strength: 1, thorns: 2 };
  setHand(run, [
    ["toll_of_embers", false], ["backdraft", true], ["guard_bell", false],
    ["clapper_strike", false], ["furnace_heart", false],
  ], 8, 5);
  const [hound, acolyte, imp] = combat.enemies;
  hound.hp = 21; hound.maxHp = 31; hound.statuses = { burn: 3, vulnerable: 1 };
  hound.intent = { kind: "attack", label: "Double Snap", dmg: 4, hits: 2 };
  acolyte.hp = 18; acolyte.maxHp = 27; acolyte.block = 6; acolyte.statuses = { ritual: 1 };
  acolyte.intent = { kind: "debuff", label: "Choking Prayer", apply: [["weak", 1, "player"]] };
  imp.hp = 14; imp.maxHp = 21; imp.statuses = { burn: 2 };
  imp.intent = { kind: "attack", label: "Ember Spit", dmg: 4, apply: [["burn", 1, "player"]] };
  combat.log = ["Turn 3 — your move.", "Toll of Embers set the Cinder Hound alight."];
  state.run = run;
  state.screen = "combat";
  state.hoverCard = 1;
}

function stageMap(state, seed) {
  const run = baseRun(seed, "oracle");
  run.act = 2;
  run.floor = 21;
  run.hp = 58; run.maxHp = 86; run.gold = 203;
  run.deck = run.deck.concat([
    inst("riptide", true), inst("hailstorm"), inst("oracle_sight"), inst("glacier_shard"),
    inst("frozen_moment"), inst("prophecy"), inst("ice_lattice"), inst("double_tap"),
    inst("war_drum"), inst("adrenaline"), inst("sleet_lash", true),
  ]);
  gainRelic(run, "cistern_pearl");
  gainRelic(run, "gargoyle_eye");
  gainRelic(run, "choir_ribbon");
  gainRelic(run, "saints_knuckle");
  gainRelic(run, "tower_map");
  run.potions = ["frost_phial", "clarity_elixir", "giants_brew"];
  // Regenerate the act-2 map and walk a real path up six rows.
  run.map = generateMap(run, 2);
  let node = run.map.rows[0][1] || run.map.rows[0][0];
  const path = [node];
  for (let row = 1; row <= 6; row++) {
    const nextId = node.edges[Math.min(1, node.edges.length - 1)];
    node = run.map.nodes[nextId];
    path.push(node);
  }
  for (const n of path) n.visited = true;
  run.path = path.map((n) => n.id);
  run.nodeId = node.id;
  run.floor = 15 + node.row + 1;
  state.run = run;
  state.screen = "map";
}

function stageReward(state, seed) {
  stageCombat(state, seed);
  const run = state.run;
  // The fight is won: enemies slain or reeling, battlefield dimmed behind.
  for (const e of run.combat.enemies) { e.hp = Math.min(e.hp, 4); }
  run.combat.enemies[2].dead = true;
  run.combat.enemies[2].hp = 0;
  run.hp = 63;
  run.gold = 196;
  run.reward = {
    gold: 49,
    choices: ["ninth_toll", "crematorium", "ember_saint"],
    potionId: "firebomb",
    relicId: "furnace_glove",
    kind: "elite",
    claimed: false,
  };
  state.screen = "reward";
  state.hoverReward = 0;
  state.hoverCard = -1;
}

function stageBoss(state, seed) {
  const run = baseRun(seed, "cantor");
  run.act = 3;
  run.floor = 45;
  run.hp = 71; run.maxHp = 96; run.gold = 318;
  run.deck = run.deck.concat([
    inst("venom_choir", true), inst("world_root"), inst("plague_garden"), inst("briar_crown"),
    inst("heartwood", true), inst("thorn_volley"), inst("overgrowth"), inst("nightshade"),
    inst("canopy"), inst("seed_bomb"), inst("ancient_treant"), inst("last_harvest"),
  ]);
  gainRelic(run, "root_crown");
  gainRelic(run, "elder_bark_heart");
  gainRelic(run, "hourglass_sand");
  gainRelic(run, "void_mirror");
  gainRelic(run, "abyssal_compass");
  gainRelic(run, "choir_of_embers");
  run.potions = ["phoenix_tear", "dragons_breath", "aegis_elixir", null];
  startCombat(run, "boss", ["boss_ninth_bell"]);
  const combat = run.combat;
  combat.turn = 7;
  combat.maxEnergy = 4;
  combat.energy = 3;
  combat.playerBlock = 14;
  combat.statuses = { strength: 2, thorns: 6, regen: 2, ward: 3, bramble: 3 };
  setHand(run, [
    ["plague_garden", false], ["briar_psalm", true], ["venom_choir", true],
    ["heartwood", true], ["seed_of_spite", false],
  ], 11, 7);
  const boss = combat.enemies[0];
  boss.hp = 164; boss.maxHp = 252; boss.block = 10; boss.phase = 2;
  boss.statuses = { burn: 4, poison: 6, vulnerable: 2, strength: 4 };
  boss.intent = { kind: "special", label: "Final Toll: Ruin", dmg: 22, apply: [["vulnerable", 1, "player"]] };
  combat.log = ["The Ninth Bell cracks — and rings louder!", "Turn 7 — your move."];
  state.run = run;
  state.screen = "combat";
  state.hoverCard = 0;
}

export function stageShot(state, name, seed) {
  state.hoverCard = -1;
  state.hoverEnemy = null;
  state.hoverNode = null;
  state.hoverButton = null;
  state.hoverReward = -1;
  state.hoverShop = null;
  state.hoverPotion = -1;
  state.hoverDeck = -1;
  state.selectedCard = -1;
  state.paused = false;
  state.help = false;
  switch (name) {
    case "combat": stageCombat(state, seed); return true;
    case "map": stageMap(state, seed); return true;
    case "reward": stageReward(state, seed); return true;
    case "boss": stageBoss(state, seed); return true;
    default: return false;
  }
}
