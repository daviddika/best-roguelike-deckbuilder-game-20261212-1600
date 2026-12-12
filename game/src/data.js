// Emberfall: Ashes of the Ninth Bell — all game content.
//
// Everything named here is original to this game: the three bell-keepers,
// their cards, the relics of the burning tower, its inhabitants, and the
// strange rooms between floors. The engine reads these tables; the renderer
// only ever displays them. Card rules text is generated from the numbers by
// describeCard() so an upgraded card can never disagree with its own text.

// ---------------------------------------------------------------- statuses
// kind: "buff" (good for the bearer) or "debuff". decay describes how stacks
// fall off, which the engine implements in tickStatuses().
export const STATUSES = {
  burn:       { name: "Burn",       kind: "debuff", icon: "flame",   color: "#ff7a33", decay: "turn",   desc: "At the start of the bearer's turn, take damage equal to Burn, then lose 1 Burn." },
  chill:      { name: "Chill",      kind: "debuff", icon: "snow",    color: "#7fd4ff", decay: "turn",   desc: "Attacks deal 1 less damage per Chill (minimum 0). Lose 1 Chill each turn." },
  weak:       { name: "Weak",       kind: "debuff", icon: "droop",   color: "#c9a86a", decay: "turn",   desc: "Attacks deal 25% less damage. Lose 1 Weak each turn." },
  vulnerable: { name: "Vulnerable", kind: "debuff", icon: "crack",   color: "#ff5d73", decay: "turn",   desc: "Takes 50% more damage from attacks. Lose 1 Vulnerable each turn." },
  frail:      { name: "Frail",      kind: "debuff", icon: "web",     color: "#b8a6d9", decay: "turn",   desc: "Gains 25% less Block from cards. Lose 1 Frail each turn." },
  poison:     { name: "Poison",     kind: "debuff", icon: "drop",    color: "#8ee06a", decay: "turn",   desc: "At the start of the bearer's turn, lose HP equal to Poison, then lose 1 Poison. Ignores Block." },
  strength:   { name: "Strength",   kind: "buff",   icon: "fist",    color: "#ffb347", decay: "none",   desc: "Attacks deal 1 more damage per Strength." },
  dexterity:  { name: "Dexterity",  kind: "buff",   icon: "feather", color: "#8fe3c0", decay: "none",   desc: "Cards grant 1 more Block per Dexterity." },
  thorns:     { name: "Thorns",     kind: "buff",   icon: "thorn",   color: "#a4d65e", decay: "none",   desc: "When struck by an attack, the attacker takes damage equal to Thorns." },
  regen:      { name: "Regen",      kind: "buff",   icon: "leaf",    color: "#6fe08a", decay: "turn",   desc: "Heal HP equal to Regen at the start of the turn, then lose 1 Regen." },
  ward:       { name: "Ward",       kind: "buff",   icon: "shield",  color: "#9fc7ff", decay: "none",   desc: "Gain Block equal to Ward at the start of each turn." },
  pyre:       { name: "Pyre",       kind: "buff",   icon: "pyre",    color: "#ff9a3d", decay: "none",   desc: "At the start of your turn, apply Burn equal to Pyre to ALL enemies." },
  tide:       { name: "Tide",       kind: "buff",   icon: "wave",    color: "#5ec8e6", decay: "none",   desc: "Gain 1 extra Energy at the start of each turn per Tide." },
  insight:    { name: "Insight",    kind: "buff",   icon: "eye",     color: "#d9b8ff", decay: "none",   desc: "Draw 1 extra card at the start of each turn per Insight." },
  bramble:    { name: "Bramble",    kind: "buff",   icon: "bramble", color: "#7bc96f", decay: "none",   desc: "At the start of your turn, gain Thorns equal to Bramble." },
  ritual:     { name: "Ritual",     kind: "buff",   icon: "moon",    color: "#c792ff", decay: "none",   desc: "Gain 1 Strength at the end of each turn per Ritual." },
  shell:      { name: "Shell",      kind: "buff",   icon: "shell",   color: "#d8c9a3", decay: "none",   desc: "Block is not removed at the start of the turn (up to Shell retained)." },
};

// ------------------------------------------------------------------ classes
export const CLASSES = [
  {
    id: "bellkeeper", name: "Ashen Bellkeeper", title: "Keeper of the Ninth Bell",
    hp: 84, energy: 3, gold: 99, color: "#ff8a3d", accent: "#ffd166",
    passive: "Kindled Toll: the first Burn you apply each combat is doubled.",
    flavor: "She rang the ninth bell when the tower caught, and has been climbing toward the sound ever since. The fire follows her like a dog that remembers being fed.",
    playstyle: "Burn, Strength and heavy single strikes. Slow to start, impossible to put out.",
    deck: ["strike_bell", "strike_bell", "strike_bell", "strike_bell", "guard_bell", "guard_bell", "guard_bell", "guard_bell", "toll_of_embers", "cinder_step"],
    silhouette: "keeper",
  },
  {
    id: "oracle", name: "Cistern Oracle", title: "Voice of the Drowned Stair",
    hp: 78, energy: 3, gold: 99, color: "#4fc3e8", accent: "#b8ecff",
    passive: "Deep Current: draw 1 extra card on the first turn of each combat.",
    flavor: "The tower's cisterns flooded upward the night of the fire, and something in the black water taught her to read tomorrow in ripples. She climbs to ask it one last question.",
    playstyle: "Chill, card draw and cheap cycling. Drowns enemies in options, then in water.",
    deck: ["strike_oracle", "strike_oracle", "strike_oracle", "strike_oracle", "guard_oracle", "guard_oracle", "guard_oracle", "guard_oracle", "cold_reading", "undertow"],
    silhouette: "oracle",
  },
  {
    id: "cantor", name: "Thorn Cantor", title: "Singer of the Overgrown Chapel",
    hp: 90, energy: 3, gold: 99, color: "#7bc96f", accent: "#d8f3a5",
    passive: "Rooted Hymn: gain 3 Thorns at the start of each combat.",
    flavor: "His chapel burned; the garden did not. He sings the old responses and the briars answer in harmony, and everything that bites him learns the words.",
    playstyle: "Poison, Thorns and enormous Block. Wins by still being there when the song ends.",
    deck: ["strike_cantor", "strike_cantor", "strike_cantor", "strike_cantor", "guard_cantor", "guard_cantor", "guard_cantor", "guard_cantor", "briar_psalm", "seed_of_spite"],
    silhouette: "cantor",
  },
];

// --------------------------------------------------------------------- acts
export const ACTS = [
  {
    n: 1, name: "Act I — The Smouldering Floors", short: "Smouldering Floors",
    subtitle: "Kitchens, chapels and store-rooms, still warm from the first night.",
    floors: 15,
    palette: { skyTop: "#2b1410", skyMid: "#4a1f14", skyBot: "#1a0d0a", far: "#3a1c12", mid: "#2a140e", floor: "#241209", trim: "#ff8a3d", glow: "#ffb347", fog: "rgba(255,138,61,0.10)" },
    bossId: "boss_furnace_warden",
  },
  {
    n: 2, name: "Act II — The Drowned Galleries", short: "Drowned Galleries",
    subtitle: "Flooded archives where the water rose to argue with the fire, and both stayed.",
    floors: 15,
    palette: { skyTop: "#0d1b26", skyMid: "#14303f", skyBot: "#08121a", far: "#16303f", mid: "#10242f", floor: "#0b1a22", trim: "#4fc3e8", glow: "#9fe3ff", fog: "rgba(79,195,232,0.10)" },
    bossId: "boss_cistern_mother",
  },
  {
    n: 3, name: "Act III — The Belfry of Ash", short: "Belfry of Ash",
    subtitle: "Nine bells, eight silent. The ninth is still deciding what it thinks of you.",
    floors: 15,
    palette: { skyTop: "#1c1026", skyMid: "#33194a", skyBot: "#120a1a", far: "#2c1840", mid: "#20122e", floor: "#170d20", trim: "#c792ff", glow: "#e3c2ff", fog: "rgba(199,146,255,0.10)" },
    bossId: "boss_ninth_bell",
  },
];

// Ascension-style difficulty ladder, selectable before a run.
export const ASCENSIONS = [
  { level: 0, name: "Pilgrim", desc: "The tower as it first burned." },
  { level: 1, name: "Soot", desc: "Elites hit harder (+10% enemy damage)." },
  { level: 2, name: "Cinders", desc: "Enemies have +8% HP." },
  { level: 3, name: "Backdraft", desc: "Start each act with 8 less HP healed between acts." },
  { level: 4, name: "Flashover", desc: "Bosses gain a second wind at half HP." },
  { level: 5, name: "White Heat", desc: "All of the above, and shops charge 15% more." },
];

// Shop pricing bands (gold), before ascension/relic modifiers.
export const SHOP_PRICES = {
  card: { common: [45, 60], uncommon: [68, 86], rare: [135, 165] },
  relic: { common: [140, 170], uncommon: [185, 225], rare: [260, 310], boss: [300, 340] },
  potion: { common: [48, 58], uncommon: [72, 86], rare: [98, 118] },
  removeBase: 75, removeStep: 25,
};

export const RARITY_COLORS = {
  common: "#b8ab90", uncommon: "#5ec8e6", rare: "#ffd166", boss: "#ff7a5c",
};

// -------------------------------------------------------------------- cards
// C(id, name, class, rarity, type, cost, effects, upgrade, flavor, motif)
// effects keys: dmg, hits, aoe, block, draw, energy, heal, gold, exhaust,
// ethereal (exhausts if left in hand), retain, selfDmg, doubleBlock,
// clearDebuff, apply: [[status, amount, "enemy"|"self"|"all"], ...]
const C = (id, name, cls, rarity, type, cost, fx, up, flavor, motif) =>
  ({ id, name, cls, rarity, type, cost, ...fx, up: up || {}, flavor, motif });

export const CARDS = [
  // ------------------------------------------------ Ashen Bellkeeper (30)
  C("strike_bell", "Tolling Strike", "bellkeeper", "common", "attack", 1, { dmg: 6 }, { dmg: 9 }, "Every bell in the tower answers, whether it wants to or not.", "bell"),
  C("guard_bell", "Ashen Guard", "bellkeeper", "common", "skill", 1, { block: 5 }, { block: 8 }, "Ash is just armour that has already survived the fire.", "shield"),
  C("toll_of_embers", "Toll of Embers", "bellkeeper", "common", "attack", 1, { dmg: 5, apply: [["burn", 2, "enemy"]] }, { dmg: 7, apply: [["burn", 3, "enemy"]] }, "The note arrives warm. It stays warmer.", "bell"),
  C("cinder_step", "Cinder Step", "bellkeeper", "common", "skill", 1, { block: 4, draw: 1 }, { block: 6, draw: 1 }, "Walk where the floor has already finished burning.", "boot"),
  C("kindling_blow", "Kindling Blow", "bellkeeper", "common", "attack", 1, { dmg: 8, apply: [["burn", 1, "self"]] }, { dmg: 11 }, "Feed the fire a little of yourself. It remembers generosity.", "axe"),
  C("soot_veil", "Soot Veil", "bellkeeper", "common", "skill", 1, { block: 6, apply: [["weak", 1, "enemy"]] }, { block: 8, apply: [["weak", 2, "enemy"]] }, "Hard to aim at a woman who is mostly smoke.", "veil"),
  C("ember_toss", "Ember Toss", "bellkeeper", "common", "attack", 0, { dmg: 3, apply: [["burn", 1, "enemy"]] }, { dmg: 5, apply: [["burn", 2, "enemy"]] }, "A coal, a flick, a small and personal sunrise.", "coal"),
  C("iron_ringer", "Iron Ringer", "bellkeeper", "common", "attack", 2, { dmg: 12 }, { dmg: 16 }, "The clapper was never meant for this. Neither was she.", "hammer"),
  C("banked_coals", "Banked Coals", "bellkeeper", "common", "skill", 1, { block: 7, retain: true }, { block: 10, retain: true }, "Patience, raked over and kept glowing until morning.", "coal"),
  C("flare_up", "Flare Up", "bellkeeper", "common", "skill", 0, { apply: [["burn", 3, "enemy"]], exhaust: true }, { apply: [["burn", 5, "enemy"]], exhaust: true }, "Oil, memory, and a very short fuse.", "flame"),
  C("clapper_strike", "Clapper Strike", "bellkeeper", "uncommon", "attack", 1, { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }, "Ding. Dong. Ding. Dong. The tower keeps time in bruises.", "bell"),
  C("furnace_heart", "Furnace Heart", "bellkeeper", "uncommon", "power", 1, { apply: [["pyre", 1, "self"]] }, { apply: [["pyre", 2, "self"]] }, "Her pulse has a draught and a chimney now.", "heart"),
  C("backdraft", "Backdraft", "bellkeeper", "uncommon", "attack", 2, { dmg: 9, aoe: true, apply: [["burn", 2, "all"]] }, { dmg: 12, aoe: true, apply: [["burn", 3, "all"]] }, "Open the wrong door and the whole room inhales fire.", "door"),
  C("tempered_will", "Tempered Will", "bellkeeper", "uncommon", "skill", 1, { block: 5, apply: [["strength", 1, "self"]] }, { block: 7, apply: [["strength", 2, "self"]] }, "Steel is iron that survived an argument with heat.", "anvil"),
  C("ashfall", "Ashfall", "bellkeeper", "uncommon", "skill", 1, { apply: [["weak", 2, "all"], ["vulnerable", 1, "all"]] }, { apply: [["weak", 2, "all"], ["vulnerable", 2, "all"]] }, "It snows grey in the tower, and everything coughs.", "ash"),
  C("molten_grip", "Molten Grip", "bellkeeper", "uncommon", "attack", 1, { dmg: 7, apply: [["vulnerable", 2, "enemy"]] }, { dmg: 9, apply: [["vulnerable", 3, "enemy"]] }, "She leaves handprints in things that used to be solid.", "hand"),
  C("second_wind_bell", "Second Wind", "bellkeeper", "uncommon", "skill", 1, { heal: 4, draw: 1, exhaust: true }, { heal: 7, draw: 1, exhaust: true }, "Breathe in. The smoke is thinner up here. Mostly.", "wind"),
  C("peal_of_ruin", "Peal of Ruin", "bellkeeper", "uncommon", "attack", 2, { dmg: 6, hits: 3 }, { dmg: 7, hits: 3 }, "Three bells, three floors, one very bad minute.", "bell"),
  C("slag_armour", "Slag Armour", "bellkeeper", "uncommon", "power", 2, { apply: [["ward", 4, "self"]] }, { apply: [["ward", 6, "self"]] }, "What the furnace rejects, she wears.", "armour"),
  C("wildfire", "Wildfire", "bellkeeper", "uncommon", "attack", 1, { dmg: 5, aoe: true, apply: [["burn", 3, "all"]], exhaust: true }, { dmg: 7, aoe: true, apply: [["burn", 4, "all"]], exhaust: true }, "It only needs to be lit once. Then it has ideas.", "flame"),
  C("bellows_breath", "Bellows Breath", "bellkeeper", "uncommon", "skill", 1, { energy: 1, draw: 1, exhaust: true }, { energy: 2, draw: 1, exhaust: true }, "In through the nose, out through the forge.", "bellows"),
  C("crematorium", "Crematorium", "bellkeeper", "rare", "attack", 3, { dmg: 18, aoe: true, apply: [["burn", 4, "all"]] }, { dmg: 24, aoe: true, apply: [["burn", 5, "all"]] }, "The tower had one room nobody visited twice. She visits professionally.", "pyre"),
  C("ninth_toll", "The Ninth Toll", "bellkeeper", "rare", "attack", 2, { dmg: 10, apply: [["burn", 6, "enemy"]] }, { dmg: 13, apply: [["burn", 8, "enemy"]] }, "Eight bells mourn. The ninth one collects.", "bell"),
  C("phoenix_ash", "Phoenix Ash", "bellkeeper", "rare", "skill", 2, { heal: 10, apply: [["strength", 2, "self"]], exhaust: true }, { heal: 14, apply: [["strength", 3, "self"]], exhaust: true }, "Rise, briefly, in the shape of your worst day.", "phoenix"),
  C("inferno_rite", "Inferno Rite", "bellkeeper", "rare", "power", 3, { apply: [["pyre", 3, "self"], ["strength", 1, "self"]] }, { cost: 2, apply: [["pyre", 3, "self"], ["strength", 1, "self"]] }, "The liturgy is short: burn, and be witnessed.", "rite"),
  C("anvil_drop", "Anvil Drop", "bellkeeper", "rare", "attack", 2, { dmg: 20, exhaust: true }, { dmg: 27, exhaust: true }, "Gravity, given a handle and a grudge.", "anvil"),
  C("white_heat", "White Heat", "bellkeeper", "rare", "skill", 1, { doubleBlock: true, apply: [["dexterity", 1, "self"]] }, { doubleBlock: true, apply: [["dexterity", 2, "self"]] }, "At this temperature, even caution melts into shape.", "flame"),
  C("funeral_peal", "Funeral Peal", "bellkeeper", "rare", "attack", 1, { dmg: 5, hits: 2, apply: [["weak", 2, "enemy"], ["vulnerable", 2, "enemy"]] }, { dmg: 6, hits: 2, apply: [["weak", 3, "enemy"], ["vulnerable", 3, "enemy"]] }, "For whom does it toll? Ask the bruises.", "bell"),
  C("ember_saint", "Ember Saint", "bellkeeper", "rare", "power", 2, { apply: [["regen", 3, "self"], ["thorns", 3, "self"]] }, { apply: [["regen", 4, "self"], ["thorns", 4, "self"]] }, "Canonised by the fire, which is not a gentle church.", "halo"),
  C("last_match", "Last Match", "bellkeeper", "rare", "skill", 0, { energy: 2, draw: 2, exhaust: true }, { energy: 2, draw: 3, exhaust: true }, "One left in the box. Make the dark regret it.", "match"),

  // -------------------------------------------------- Cistern Oracle (30)
  C("strike_oracle", "Ripple Strike", "oracle", "common", "attack", 1, { dmg: 6 }, { dmg: 9 }, "The water was already moving. She just aimed it.", "wave"),
  C("guard_oracle", "Stillwater Guard", "oracle", "common", "skill", 1, { block: 5 }, { block: 8 }, "Calm is a wall that has learned to breathe.", "shield"),
  C("cold_reading", "Cold Reading", "oracle", "common", "skill", 1, { draw: 2 }, { draw: 3 }, "She reads the room, the cards, and the next three seconds.", "eye"),
  C("undertow", "Undertow", "oracle", "common", "attack", 1, { dmg: 5, apply: [["chill", 2, "enemy"]] }, { dmg: 7, apply: [["chill", 3, "enemy"]] }, "The surface lies. The current underneath does not.", "wave"),
  C("frost_needle", "Frost Needle", "oracle", "common", "attack", 0, { dmg: 3, apply: [["chill", 1, "enemy"]] }, { dmg: 5, apply: [["chill", 2, "enemy"]] }, "A splinter of the cistern's coldest thought.", "needle"),
  C("mirror_pool", "Mirror Pool", "oracle", "common", "skill", 1, { block: 4, draw: 1 }, { block: 6, draw: 1 }, "See yourself coming. Step aside early.", "pool"),
  C("sleet_lash", "Sleet Lash", "oracle", "common", "attack", 1, { dmg: 7, apply: [["weak", 1, "enemy"]] }, { dmg: 10, apply: [["weak", 1, "enemy"]] }, "Rain with a grudge and excellent aim.", "rain"),
  C("deep_breath", "Deep Breath", "oracle", "common", "skill", 1, { block: 8, ethereal: true }, { block: 11, ethereal: true }, "Lungs full of cistern air. Do not think about the taste.", "breath"),
  C("glacier_shard", "Glacier Shard", "oracle", "common", "attack", 2, { dmg: 11, apply: [["chill", 2, "enemy"]] }, { dmg: 15, apply: [["chill", 3, "enemy"]] }, "Older than the tower, colder than its intentions.", "shard"),
  C("mist_form", "Mist Form", "oracle", "common", "skill", 1, { block: 6, clearDebuff: true }, { block: 9, clearDebuff: true }, "Become weather. Weather cannot be poisoned.", "mist"),
  C("tidal_memory", "Tidal Memory", "oracle", "uncommon", "skill", 1, { draw: 2, energy: 1, exhaust: true }, { draw: 3, energy: 1, exhaust: true }, "The tide returns everything, including your plans.", "wave"),
  C("frozen_moment", "Frozen Moment", "oracle", "uncommon", "skill", 2, { block: 12, apply: [["chill", 3, "all"]] }, { block: 16, apply: [["chill", 4, "all"]] }, "Hold still. The ice is taking a portrait.", "snow"),
  C("riptide", "Riptide", "oracle", "uncommon", "attack", 1, { dmg: 4, hits: 2, apply: [["vulnerable", 1, "enemy"]] }, { dmg: 5, hits: 2, apply: [["vulnerable", 2, "enemy"]] }, "It pulls twice: once for the body, once for the balance.", "wave"),
  C("oracle_sight", "Oracle Sight", "oracle", "uncommon", "power", 1, { apply: [["insight", 1, "self"]] }, { cost: 0, apply: [["insight", 1, "self"]] }, "Tomorrow is just today with the lights on.", "eye"),
  C("hailstorm", "Hailstorm", "oracle", "uncommon", "attack", 2, { dmg: 6, aoe: true, apply: [["chill", 2, "all"]] }, { dmg: 8, aoe: true, apply: [["chill", 3, "all"]] }, "The sky empties its pockets on everyone equally.", "rain"),
  C("drown_the_bell", "Drown the Bell", "oracle", "uncommon", "attack", 1, { dmg: 8, apply: [["chill", 3, "enemy"]] }, { dmg: 11, apply: [["chill", 4, "enemy"]] }, "Even bronze forgets how to sing underwater.", "bell"),
  C("current_rider", "Current Rider", "oracle", "uncommon", "skill", 0, { energy: 1, draw: 1, exhaust: true }, { energy: 1, draw: 2, exhaust: true }, "Surf the flood. Apologise to the furniture later.", "wave"),
  C("ice_lattice", "Ice Lattice", "oracle", "uncommon", "power", 2, { apply: [["ward", 4, "self"]] }, { apply: [["ward", 6, "self"]] }, "Geometry, frozen mid-argument.", "lattice"),
  C("prophecy", "Prophecy", "oracle", "uncommon", "skill", 1, { draw: 3, exhaust: true }, { draw: 4, exhaust: true }, "It is written. In pencil, but still.", "scroll"),
  C("pressure_drop", "Pressure Drop", "oracle", "uncommon", "attack", 1, { dmg: 6, apply: [["weak", 2, "enemy"], ["frail", 1, "enemy"]] }, { dmg: 8, apply: [["weak", 3, "enemy"], ["frail", 2, "enemy"]] }, "Ears pop. Knees reconsider.", "gauge"),
  C("spring_thaw", "Spring Thaw", "oracle", "uncommon", "skill", 1, { heal: 5, draw: 1, exhaust: true }, { heal: 8, draw: 1, exhaust: true }, "Somewhere below, a river remembers its name.", "leaf"),
  C("deluge", "Deluge", "oracle", "rare", "attack", 3, { dmg: 16, aoe: true, apply: [["chill", 3, "all"], ["weak", 1, "all"]] }, { dmg: 21, aoe: true, apply: [["chill", 4, "all"], ["weak", 1, "all"]] }, "The cisterns have been patient for nine floors. No longer.", "wave"),
  C("absolute_zero", "Absolute Zero", "oracle", "rare", "skill", 2, { apply: [["chill", 8, "enemy"], ["vulnerable", 2, "enemy"]] }, { cost: 1, apply: [["chill", 8, "enemy"], ["vulnerable", 2, "enemy"]] }, "Motion is a rumour here. Heat is a myth.", "snow"),
  C("sea_of_stars", "Sea of Stars", "oracle", "rare", "power", 2, { apply: [["tide", 1, "self"], ["insight", 1, "self"]] }, { cost: 1, apply: [["tide", 1, "self"], ["insight", 1, "self"]] }, "She navigates by reflections of things that burned out long ago.", "star"),
  C("leviathan_wake", "Leviathan Wake", "oracle", "rare", "attack", 2, { dmg: 9, hits: 2, apply: [["chill", 2, "enemy"]] }, { dmg: 11, hits: 2, apply: [["chill", 3, "enemy"]] }, "Something vast turned over in the deep gallery. Twice.", "whale"),
  C("time_dilation", "Borrowed Hour", "oracle", "rare", "skill", 1, { energy: 2, draw: 2, exhaust: true }, { energy: 3, draw: 2, exhaust: true }, "An hour, lent at interest, spent all at once.", "hourglass"),
  C("glacial_wall", "Glacial Wall", "oracle", "rare", "skill", 2, { block: 18, retain: true }, { block: 24, retain: true }, "It calves, groans, and absolutely does not move.", "wall"),
  C("fate_weaver", "Fate Weaver", "oracle", "rare", "power", 1, { apply: [["dexterity", 2, "self"]] }, { apply: [["dexterity", 3, "self"]] }, "Threads, currents, outcomes — all just water in a hurry.", "loom"),
  C("winter_crown", "Winter Crown", "oracle", "rare", "power", 3, { apply: [["ward", 5, "self"], ["tide", 1, "self"]] }, { cost: 2, apply: [["ward", 5, "self"], ["tide", 1, "self"]] }, "Heavy is the head that the frost has chosen.", "crown"),
  C("shatterpoint", "Shatterpoint", "oracle", "rare", "attack", 1, { dmg: 12, apply: [["vulnerable", 3, "enemy"]] }, { dmg: 16, apply: [["vulnerable", 3, "enemy"]] }, "Everything frozen has exactly one opinion about impact.", "shard"),

  // --------------------------------------------------- Thorn Cantor (30)
  C("strike_cantor", "Briar Strike", "cantor", "common", "attack", 1, { dmg: 6 }, { dmg: 9 }, "The garden defends its singer with everything it has.", "thorn"),
  C("guard_cantor", "Bark Guard", "cantor", "common", "skill", 1, { block: 5 }, { block: 8 }, "Old bark, older hymns, no give in either.", "bark"),
  C("briar_psalm", "Briar Psalm", "cantor", "common", "skill", 1, { block: 5, apply: [["thorns", 2, "self"]] }, { block: 7, apply: [["thorns", 3, "self"]] }, "Verse one: come closer. Verse two: regret it.", "thorn"),
  C("seed_of_spite", "Seed of Spite", "cantor", "common", "attack", 1, { dmg: 4, apply: [["poison", 3, "enemy"]] }, { dmg: 6, apply: [["poison", 4, "enemy"]] }, "Plant it in a wound. Water with confidence.", "seed"),
  C("thorn_lash", "Thorn Lash", "cantor", "common", "attack", 1, { dmg: 7 }, { dmg: 10 }, "A whip that grows back angrier.", "vine"),
  C("photosynthesis", "Photosynthesis", "cantor", "common", "skill", 1, { heal: 3, block: 4 }, { heal: 5, block: 6 }, "Stand in the light from the broken window. Breathe. Mend.", "leaf"),
  C("nettle_sting", "Nettle Sting", "cantor", "common", "attack", 0, { dmg: 3, apply: [["poison", 2, "enemy"]] }, { dmg: 4, apply: [["poison", 3, "enemy"]] }, "Small, green, and entirely without mercy.", "nettle"),
  C("root_wall", "Root Wall", "cantor", "common", "skill", 2, { block: 12 }, { block: 16 }, "The chapel floor remembers being a forest.", "root"),
  C("spore_cloud", "Spore Cloud", "cantor", "common", "skill", 1, { apply: [["weak", 1, "all"], ["poison", 2, "all"]] }, { apply: [["weak", 1, "all"], ["poison", 3, "all"]] }, "Breathe deep. The garden is sharing.", "spore"),
  C("graft", "Graft", "cantor", "common", "skill", 1, { block: 4, apply: [["regen", 2, "self"]] }, { block: 6, apply: [["regen", 3, "self"]] }, "Bind the cut branch to living wood. Sing while it takes.", "branch"),
  C("venom_choir", "Venom Choir", "cantor", "uncommon", "attack", 1, { dmg: 5, apply: [["poison", 4, "enemy"]] }, { dmg: 7, apply: [["poison", 5, "enemy"]] }, "Four-part harmony, one-part antidote (sold separately).", "note"),
  C("ironbark", "Ironbark", "cantor", "uncommon", "power", 1, { apply: [["dexterity", 1, "self"], ["thorns", 2, "self"]] }, { apply: [["dexterity", 2, "self"], ["thorns", 2, "self"]] }, "Bark like plate mail, patience like geology.", "bark"),
  C("overgrowth", "Overgrowth", "cantor", "uncommon", "skill", 2, { block: 10, apply: [["bramble", 2, "self"]] }, { block: 14, apply: [["bramble", 2, "self"]] }, "Leave a garden alone for a century. Then try to walk through it.", "vine"),
  C("stranglevine", "Stranglevine", "cantor", "uncommon", "attack", 2, { dmg: 10, apply: [["weak", 2, "enemy"]] }, { dmg: 14, apply: [["weak", 2, "enemy"]] }, "It hugs. It is very committed to the hug.", "vine"),
  C("sap_tap", "Sap Tap", "cantor", "uncommon", "skill", 1, { draw: 2, heal: 2 }, { draw: 2, heal: 4 }, "Sweet, slow, and older than the tower's stones.", "drop"),
  C("thorn_volley", "Thorn Volley", "cantor", "uncommon", "attack", 1, { dmg: 3, hits: 3 }, { dmg: 4, hits: 3 }, "The hedge fires back. The hedge has been waiting years.", "thorn"),
  C("fungal_bloom", "Fungal Bloom", "cantor", "uncommon", "power", 1, { apply: [["regen", 2, "self"]] }, { cost: 0, apply: [["regen", 2, "self"]] }, "What rots, feeds. What feeds, blooms.", "mushroom"),
  C("hemisphere_hedge", "Hemisphere Hedge", "cantor", "uncommon", "skill", 1, { block: 7, retain: true }, { block: 10, retain: true }, "Half a world of hedge, all of it on your side.", "hedge"),
  C("nightshade", "Nightshade", "cantor", "uncommon", "attack", 1, { dmg: 6, apply: [["poison", 3, "enemy"], ["vulnerable", 1, "enemy"]] }, { dmg: 8, apply: [["poison", 4, "enemy"], ["vulnerable", 1, "enemy"]] }, "Pretty berries. Terrible decisions.", "berry"),
  C("canopy", "Canopy", "cantor", "uncommon", "power", 2, { apply: [["ward", 4, "self"]] }, { apply: [["ward", 6, "self"]] }, "A roof that photosynthesises and judges.", "canopy"),
  C("pollinate", "Pollinate", "cantor", "uncommon", "skill", 0, { energy: 1, draw: 1, exhaust: true }, { energy: 1, draw: 2, exhaust: true }, "The bees of the ninth floor work for exposure and nectar.", "bee"),
  C("world_root", "World Root", "cantor", "rare", "power", 3, { apply: [["bramble", 3, "self"], ["regen", 2, "self"]] }, { cost: 2, apply: [["bramble", 3, "self"], ["regen", 2, "self"]] }, "One root holds the tower up. He asked it politely.", "root"),
  C("plague_garden", "Plague Garden", "cantor", "rare", "attack", 2, { dmg: 8, aoe: true, apply: [["poison", 5, "all"]] }, { dmg: 11, aoe: true, apply: [["poison", 6, "all"]] }, "Every flower here is a warning label with petals.", "flower"),
  C("heartwood", "Heartwood", "cantor", "rare", "skill", 2, { block: 14, apply: [["strength", 2, "self"]] }, { block: 18, apply: [["strength", 2, "self"]] }, "The oldest ring of the oldest tree, worn like a promise.", "ring"),
  C("apex_predator_plant", "Sundew Maw", "cantor", "rare", "attack", 2, { dmg: 14, heal: 4 }, { dmg: 18, heal: 6 }, "It digests slowly and sings while it works. He taught it that.", "maw"),
  C("eternal_spring", "Eternal Spring", "cantor", "rare", "skill", 2, { heal: 12, clearDebuff: true, exhaust: true }, { heal: 16, clearDebuff: true, exhaust: true }, "Winter filed a complaint. Spring ignored it.", "spring"),
  C("briar_crown", "Briar Crown", "cantor", "rare", "power", 1, { apply: [["thorns", 5, "self"]] }, { apply: [["thorns", 7, "self"]] }, "Coronation by hedge. The hedge is thorough.", "crown"),
  C("seed_bomb", "Seed Bomb", "cantor", "rare", "attack", 1, { dmg: 7, aoe: true, apply: [["poison", 3, "all"]], exhaust: true }, { dmg: 10, aoe: true, apply: [["poison", 4, "all"]], exhaust: true }, "Next spring, this whole room will be a meadow. A hostile one.", "seed"),
  C("ancient_treant", "Ancient Treant's Blessing", "cantor", "rare", "power", 2, { apply: [["strength", 2, "self"], ["ward", 3, "self"]] }, { apply: [["strength", 3, "self"], ["ward", 3, "self"]] }, "It spoke once, slowly, and the tower has been quieter since.", "tree"),
  C("last_harvest", "Last Harvest", "cantor", "rare", "skill", 1, { draw: 3, energy: 1, exhaust: true }, { draw: 4, energy: 1, exhaust: true }, "Gather everything. Winter is a rumour; hunger is not.", "wheat"),

  // ------------------------------------------------------- Neutral (24)
  C("quick_jab", "Quick Jab", "neutral", "common", "attack", 0, { dmg: 4 }, { dmg: 6 }, "No ceremony. Just knuckles and timing.", "fist"),
  C("brace", "Brace", "neutral", "common", "skill", 1, { block: 6 }, { block: 9 }, "Feet planted, shoulders down, tower be damned.", "shield"),
  C("bandage", "Field Bandage", "neutral", "common", "skill", 1, { heal: 5, exhaust: true }, { heal: 8, exhaust: true }, "Torn from a curtain that saw the fire and survived it.", "bandage"),
  C("feint", "Feint", "neutral", "common", "attack", 1, { dmg: 5, apply: [["vulnerable", 1, "enemy"]] }, { dmg: 7, apply: [["vulnerable", 2, "enemy"]] }, "Look at the left hand. Regret the right.", "mask"),
  C("deep_pockets", "Deep Pockets", "neutral", "common", "skill", 1, { draw: 2, exhaust: true }, { draw: 3, exhaust: true }, "Every keeper's robe hides a small, useful chaos.", "pocket"),
  C("throwing_knife", "Throwing Knife", "neutral", "common", "attack", 0, { dmg: 4, exhaust: true }, { dmg: 7, exhaust: true }, "Balanced for throwing, priced for losing.", "knife"),
  C("lantern_swing", "Lantern Swing", "neutral", "common", "attack", 1, { dmg: 7, apply: [["weak", 1, "enemy"]] }, { dmg: 10, apply: [["weak", 1, "enemy"]] }, "Light, delivered at speed, to the face.", "lantern"),
  C("steady_aim", "Steady Aim", "neutral", "common", "skill", 1, { apply: [["strength", 1, "self"]], draw: 1 }, { apply: [["strength", 2, "self"]], draw: 1 }, "Breathe out. The tower holds still for you.", "target"),
  C("adrenaline", "Adrenaline", "neutral", "uncommon", "skill", 0, { energy: 1, draw: 1, exhaust: true }, { energy: 2, draw: 1, exhaust: true }, "Borrowed from tomorrow's nerves, spent today.", "bolt"),
  C("tripwire", "Tripwire", "neutral", "uncommon", "skill", 1, { block: 5, apply: [["vulnerable", 2, "all"]] }, { block: 7, apply: [["vulnerable", 2, "all"]] }, "Ankle height, bell wire, no survivors' dignity.", "wire"),
  C("war_drum", "War Drum", "neutral", "uncommon", "power", 1, { apply: [["strength", 1, "self"], ["dexterity", 1, "self"]] }, { apply: [["strength", 2, "self"], ["dexterity", 1, "self"]] }, "The chapel drum, retuned for emergencies.", "drum"),
  C("smoke_bomb", "Smoke Bomb", "neutral", "uncommon", "skill", 1, { block: 8, apply: [["weak", 2, "all"]], exhaust: true }, { block: 11, apply: [["weak", 2, "all"]], exhaust: true }, "Exit, stage everywhere.", "smoke"),
  C("heavy_swing", "Heavy Swing", "neutral", "uncommon", "attack", 2, { dmg: 14 }, { dmg: 19 }, "All of the shoulder. Most of the spine.", "hammer"),
  C("scavenge", "Scavenge", "neutral", "uncommon", "skill", 1, { gold: 18, draw: 1, exhaust: true }, { gold: 28, draw: 1, exhaust: true }, "The tower's pockets are deep and mostly unguarded.", "coin"),
  C("iron_will", "Iron Will", "neutral", "uncommon", "skill", 1, { block: 5, clearDebuff: true, draw: 1 }, { block: 8, clearDebuff: true, draw: 1 }, "Mind over poison, panic, and mild haunting.", "mind"),
  C("double_tap", "Double Tap", "neutral", "uncommon", "attack", 1, { dmg: 4, hits: 2, draw: 1 }, { dmg: 5, hits: 2, draw: 1 }, "Once is an accident. Twice is a signature.", "fist"),
  C("master_of_none", "Jack of All Floors", "neutral", "rare", "skill", 1, { block: 6, draw: 2, energy: 1, exhaust: true }, { block: 8, draw: 2, energy: 1, exhaust: true }, "Nine floors of odd jobs, all of them useful exactly now.", "cards"),
  C("executioner", "Executioner's Toll", "neutral", "rare", "attack", 2, { dmg: 16, apply: [["vulnerable", 2, "enemy"]] }, { dmg: 21, apply: [["vulnerable", 2, "enemy"]] }, "The bell rings once. The axe agrees.", "axe"),
  C("phoenix_down", "Phoenix Down", "neutral", "rare", "skill", 2, { heal: 14, exhaust: true }, { heal: 20, exhaust: true }, "A single feather, warm as a held hand.", "feather"),
  C("battle_trance", "Battle Trance", "neutral", "rare", "skill", 0, { draw: 3, exhaust: true }, { draw: 4, exhaust: true }, "The world narrows to hands, cards, and consequences.", "eye"),
  C("fortress_mind", "Fortress Mind", "neutral", "rare", "power", 2, { apply: [["ward", 5, "self"]] }, { apply: [["ward", 7, "self"]] }, "Walls you carry cannot be left behind.", "castle"),
  C("berserk", "Berserk", "neutral", "rare", "power", 1, { apply: [["strength", 3, "self"], ["frail", 2, "self"]] }, { apply: [["strength", 4, "self"], ["frail", 2, "self"]] }, "Diplomacy has left the tower. It took the stairs.", "rage"),
  C("golden_touch", "Golden Touch", "neutral", "rare", "attack", 1, { dmg: 8, gold: 25 }, { dmg: 11, gold: 35 }, "Everything it hits turns briefly, profitably yellow.", "coin"),
  C("echo_strike", "Echo Strike", "neutral", "rare", "attack", 2, { dmg: 7, hits: 3 }, { dmg: 8, hits: 3 }, "The tower repeats your violence back at the enemy.", "echo"),
  // ------------------------------------------- expansion: Bellkeeper (+9)
  C("spark_shower", "Spark Shower", "bellkeeper", "common", "attack", 1, { dmg: 3, hits: 2, apply: [["burn", 1, "enemy"]] }, { dmg: 4, hits: 2, apply: [["burn", 1, "enemy"]] }, "The forge sneezes. Everyone nearby regrets standing there.", "spark"),
  C("charcoal_ward", "Charcoal Ward", "bellkeeper", "common", "skill", 1, { block: 6, apply: [["thorns", 1, "self"]] }, { block: 9, apply: [["thorns", 1, "self"]] }, "Draw the circle. Step inside. Let them cross it.", "ward"),
  C("heat_shimmer", "Heat Shimmer", "bellkeeper", "uncommon", "skill", 1, { block: 5, apply: [["weak", 1, "all"]] }, { block: 7, apply: [["weak", 2, "all"]] }, "Aim at where she appears to be. Miss where she is.", "shimmer"),
  C("forge_master", "Forge Master", "bellkeeper", "uncommon", "power", 1, { apply: [["strength", 1, "self"], ["ward", 2, "self"]] }, { apply: [["strength", 2, "self"], ["ward", 2, "self"]] }, "Thirty years at the anvil teaches a body to be both hammer and wall.", "anvil"),
  C("cinder_rain", "Cinder Rain", "bellkeeper", "uncommon", "attack", 2, { dmg: 7, aoe: true, apply: [["burn", 2, "all"]] }, { dmg: 9, aoe: true, apply: [["burn", 3, "all"]] }, "The tower's weather, weaponised at last.", "rain"),
  C("bell_founders_gift", "Bell-Founder's Gift", "bellkeeper", "rare", "skill", 1, { draw: 2, energy: 1, apply: [["strength", 1, "self"]], exhaust: true }, { draw: 3, energy: 1, apply: [["strength", 1, "self"]], exhaust: true }, "Cast in bronze, given in trust, spent in fire.", "gift"),
  C("pyre_keeper", "Pyre Keeper", "bellkeeper", "rare", "power", 2, { apply: [["pyre", 2, "self"], ["regen", 2, "self"]] }, { cost: 1, apply: [["pyre", 2, "self"], ["regen", 2, "self"]] }, "She tends every fire in the tower, including the one in her chest.", "pyre"),
  C("molten_bell", "Molten Bell", "bellkeeper", "rare", "attack", 3, { dmg: 24, apply: [["burn", 4, "enemy"]], exhaust: true }, { dmg: 32, apply: [["burn", 4, "enemy"]], exhaust: true }, "It never got to ring. It gets to fall instead.", "bell"),
  C("ashen_ascension", "Ashen Ascension", "bellkeeper", "rare", "skill", 2, { block: 12, apply: [["dexterity", 2, "self"]], draw: 1 }, { block: 16, apply: [["dexterity", 2, "self"]], draw: 1 }, "Rise through the smoke like you own the chimney.", "wing"),
  // ---------------------------------------------- expansion: Oracle (+9)
  C("puddle_step", "Puddle Step", "oracle", "common", "skill", 1, { block: 5, draw: 1 }, { block: 7, draw: 1 }, "Every puddle in the gallery is a door, if you step right.", "pool"),
  C("icicle_rain", "Icicle Rain", "oracle", "common", "attack", 1, { dmg: 4, aoe: true }, { dmg: 6, aoe: true }, "The ceiling has been saving these for someone.", "shard"),
  C("cold_snap", "Cold Snap", "oracle", "uncommon", "skill", 1, { apply: [["chill", 3, "all"]] }, { apply: [["chill", 4, "all"]] }, "Winter arrives early and personally.", "snow"),
  C("tidal_surge", "Tidal Surge", "oracle", "uncommon", "attack", 2, { dmg: 13, apply: [["weak", 1, "enemy"]] }, { dmg: 17, apply: [["weak", 1, "enemy"]] }, "The gallery floods upward, briefly and violently.", "wave"),
  C("fathomless", "Fathomless", "oracle", "uncommon", "power", 1, { apply: [["insight", 1, "self"], ["ward", 2, "self"]] }, { apply: [["insight", 1, "self"], ["ward", 3, "self"]] }, "Drop a stone in her mind. It never lands.", "eye"),
  C("glacier_heart", "Glacier Heart", "oracle", "rare", "power", 2, { apply: [["ward", 4, "self"], ["dexterity", 1, "self"]] }, { cost: 1, apply: [["ward", 4, "self"], ["dexterity", 1, "self"]] }, "It beats once a century. She borrows the rhythm.", "heart"),
  C("maelstrom", "Maelstrom", "oracle", "rare", "attack", 2, { dmg: 8, hits: 2, aoe: true, exhaust: true }, { dmg: 10, hits: 2, aoe: true, exhaust: true }, "Everything in the room visits the centre, twice, at speed.", "whirl"),
  C("second_sight", "Second Sight", "oracle", "rare", "skill", 1, { draw: 3, energy: 1, exhaust: true }, { draw: 4, energy: 1, exhaust: true }, "The first sight is for the tower. The second is for winning.", "eye"),
  C("winter_veil", "Winter Veil", "oracle", "rare", "skill", 2, { block: 15, apply: [["chill", 2, "all"]] }, { block: 20, apply: [["chill", 2, "all"]] }, "A curtain of frost between her and everything rude.", "veil"),
  // ---------------------------------------------- expansion: Cantor (+9)
  C("thorn_shot", "Thorn Shot", "cantor", "common", "attack", 1, { dmg: 6, apply: [["poison", 1, "enemy"]] }, { dmg: 8, apply: [["poison", 2, "enemy"]] }, "The hedge provides ammunition. It always has.", "thorn"),
  C("moss_blanket", "Moss Blanket", "cantor", "common", "skill", 1, { block: 6, heal: 2 }, { block: 8, heal: 3 }, "Soft, green, and faintly judgmental about your posture.", "moss"),
  C("spore_burst", "Spore Burst", "cantor", "uncommon", "attack", 1, { dmg: 5, aoe: true, apply: [["poison", 2, "all"]] }, { dmg: 7, aoe: true, apply: [["poison", 3, "all"]] }, "The mushrooms have been waiting for a dramatic moment.", "mushroom"),
  C("deep_roots", "Deep Roots", "cantor", "uncommon", "power", 1, { apply: [["ward", 3, "self"], ["thorns", 2, "self"]] }, { apply: [["ward", 4, "self"], ["thorns", 2, "self"]] }, "You cannot knock down what is mostly underground.", "root"),
  C("thorn_storm", "Thorn Storm", "cantor", "uncommon", "attack", 2, { dmg: 4, hits: 3, apply: [["poison", 1, "enemy"]] }, { dmg: 5, hits: 3, apply: [["poison", 1, "enemy"]] }, "Weather report: briars, with a chance of regret.", "thorn"),
  C("elder_grove", "Elder Grove", "cantor", "rare", "power", 2, { apply: [["bramble", 2, "self"], ["ward", 3, "self"]] }, { cost: 1, apply: [["bramble", 2, "self"], ["ward", 3, "self"]] }, "The oldest trees in the chapel garden lean in to listen.", "tree"),
  C("venom_bloom", "Venom Bloom", "cantor", "rare", "attack", 2, { dmg: 10, apply: [["poison", 6, "enemy"]] }, { dmg: 13, apply: [["poison", 8, "enemy"]] }, "It flowers once a decade. The petals are not the dangerous part.", "flower"),
  C("verdant_aegis", "Verdant Aegis", "cantor", "rare", "skill", 2, { block: 16, apply: [["thorns", 3, "self"]] }, { block: 21, apply: [["thorns", 3, "self"]] }, "A shield that grows back angrier than it was cut.", "shield"),
  C("song_of_seasons", "Song of Seasons", "cantor", "rare", "skill", 1, { draw: 2, heal: 4, energy: 1, exhaust: true }, { draw: 3, heal: 4, energy: 1, exhaust: true }, "Four verses, one breath, everything renewed.", "note"),
  // --------------------------------------------- expansion: Neutral (+9)
  C("shoulder_check", "Shoulder Check", "neutral", "common", "attack", 1, { dmg: 7, block: 3 }, { dmg: 9, block: 4 }, "Politeness ends where the doorway narrows.", "fist"),
  C("second_look", "Second Look", "neutral", "common", "skill", 0, { draw: 1 }, { draw: 2 }, "The tower rewards the keeper who checks twice.", "eye"),
  C("rope_trick", "Rope Trick", "neutral", "uncommon", "skill", 1, { block: 6, apply: [["weak", 1, "all"]] }, { block: 9, apply: [["weak", 1, "all"]] }, "Bell rope, ankle height, timed to perfection.", "rope"),
  C("war_paint", "War Paint", "neutral", "uncommon", "power", 1, { apply: [["strength", 1, "self"], ["thorns", 2, "self"]] }, { apply: [["strength", 2, "self"], ["thorns", 2, "self"]] }, "Ash and berry juice. The tower's oldest uniform.", "mask"),
  C("desperate_swing", "Desperate Swing", "neutral", "uncommon", "attack", 2, { dmg: 15, selfDmg: 3 }, { dmg: 20, selfDmg: 3 }, "Everything you have, including some of your blood.", "hammer"),
  C("keepers_resolve", "Keeper's Resolve", "neutral", "rare", "power", 2, { apply: [["ward", 3, "self"], ["regen", 2, "self"]] }, { cost: 1, apply: [["ward", 3, "self"], ["regen", 2, "self"]] }, "Nine floors of stubbornness, formalised.", "bell"),
  C("grand_finale", "Grand Finale", "neutral", "rare", "attack", 3, { dmg: 22, aoe: true, exhaust: true }, { dmg: 29, aoe: true, exhaust: true }, "Every bell, every rope, every keeper who ever climbed — now.", "star"),
  C("tacticians_eye", "Tactician's Eye", "neutral", "rare", "skill", 1, { draw: 2, block: 6, exhaust: true }, { draw: 3, block: 6, exhaust: true }, "See the whole fight. Then win the whole fight.", "eye"),
  C("iron_rations", "Iron Rations", "neutral", "uncommon", "skill", 1, { heal: 6, block: 4, exhaust: true }, { heal: 9, block: 4, exhaust: true }, "Tastes like a boot. Works like a feast.", "pocket"),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]));

/** Effective numbers for a card instance, upgraded or not. */
export function cardStats(def, upgraded) {
  if (!upgraded) return def;
  return { ...def, ...def.up };
}

const STATUS_WORD = {
  burn: "Burn", chill: "Chill", weak: "Weak", vulnerable: "Vulnerable",
  frail: "Frail", poison: "Poison", strength: "Strength", dexterity: "Dexterity",
  thorns: "Thorns", regen: "Regen", ward: "Ward", pyre: "Pyre", tide: "Tide",
  insight: "Insight", bramble: "Bramble", ritual: "Ritual", shell: "Shell",
};

/** Human rules text generated from the numbers — always matches the engine. */
export function describeCard(def, upgraded) {
  const s = cardStats(def, upgraded);
  const parts = [];
  if (s.dmg) {
    let t = "Deal " + s.dmg + " damage";
    if (s.hits && s.hits > 1) t += " " + s.hits + " times";
    if (s.aoe) t += " to ALL enemies";
    parts.push(t + ".");
  }
  if (s.block) parts.push("Gain " + s.block + " Block.");
  if (s.doubleBlock) parts.push("Double your Block.");
  if (s.draw) parts.push("Draw " + s.draw + (s.draw === 1 ? " card." : " cards."));
  if (s.energy) parts.push("Gain " + s.energy + " Energy.");
  if (s.heal) parts.push("Heal " + s.heal + " HP.");
  if (s.gold) parts.push("Gain " + s.gold + " Gold.");
  if (s.selfDmg) parts.push("Lose " + s.selfDmg + " HP.");
  if (s.clearDebuff) parts.push("Remove all your debuffs.");
  for (const [status, amount, who] of s.apply || []) {
    const word = STATUS_WORD[status] || status;
    if (who === "self") parts.push("Gain " + amount + " " + word + ".");
    else if (who === "all") parts.push("Apply " + amount + " " + word + " to ALL enemies.");
    else parts.push("Apply " + amount + " " + word + ".");
  }
  if (s.retain) parts.push("Retain.");
  if (s.ethereal) parts.push("Ethereal.");
  if (s.exhaust) parts.push("Exhaust.");
  return parts.join(" ");
}

/** Does this card need a chosen enemy target? */
export function cardNeedsTarget(def, upgraded) {
  const s = cardStats(def, upgraded);
  if (s.dmg && !s.aoe) return true;
  return (s.apply || []).some((a) => a[2] === "enemy");
}

// ------------------------------------------------------------------- relics
// fx keys read by the engine: maxHp, startBlock, startStrength, startDex,
// startThorns, startRegen, startWard, firstTurnDraw, firstTurnEnergy,
// handSize, potionSlots, healAfterCombat, goldBonus (fraction), shopDiscount
// (fraction), burnBonus, poisonBonus, chillBonus, retainBlock, energyPerTurn,
// drawPerTurn, restHealBonus (fraction), eliteHeal, bossHeal, startGold.
const R = (id, name, rarity, icon, fx, desc, flavor) => ({ id, name, rarity, icon, fx, desc, flavor });

export const RELICS = [
  R("cracked_clapper", "Cracked Clapper", "common", "bell", { startStrength: 1 }, "Start each combat with 1 Strength.", "It still rings. It just rings angry."),
  R("soot_charm", "Soot Charm", "common", "charm", { startBlock: 6 }, "Start each combat with 6 Block.", "A thumbprint of ash in a locket. Luck, of a kind."),
  R("brass_key", "Brass Servant's Key", "common", "key", { startGold: 60 }, "Gain 60 Gold when picked up.", "Opens every door except the one you need."),
  R("wax_seal", "Wax Seal of Office", "common", "seal", { shopDiscount: 0.1 }, "Shop prices are 10% lower.", "Merchants bow to paperwork, even burned paperwork."),
  R("tallow_candle", "Tallow Candle", "common", "candle", { firstTurnDraw: 1 }, "Draw 1 extra card on the first turn of combat.", "Light enough to read one more card by."),
  R("iron_nail", "Iron Nail", "common", "nail", { startThorns: 2 }, "Start each combat with 2 Thorns.", "From the chapel door. It remembers being struck."),
  R("dried_herbs", "Dried Herbs", "common", "herb", { healAfterCombat: 2 }, "Heal 2 HP after each combat.", "Smells like a kitchen that forgave you."),
  R("copper_bell", "Copper Hand-Bell", "common", "bell", { firstTurnEnergy: 1 }, "Gain 1 extra Energy on the first turn of combat.", "For summoning servants, or courage."),
  R("padded_coif", "Padded Coif", "common", "helm", { maxHp: 7 }, "Gain 7 Max HP.", "Sewn by someone who loved a head very much."),
  R("flint_striker", "Flint Striker", "common", "flint", { burnBonus: 1 }, "Your Burn applications apply 1 extra Burn.", "Spark first, questions later."),
  R("glass_vial", "Glass Vial", "common", "vial", { potionSlots: 1 }, "Gain 1 extra potion slot.", "Empty, for now. Optimism in bottle form."),
  R("pilgrim_staff", "Pilgrim's Staff", "common", "staff", { startDex: 1 }, "Start each combat with 1 Dexterity.", "Nine floors of leaning, distilled."),
  R("moth_wing", "Moth Wing Brooch", "common", "moth", { goldBonus: 0.15 }, "Gain 15% more Gold from combats.", "It flutters toward shiny things. So do you, now."),
  R("salt_pouch", "Salt Pouch", "common", "pouch", { startWard: 2 }, "Start each combat with 2 Ward.", "For thresholds, slugs, and bad luck."),
  R("choir_ribbon", "Choir Ribbon", "uncommon", "ribbon", { handSize: 1 }, "Draw 1 extra card each turn.", "Tied in the knot that means 'sing louder'."),
  R("furnace_glove", "Furnace Glove", "uncommon", "glove", { burnBonus: 1, startBlock: 4 }, "Burn +1. Start combat with 4 Block.", "One glove. The other is still in the furnace. Working."),
  R("cistern_pearl", "Cistern Pearl", "uncommon", "pearl", { chillBonus: 1 }, "Your Chill applications apply 1 extra Chill.", "Cold to the touch, colder to the conscience."),
  R("venom_sac", "Preserved Venom Sac", "uncommon", "sac", { poisonBonus: 1 }, "Your Poison applications apply 1 extra Poison.", "Handle with tongs and respect."),
  R("ember_locket", "Ember Locket", "uncommon", "locket", { startRegen: 2 }, "Start each combat with 2 Regen.", "A coal that never quite goes out, worn over the heart."),
  R("tower_map", "Charred Tower Map", "uncommon", "map", { shopDiscount: 0.15, goldBonus: 0.1 }, "Shops 15% cheaper. +10% combat Gold.", "Half the tower is legible. The other half is a warning."),
  R("gargoyle_eye", "Gargoyle Eye", "uncommon", "eye", { firstTurnDraw: 2 }, "Draw 2 extra cards on the first turn of combat.", "It has seen every floor. It blinks last."),
  R("anvil_shard", "Anvil Shard", "uncommon", "anvil", { startStrength: 2 }, "Start each combat with 2 Strength.", "Heavy enough to argue with gravity."),
  R("frost_lantern", "Frost Lantern", "uncommon", "lantern", { startBlock: 10 }, "Start each combat with 10 Block.", "It burns blue and cold, and the dark keeps its distance."),
  R("root_crown", "Root Crown", "uncommon", "crown", { startThorns: 4 }, "Start each combat with 4 Thorns.", "Coronation, but make it botanical."),
  R("saints_knuckle", "Saint's Knuckle", "uncommon", "bone", { maxHp: 12 }, "Gain 12 Max HP.", "The saint punched a fire once. The fire apologised."),
  R("bell_rope", "Bell Rope Segment", "uncommon", "rope", { retainBlock: 8 }, "Retain up to 8 Block between turns.", "Hold on. The tower respects a firm grip."),
  R("hourglass_sand", "Hourglass Sand", "rare", "hourglass", { energyPerTurn: 1 }, "Gain 1 extra Energy each turn.", "It falls upward on Tuesdays. Nobody asks why."),
  R("ninth_bell_fragment", "Ninth Bell Fragment", "rare", "bell", { startStrength: 2, startDex: 1 }, "Start combat with 2 Strength and 1 Dexterity.", "A piece of the sound that started everything."),
  R("phoenix_egg", "Phoenix Egg", "rare", "egg", { healAfterCombat: 5, maxHp: 8 }, "Heal 5 after combat. +8 Max HP.", "Warm. Ticking, very softly, like a second heart."),
  R("abyssal_compass", "Abyssal Compass", "rare", "compass", { drawPerTurn: 1 }, "Draw 1 extra card each turn.", "It points at what you need, not where you are."),
  R("dragonscale", "Dragonscale Pauldron", "rare", "scale", { startWard: 4 }, "Start each combat with 4 Ward.", "The dragon donated it. Eventually. Under pressure."),
  R("merchants_ledger", "Merchant's Ledger", "rare", "book", { shopDiscount: 0.25, goldBonus: 0.2 }, "Shops 25% cheaper. +20% combat Gold.", "Every debt in the tower, itemised and collectible."),
  R("storm_bottle", "Bottled Storm", "rare", "bottle", { firstTurnEnergy: 2 }, "Gain 2 extra Energy on the first turn of combat.", "Shake before opening. Or don't. Live a little."),
  R("elder_bark_heart", "Elder Bark Heart", "rare", "heart", { startRegen: 3, startThorns: 3 }, "Start combat with 3 Regen and 3 Thorns.", "It beats once a minute, like a very old drum."),
  R("void_mirror", "Void Mirror", "rare", "mirror", { retainBlock: 999 }, "Block is never removed between turns.", "Your reflection stays behind to hold the line."),
  R("kings_ash", "King's Ash Urn", "boss", "urn", { energyPerTurn: 1, maxHp: 10 }, "+1 Energy each turn. +10 Max HP.", "He ruled the tower. Now he helps carry it."),
  R("cistern_heart", "Heart of the Cistern", "boss", "heart", { handSize: 1, healAfterCombat: 4 }, "Draw +1 each turn. Heal 4 after combat.", "It pumps black water and, somehow, hope."),
  R("belfry_key", "Belfry Master Key", "boss", "key", { startStrength: 3, startBlock: 8 }, "Start combat with 3 Strength and 8 Block.", "Nine locks. One key. No more knocking."),
  R("choir_of_embers", "Choir of Embers", "boss", "note", { burnBonus: 2, poisonBonus: 1, chillBonus: 1 }, "Burn +2, Poison +1, Chill +1 on your applications.", "Every voice a different temperature of trouble."),
  R("pilgrims_end", "Pilgrim's End", "boss", "staff", { eliteHeal: 12, bossHeal: 25 }, "Heal 12 after elites, 25 after bosses.", "The road provides, especially at the hard parts."),
  R("ember_compass", "Ember Compass", "common", "compass", { goldBonus: 0.1 }, "+10% combat Gold.", "It points at warmth and wealth, in that order."),
  R("frostbitten_glove", "Frostbitten Glove", "common", "glove", { startBlock: 5, chillBonus: 1 }, "Start combat with 5 Block. Chill +1.", "One glove, eternally cold, eternally useful."),
  R("thorn_bracelet", "Thorn Bracelet", "common", "thorn", { startThorns: 3 }, "Start each combat with 3 Thorns.", "Fashion that bites back."),
  R("choir_stool", "Choir Stool", "common", "stool", { restHealBonus: 0.2 }, "Rest sites heal 20% more.", "Sit. Breathe. The hymn can wait."),
  R("smoke_lens", "Smoke Lens", "uncommon", "eye", { firstTurnDraw: 1, goldBonus: 0.1 }, "Draw +1 first turn. +10% Gold.", "See through smoke, lies, and most prices."),
  R("bell_metal_heart", "Bell-Metal Heart", "uncommon", "heart", { maxHp: 10, startBlock: 4 }, "+10 Max HP. Start combat with 4 Block.", "It rings faintly when you are brave."),
  R("drowned_crown", "Drowned Crown", "uncommon", "crown", { startDex: 1, shopDiscount: 0.1 }, "Start combat with 1 Dexterity. Shops 10% cheaper.", "Royalty of the flooded galleries, abdicated."),
  R("pyre_lantern", "Pyre Lantern", "rare", "lantern", { burnBonus: 1, firstTurnEnergy: 1 }, "Burn +1. +1 Energy on turn one.", "It burns what it illuminates. Slowly."),
  R("root_of_ages", "Root of Ages", "rare", "root", { startRegen: 2, startThorns: 3, maxHp: 6 }, "Start combat with 2 Regen, 3 Thorns. +6 Max HP.", "Older than the tower, younger than its grudge."),
  R("tidecaller_shell", "Tidecaller Shell", "rare", "shell", { retainBlock: 12, chillBonus: 1 }, "Retain up to 12 Block. Chill +1.", "Hold it to your ear: the whole drowned gallery."),
  R("ashen_diadem", "Ashen Diadem", "boss", "crown", { startStrength: 2, startDex: 2 }, "Start combat with 2 Strength and 2 Dexterity.", "Crowned by the fire, on its way out."),
  R("keepers_last_rope", "Keeper's Last Rope", "boss", "rope", { energyPerTurn: 1, handSize: 1 }, "+1 Energy and +1 card drawn each turn.", "The rope that rang the ninth bell true."),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// ------------------------------------------------------------------ potions
const P = (id, name, rarity, icon, fx, desc, flavor) => ({ id, name, rarity, icon, fx, desc, flavor });

export const POTIONS = [
  P("ember_draught", "Ember Draught", "common", "flask", { dmg: 12, target: "enemy" }, "Deal 12 damage to an enemy.", "Tastes like a campfire's opinion."),
  P("stone_skin", "Stoneskin Tonic", "common", "flask", { block: 12 }, "Gain 12 Block.", "Your skin files a brief claim to be granite."),
  P("swift_salts", "Swift Salts", "common", "vial", { energy: 2 }, "Gain 2 Energy.", "Smelling salts for the soul."),
  P("clarity_elixir", "Clarity Elixir", "common", "vial", { draw: 3 }, "Draw 3 cards.", "Suddenly the hand you have is the hand you wanted."),
  P("mending_tea", "Mending Tea", "common", "cup", { heal: 10 }, "Heal 10 HP.", "Brewed from chapel garden leaves and stubbornness."),
  P("weakening_mist", "Weakening Mist", "common", "bottle", { apply: [["weak", 3, "all"]] }, "Apply 3 Weak to ALL enemies.", "A fog that makes arms forget their purpose."),
  P("frost_phial", "Frost Phial", "common", "vial", { apply: [["chill", 5, "enemy"]], target: "enemy" }, "Apply 5 Chill to an enemy.", "Winter, bottled at the source."),
  P("venom_flask", "Venom Flask", "common", "flask", { apply: [["poison", 6, "enemy"]], target: "enemy" }, "Apply 6 Poison to an enemy.", "Do not shake. Do not sip. Do throw."),
  P("giants_brew", "Giant's Brew", "uncommon", "flask", { apply: [["strength", 2, "self"]] }, "Gain 2 Strength.", "Brewed for someone twice your height. Drink half. Or don't."),
  P("featherfall", "Featherfall Cordial", "uncommon", "vial", { apply: [["dexterity", 2, "self"]] }, "Gain 2 Dexterity.", "Gravity becomes a suggestion you politely decline."),
  P("thorn_oil", "Thorn Oil", "uncommon", "bottle", { apply: [["thorns", 6, "self"]] }, "Gain 6 Thorns.", "Rub on skin. Regret nothing. Watch them regret everything."),
  P("regen_serum", "Regeneration Serum", "uncommon", "vial", { apply: [["regen", 5, "self"]] }, "Gain 5 Regen.", "It knits. It itches. It works."),
  P("firebomb", "Alchemist's Firebomb", "uncommon", "bomb", { dmg: 10, aoe: true, apply: [["burn", 3, "all"]] }, "Deal 10 damage and apply 3 Burn to ALL enemies.", "The tower is already burning. This is just punctuation."),
  P("vulnerable_acid", "Sundering Acid", "uncommon", "flask", { apply: [["vulnerable", 3, "all"]] }, "Apply 3 Vulnerable to ALL enemies.", "It eats armour, pride, and table finishes."),
  P("liquid_courage", "Liquid Courage", "uncommon", "cup", { energy: 1, draw: 2, block: 6 }, "Gain 1 Energy, 6 Block, draw 2 cards.", "Tastes like a decision you will defend tomorrow."),
  P("phoenix_tear", "Phoenix Tear", "rare", "drop", { heal: 18, clearDebuff: true }, "Heal 18 HP and remove all debuffs.", "Cried once, over a keeper very much like you."),
  P("time_in_a_bottle", "Time in a Bottle", "rare", "bottle", { energy: 3, draw: 3 }, "Gain 3 Energy and draw 3 cards.", "An hour, corked. Uncork responsibly. Or now."),
  P("dragons_breath", "Dragon's Breath", "rare", "flask", { dmg: 25, target: "enemy", apply: [["burn", 5, "enemy"]] }, "Deal 25 damage and apply 5 Burn to an enemy.", "The dragon signed the label. In claw marks."),
  P("aegis_elixir", "Aegis Elixir", "rare", "vial", { block: 25, apply: [["ward", 3, "self"]] }, "Gain 25 Block and 3 Ward.", "A shield you drink. Philosophy aside, it works."),
  P("essence_of_ash", "Essence of Ash", "rare", "urn", { apply: [["strength", 3, "self"], ["dexterity", 2, "self"]] }, "Gain 3 Strength and 2 Dexterity.", "Everything the fire took, concentrated."),
  P("ember_salve", "Ember Salve", "common", "cup", { heal: 7, block: 5 }, "Heal 7 HP and gain 5 Block.", "Warm as a held hand, twice as practical."),
  P("frostbite_brew", "Frostbite Brew", "uncommon", "flask", { dmg: 8, aoe: true, apply: [["chill", 2, "all"]] }, "Deal 8 damage and apply 2 Chill to ALL enemies.", "Served cold. Thrown colder."),
  P("thorn_tonic", "Thorn Tonic", "common", "vial", { apply: [["thorns", 4, "self"]], block: 4 }, "Gain 4 Thorns and 4 Block.", "It grows on you. Literally. Briefly."),
  P("bell_ringers_draught", "Bell-Ringer's Draught", "uncommon", "cup", { energy: 2, draw: 1 }, "Gain 2 Energy and draw 1 card.", "For the long climb and the longer night."),
  P("ashen_elixir", "Ashen Elixir", "rare", "urn", { heal: 12, apply: [["strength", 2, "self"]] }, "Heal 12 HP and gain 2 Strength.", "Everything the fire left behind, distilled."),
  P("drowned_moonwater", "Drowned Moonwater", "rare", "bottle", { draw: 4, block: 10 }, "Draw 4 cards and gain 10 Block.", "Bottled under a flooded moon."),
  P("venom_bloom_extract", "Venom Bloom Extract", "uncommon", "vial", { apply: [["poison", 8, "enemy"]], target: "enemy" }, "Apply 8 Poison to an enemy.", "One flower, one decade, one very bad week."),
  P("wardens_reserve", "Warden's Reserve", "rare", "flask", { block: 18, heal: 8, energy: 1 }, "Gain 18 Block, heal 8 HP, gain 1 Energy.", "Kept for the worst floor. This is that floor."),
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// ------------------------------------------------------------------ enemies
// Move kinds: attack (dmg, hits), defend (block), buff (apply to self),
// debuff (apply to player), summon (summon enemy id), special (label + any
// of the above fields combined). Intents are shown to the player verbatim.
const M = (kind, label, fx) => ({ kind, label, ...(fx || {}) });
const E = (id, name, act, tier, hp, gold, shape, color, moves, flavor, extra) =>
  ({ id, name, act, tier, hp, gold, shape, color, moves, flavor, ...(extra || {}) });

export const ENEMIES = [
  // Act I — Smouldering Floors (8)
  E("soot_imp", "Soot Imp", 1, "normal", [18, 24], [10, 18], "imp", "#ff9a5c", [
    M("attack", "Scratch", { dmg: 5 }), M("attack", "Ember Spit", { dmg: 4, apply: [["burn", 1, "player"]] }),
    M("defend", "Hide in Ash", { block: 6 })], "Born in a chimney, raised by sparks, rude by choice."),
  E("cinder_hound", "Cinder Hound", 1, "normal", [26, 34], [12, 20], "hound", "#e86a3d", [
    M("attack", "Bite", { dmg: 7 }), M("attack", "Double Snap", { dmg: 4, hits: 2 }),
    M("buff", "Stoke", { apply: [["strength", 1, "self"]] })], "It fetches. What it fetches is fire."),
  E("ash_acolyte", "Ash Acolyte", 1, "normal", [24, 30], [14, 22], "acolyte", "#c9a86a", [
    M("debuff", "Choking Prayer", { apply: [["weak", 1, "player"]] }),
    M("attack", "Censer Swing", { dmg: 6 }), M("buff", "Kindle Faith", { apply: [["ritual", 1, "self"]] })],
    "She tends the fire that ate her chapel, and calls it devotion."),
  E("slag_golem", "Slag Golem", 1, "normal", [38, 48], [16, 26], "golem", "#8a7a68", [
    M("attack", "Slag Slam", { dmg: 9 }), M("defend", "Harden", { block: 10 }),
    M("attack", "Molten Fist", { dmg: 7, apply: [["burn", 1, "player"]] })], "Furnace waste that stood up and chose violence."),
  E("ember_moth_swarm", "Ember Moth Swarm", 1, "normal", [16, 22], [9, 16], "moth", "#ffb347", [
    M("attack", "Wing Buffet", { dmg: 3, hits: 3 }), M("debuff", "Dazzle", { apply: [["frail", 1, "player"]] }),
    M("attack", "Flame Kiss", { dmg: 5 })], "A hundred tiny lanterns with appetites."),
  E("charred_knight", "Charred Knight", 1, "normal", [34, 42], [18, 28], "knight", "#6b5a4e", [
    M("attack", "Blackened Blade", { dmg: 8 }), M("defend", "Shield of Soot", { block: 8 }),
    M("attack", "Oathbreaker", { dmg: 11 })], "His oath burned. His posture did not."),
  E("kitchen_wraith", "Kitchen Wraith", 1, "normal", [22, 28], [12, 20], "wraith", "#d9c9a8", [
    M("attack", "Cleaver Arc", { dmg: 6, hits: 2 }), M("debuff", "Spoiled Air", { apply: [["poison", 2, "player"]] }),
    M("defend", "Steam Veil", { block: 7 })], "Still seasoning. Still furious about the soup."),
  E("bell_rat", "Bell Rat", 1, "normal", [14, 20], [8, 15], "rat", "#a89880", [
    M("attack", "Gnaw", { dmg: 4, hits: 2 }), M("attack", "Lunge", { dmg: 6 }),
    M("buff", "Squeak Rally", { apply: [["strength", 1, "self"]] })], "Nests in the bells. Rings them by running."),
  // Act I elites (2)
  E("furnace_brute", "Furnace Brute", 1, "elite", [78, 88], [60, 85], "brute", "#ff6a33", [
    M("attack", "Crushing Blow", { dmg: 14 }), M("buff", "Overheat", { apply: [["strength", 2, "self"]] }),
    M("attack", "Flame Wave", { dmg: 9, apply: [["burn", 2, "player"]] }), M("defend", "Slag Plate", { block: 12 })],
    "The furnace door has a keeper, and the keeper is the door."),
  E("choir_of_cinders", "Choir of Cinders", 1, "elite", [66, 76], [60, 85], "choir", "#e8b45c", [
    M("debuff", "Discordant Hymn", { apply: [["weak", 2, "player"], ["frail", 1, "player"]] }),
    M("attack", "Searing Verse", { dmg: 8, hits: 2 }), M("summon", "Call Soot Imp", { summon: "soot_imp" }),
    M("buff", "Crescendo", { apply: [["ritual", 1, "self"]] })], "They sing the fire back into the walls."),
  // Act II — Drowned Galleries (8)
  E("drowned_scribe", "Drowned Scribe", 2, "normal", [32, 40], [16, 26], "acolyte", "#5ec8e6", [
    M("attack", "Ink Lash", { dmg: 7 }), M("debuff", "Waterlogged", { apply: [["frail", 1, "player"]] }),
    M("attack", "Quill Storm", { dmg: 4, hits: 3 })], "Still cataloguing the flood, one drowned page at a time."),
  E("cistern_eel", "Cistern Eel", 2, "normal", [30, 38], [15, 24], "eel", "#4fb8a8", [
    M("attack", "Shock Bite", { dmg: 8 }), M("attack", "Coil Crush", { dmg: 6, apply: [["weak", 1, "player"]] }),
    M("defend", "Slippery", { block: 9 })], "It lives in the pipes and dreams in lightning."),
  E("frost_wraith", "Frost Wraith", 2, "normal", [34, 42], [18, 28], "wraith", "#b8ecff", [
    M("attack", "Frozen Touch", { dmg: 7, apply: [["chill", 1, "player"]] }),
    M("debuff", "Deep Chill", { apply: [["chill", 2, "player"], ["weak", 1, "player"]] }),
    M("attack", "Ice Shards", { dmg: 5, hits: 2 })], "The cold kept what the fire could not finish."),
  E("gallery_gargoyle", "Gallery Gargoyle", 2, "normal", [46, 56], [20, 32], "gargoyle", "#7a8a99", [
    M("attack", "Stone Claw", { dmg: 10 }), M("defend", "Perch", { block: 12 }),
    M("attack", "Dive Bomb", { dmg: 13 })], "Carved to watch the water. It watches you instead."),
  E("mirror_shade", "Mirror Shade", 2, "normal", [36, 44], [19, 30], "shade", "#9fc7ff", [
    M("attack", "Reflected Strike", { dmg: 9 }), M("buff", "Polish", { apply: [["dexterity", 1, "self"], ["ward", 3, "self"]] }),
    M("debuff", "Show Your Fear", { apply: [["vulnerable", 2, "player"]] })], "It wears your face badly and your stance perfectly."),
  E("kelp_horror", "Kelp Horror", 2, "normal", [44, 54], [20, 32], "kelp", "#4f9a6a", [
    M("attack", "Strangle", { dmg: 8, apply: [["weak", 1, "player"]] }),
    M("attack", "Thrash", { dmg: 5, hits: 3 }), M("buff", "Regrow", { apply: [["regen", 3, "self"]] })],
    "The flooded archive grew a librarian. It is not helpful."),
  E("drowned_knight", "Drowned Knight", 2, "normal", [48, 58], [22, 34], "knight", "#5a7a8a", [
    M("attack", "Rusty Halberd", { dmg: 11 }), M("defend", "Barnacle Shield", { block: 11 }),
    M("attack", "Tidal Charge", { dmg: 8, hits: 2 })], "His armour is full of water. So is his resolve."),
  E("lantern_fish", "Lantern Fish", 2, "normal", [28, 36], [15, 25], "fish", "#ffd166", [
    M("attack", "Lure Bite", { dmg: 9 }), M("debuff", "Blinding Glow", { apply: [["weak", 2, "player"]] }),
    M("attack", "Tail Slap", { dmg: 6, hits: 2 })], "The light is friendly. The teeth behind it are not."),
  // Act II elites (2)
  E("leviathan_calf", "Leviathan Calf", 2, "elite", [96, 110], [70, 95], "whale", "#3d7ea6", [
    M("attack", "Tail Sweep", { dmg: 15 }), M("attack", "Pressure Bite", { dmg: 9, hits: 2 }),
    M("defend", "Blubber Wall", { block: 16 }), M("buff", "Deep Song", { apply: [["strength", 2, "self"]] })],
    "A baby, by leviathan standards. The gallery is barely a crib."),
  E("archivist_prime", "The Archivist Prime", 2, "elite", [84, 96], [70, 95], "acolyte", "#c9b8ff", [
    M("debuff", "Redact", { apply: [["frail", 2, "player"], ["weak", 1, "player"]] }),
    M("attack", "Paper Storm", { dmg: 5, hits: 3 }), M("summon", "Call Scribe", { summon: "drowned_scribe" }),
    M("buff", "Index of Pain", { apply: [["ritual", 2, "self"]] })], "Every drowned book answers to her. So will you."),
  // Act III — Belfry of Ash (8)
  E("ash_seraph", "Ash Seraph", 3, "normal", [52, 62], [24, 38], "seraph", "#e8dcc8", [
    M("attack", "Wing of Cinders", { dmg: 11 }), M("attack", "Judgement", { dmg: 8, hits: 2 }),
    M("buff", "Halo Flare", { apply: [["strength", 2, "self"]] })], "Six wings, all of them smouldering, none of them merciful."),
  E("bell_golem", "Bell Golem", 3, "normal", [64, 76], [26, 40], "golem", "#b08d57", [
    M("attack", "Bronze Fist", { dmg: 13 }), M("defend", "Resonant Shell", { block: 14 }),
    M("special", "Deafening Toll", { dmg: 8, apply: [["weak", 2, "player"]] })], "A bell that learned to walk and hold a grudge."),
  E("void_cantor", "Void Cantor", 3, "normal", [48, 58], [25, 38], "cantor_foe", "#8a6fd9", [
    M("debuff", "Silence", { apply: [["frail", 2, "player"]] }),
    M("attack", "Note of Unmaking", { dmg: 12 }), M("buff", "Dark Crescendo", { apply: [["ritual", 2, "self"]] })],
    "He sings the spaces between the bells, where nothing answers."),
  E("starving_star", "Starving Star", 3, "normal", [44, 54], [24, 37], "star", "#ffe9a8", [
    M("attack", "Flare Bite", { dmg: 10, apply: [["burn", 2, "player"]] }),
    M("attack", "Gravity Well", { dmg: 7, hits: 2 }), M("defend", "Event Horizon", { block: 12 })],
    "It fell into the belfry and has been eating light ever since."),
  E("ash_wyrm", "Ash Wyrm", 3, "normal", [58, 70], [27, 42], "wyrm", "#c96a4a", [
    M("attack", "Ash Breath", { dmg: 12, apply: [["burn", 2, "player"]] }),
    M("attack", "Coil and Crush", { dmg: 9, hits: 2 }), M("buff", "Shed Skin", { apply: [["ward", 5, "self"]] })],
    "It nests in the warmest bell and resents visitors."),
  E("mirror_keeper", "Mirror Keeper", 3, "normal", [50, 60], [25, 39], "shade", "#d9b8ff", [
    M("attack", "Your Own Strike", { dmg: 12 }), M("debuff", "Your Own Fear", { apply: [["vulnerable", 2, "player"], ["weak", 1, "player"]] }),
    M("defend", "Your Own Guard", { block: 13 })], "The last keeper who climbed this far. She is still climbing."),
  E("thorn_revenant", "Thorn Revenant", 3, "normal", [56, 66], [26, 40], "revenant", "#6fae5e", [
    M("attack", "Briar Rend", { dmg: 10, apply: [["poison", 3, "player"]] }),
    M("buff", "Briar Skin", { apply: [["thorns", 4, "self"]] }), M("attack", "Grave Bloom", { dmg: 8, hits: 2 })],
    "The chapel garden's oldest grudge, walking."),
  E("clockwork_cherub", "Clockwork Cherub", 3, "normal", [42, 52], [23, 36], "cherub", "#e8c97a", [
    M("attack", "Gear Saw", { dmg: 6, hits: 3 }), M("buff", "Wind Up", { apply: [["strength", 2, "self"]] }),
    M("attack", "Chime Dart", { dmg: 11 })], "It keeps the belfry's time. It is always striking hour."),
  // Act III elites (2)
  E("seraph_of_the_eighth", "Seraph of the Eighth Bell", 3, "elite", [118, 132], [85, 115], "seraph", "#ffd9a8", [
    M("attack", "Eightfold Judgement", { dmg: 8, hits: 3 }),
    M("debuff", "Silence the Climb", { apply: [["weak", 2, "player"], ["vulnerable", 1, "player"]] }),
    M("buff", "Wings of Wrath", { apply: [["strength", 3, "self"]] }),
    M("defend", "Feather Aegis", { block: 18 })], "Guardian of the second-to-last silence."),
  E("the_unrung", "The Unrung", 3, "elite", [108, 124], [85, 115], "shade", "#a89fd9", [
    M("special", "Note Never Struck", { dmg: 16, apply: [["frail", 1, "player"]] }),
    M("summon", "Call Bell Rat", { summon: "bell_rat" }),
    M("attack", "Resonance Rend", { dmg: 10, hits: 2 }),
    M("buff", "Gathering Silence", { apply: [["ritual", 2, "self"]] })],
    "Every bell that was never cast, given one shared body."),
  // Bosses (3) — phase2 replaces the move list below half HP.
  E("boss_furnace_warden", "The Furnace Warden", 1, "boss", [150, 160], [120, 150], "warden", "#ff5c33", [
    M("attack", "Furnace Slam", { dmg: 13 }), M("summon", "Stoke the Imps", { summon: "soot_imp" }),
    M("buff", "Open the Damper", { apply: [["strength", 2, "self"]] }),
    M("attack", "Flame Jet", { dmg: 8, hits: 2, apply: [["burn", 1, "player"]] })],
    "He has fed the tower's heart for a century and intends to feed it you.",
    { phase2: { at: 0.5, announce: "The Warden throws open every damper!", applySelf: [["strength", 3], ["ward", 4]],
      moves: [M("attack", "White-Hot Slam", { dmg: 17 }), M("attack", "Inferno Jets", { dmg: 7, hits: 3, apply: [["burn", 1, "player"]] }),
              M("buff", "Stoke the Core", { apply: [["strength", 2, "self"]] })] } }),
  E("boss_cistern_mother", "The Cistern Mother", 2, "boss", [190, 205], [140, 175], "mother", "#3d9ec9", [
    M("attack", "Tidal Slam", { dmg: 14 }), M("debuff", "Drowning Song", { apply: [["weak", 2, "player"], ["chill", 2, "player"]] }),
    M("summon", "Birth an Eel", { summon: "cistern_eel" }),
    M("attack", "Pressure Crush", { dmg: 9, hits: 2 })],
    "The black water made a mother of itself, and she is protective of the dark.",
    { phase2: { at: 0.5, announce: "The Cistern Mother rises, flooding the gallery!", applySelf: [["strength", 3], ["regen", 3]],
      moves: [M("attack", "Deluge Slam", { dmg: 19 }), M("attack", "Maelstrom", { dmg: 8, hits: 3 }),
              M("debuff", "Undertow Grip", { apply: [["vulnerable", 2, "player"], ["frail", 1, "player"]] })] } }),
  E("boss_ninth_bell", "The Ninth Bell", 3, "boss", [240, 260], [200, 260], "bellboss", "#c792ff", [
    M("special", "First Toll: Sorrow", { dmg: 15, apply: [["weak", 1, "player"]] }),
    M("attack", "Bronze Resonance", { dmg: 10, hits: 2 }),
    M("buff", "Gather the Peal", { apply: [["ritual", 2, "self"]] }),
    M("debuff", "Deafening", { apply: [["frail", 2, "player"], ["vulnerable", 1, "player"]] })],
    "It rang itself the night of the fire. It has been deciding about you ever since.",
    { phase2: { at: 0.5, announce: "The Ninth Bell cracks — and rings louder!", applySelf: [["strength", 4], ["ward", 6]],
      moves: [M("special", "Final Toll: Ruin", { dmg: 22, apply: [["vulnerable", 1, "player"]] }),
              M("attack", "Shattering Peal", { dmg: 9, hits: 3 }),
              M("buff", "Last Resonance", { apply: [["strength", 3, "self"]] })] } }),
  E("ember_jester", "Ember Jester", 1, "normal", [26, 34], [14, 22], "imp", "#ffb347", [
    M("attack", "Juggling Coals", { dmg: 4, hits: 2, apply: [["burn", 1, "player"]] }),
    M("debuff", "Mocking Bow", { apply: [["weak", 1, "player"]] }),
    M("attack", "Punchline", { dmg: 9 })], "He performed for the keepers. Now he performs at them."),
  E("furnace_cat", "Furnace Cat", 1, "normal", [22, 30], [12, 20], "hound", "#e8a05c", [
    M("attack", "Pounce", { dmg: 8 }), M("attack", "Claw Flurry", { dmg: 3, hits: 3 }),
    M("defend", "Curl Up Warm", { block: 8 })], "Nine lives, all of them spent near the furnace."),
  E("ash_widow", "Ash Widow", 1, "normal", [30, 38], [16, 26], "wraith", "#c9b8d9", [
    M("debuff", "Mourning Veil", { apply: [["frail", 1, "player"], ["weak", 1, "player"]] }),
    M("attack", "Widow's Kiss", { dmg: 7, apply: [["poison", 2, "player"]] }),
    M("buff", "Grief Hardens", { apply: [["ward", 3, "self"]] })], "She mourns the tower. She blames the climbers."),
  E("soot_archer", "Soot Archer", 1, "normal", [24, 32], [14, 23], "acolyte", "#a86a4a", [
    M("attack", "Cinder Arrow", { dmg: 8 }), M("attack", "Volley", { dmg: 4, hits: 2 }),
    M("buff", "Take Aim", { apply: [["strength", 1, "self"]] })], "Arrows fletched with burnt feathers, aimed with old grudges."),
  E("drowned_bell_ringer", "Drowned Bell-Ringer", 2, "normal", [40, 50], [19, 30], "acolyte", "#6fb8d9", [
    M("special", "Waterlogged Toll", { dmg: 9, apply: [["chill", 1, "player"]] }),
    M("debuff", "Sodden Rope", { apply: [["weak", 2, "player"]] }),
    M("attack", "Clapper Club", { dmg: 11 })], "He still rings his bell. The water rings back."),
  E("gallery_serpent", "Gallery Serpent", 2, "normal", [42, 52], [20, 32], "eel", "#5ea88a", [
    M("attack", "Constrict", { dmg: 9, apply: [["frail", 1, "player"]] }),
    M("attack", "Fang Strike", { dmg: 8, apply: [["poison", 3, "player"]] }),
    M("buff", "Shed and Shine", { apply: [["dexterity", 1, "self"], ["ward", 3, "self"]] })],
    "It swims the flooded halls like it owns the plumbing."),
  E("frost_choir", "Frost Choir", 2, "normal", [38, 48], [20, 31], "choir", "#b8d9ec", [
    M("debuff", "Winter Hymn", { apply: [["chill", 2, "player"]] }),
    M("attack", "Icicle Verse", { dmg: 6, hits: 2 }),
    M("buff", "Frozen Crescendo", { apply: [["ritual", 1, "self"]] })], "Their harmonies freeze mid-air and shatter on you."),
  E("cistern_crab", "Cistern Crab", 2, "normal", [50, 62], [21, 33], "golem", "#7a9ab8", [
    M("attack", "Pincer Crush", { dmg: 11 }), M("defend", "Shell Up", { block: 14 }),
    M("attack", "Scuttle Slam", { dmg: 8, hits: 2 })], "It guards the deep pipes and pinches first, always."),
  E("ash_paladin", "Ash Paladin", 3, "normal", [60, 72], [27, 42], "knight", "#d9c9a8", [
    M("attack", "Oathbound Blade", { dmg: 13 }), M("defend", "Aegis of Ash", { block: 14 }),
    M("buff", "Swear the Oath", { apply: [["strength", 2, "self"]] })], "His order burned. His oath did not get the message."),
  E("void_moth", "Void Moth", 3, "normal", [46, 56], [24, 38], "moth", "#a88fd9", [
    M("attack", "Wing of Nothing", { dmg: 10, apply: [["frail", 1, "player"]] }),
    M("debuff", "Eat the Light", { apply: [["weak", 2, "player"]] }),
    M("attack", "Dust of Stars", { dmg: 6, hits: 2 })], "It feeds on lamplight and the idea of lamplight."),
  E("bell_wraith", "Bell Wraith", 3, "normal", [54, 64], [26, 40], "wraith", "#c9a86a", [
    M("special", "Phantom Toll", { dmg: 12, apply: [["vulnerable", 1, "player"]] }),
    M("attack", "Rope Lash", { dmg: 7, hits: 2 }),
    M("buff", "Gather Resonance", { apply: [["ritual", 2, "self"]] })], "A keeper who became the sound she used to make."),
  E("thorn_colossus", "Thorn Colossus", 3, "normal", [70, 84], [28, 44], "revenant", "#5e9a4a", [
    M("attack", "Briar Fist", { dmg: 14 }), M("buff", "Bark Skin", { apply: [["thorns", 4, "self"], ["ward", 3, "self"]] }),
    M("attack", "Root Slam", { dmg: 9, hits: 2 })], "The chapel garden's final argument, standing up."),
  E("keeper_of_ashes", "Keeper of Ashes", 3, "elite", [124, 140], [90, 120], "warden", "#ff9a5c", [
    M("attack", "Ashen Verdict", { dmg: 16 }), M("summon", "Raise Ash Acolyte", { summon: "ash_acolyte" }),
    M("buff", "Crown of Cinders", { apply: [["strength", 3, "self"]] }),
    M("special", "Pyre Wave", { dmg: 10, apply: [["burn", 2, "player"]] })],
    "The first keeper, who stayed. She tests everyone who climbs."),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// ------------------------------------------------------------------- events
// Each choice carries an outcome object the engine resolves: gold, heal,
// hurt, maxHp, card (random class card), relic, potion, upgrade (random
// card), remove (random card), fight ("normal"|"elite"), plus result text.
const EV = (id, title, acts, body, choices) => ({ id, title, acts, body, choices });
const CH = (label, detail, outcome) => ({ label, detail, outcome });

export const EVENTS = [
  EV("weeping_statue", "The Weeping Statue", [1, 2, 3],
    "A keeper carved in salt stands weeping into a basin. The tears are warm. A plaque reads: SHE RANG SO OTHERS COULD RUN.",
    [CH("Drink from the basin", "Heal 14 HP", { heal: 14, text: "It tastes of sea air and relief. Your wounds close like doors." }),
     CH("Take the offering coins", "Gain 70 Gold", { gold: 70, text: "The statue weeps a little harder. You walk a little richer." }),
     CH("Leave a prayer", "Gain a random card", { card: true, text: "A card floats to the basin's surface, dry as a held breath." })]),
  EV("furnace_shrine", "Shrine of the First Spark", [1],
    "A shrine built around a single coal that has burned since before the tower. Pilgrims pressed their palms to it for luck.",
    [CH("Press your palm", "Lose 6 HP, gain a relic", { hurt: 6, relic: true, text: "It brands a pattern into your skin — and into your luck." }),
     CH("Warm your hands", "Heal 8 HP", { heal: 8, text: "The oldest warmth in the tower, shared freely." }),
     CH("Steal the coal", "Gain 90 Gold, lose 10 HP", { gold: 90, hurt: 10, text: "It burns through three pouches before it cools. Worth it. Probably." })]),
  EV("drowned_library", "The Drowned Library", [2],
    "Shelves rise from black water, books swollen but legible. One volume floats open, its pages turning themselves.",
    [CH("Read the floating book", "Gain a random card", { card: true, text: "It teaches you a technique in a language you almost know." }),
     CH("Search the shelves", "Gain 65 Gold", { gold: 65, text: "Bookmarks of hammered gold, left by readers in a hurry." }),
     CH("Dive for the deep shelf", "Lose 8 HP, gain a relic", { hurt: 8, relic: true, text: "Something down there hands you a treasure and lets go. This time." })]),
  EV("thorn_chapel", "The Overgrown Chapel", [1, 2, 3],
    "Briars have woven the pews into nests. On the altar, a single rose grows from a crack in the stone, impossibly red.",
    [CH("Take the rose", "Gain 5 Max HP", { maxHp: 5, text: "It roots in your pack and blooms toward your heartbeat." }),
     CH("Rest among the briars", "Heal 12 HP", { heal: 12, text: "The thorns curve away from you, polite as old ushers." }),
     CH("Cut a path through", "Fight a normal enemy", { fight: "normal", text: "The garden objects. Vigorously." })]),
  EV("bell_foundry", "The Bell Foundry", [1, 3],
    "A half-cast bell hangs over its mould, bronze still breathing heat. The founder's tools lie ready, as if she stepped out a century ago.",
    [CH("Finish the casting", "Upgrade a random card", { upgrade: true, text: "You pour, you strike, you listen. One of your techniques rings truer." }),
     CH("Melt down the scraps", "Gain 80 Gold", { gold: 80, text: "Bronze remembers being money. It settles back into the role." }),
     CH("Ring the unfinished bell", "Gain a potion, lose 5 HP", { potion: true, hurt: 5, text: "The note is wrong in a way that rearranges your ribs — and your supplies." })]),
  EV("gambling_ghosts", "The Gambling Ghosts", [1, 2, 3],
    "Three translucent keepers play dice on a landing, betting memories. They wave you in with hands that pass through the cards.",
    [CH("Bet 50 Gold", "50% gain 130 Gold, else lose 50", { gamble: { stake: 50, prize: 130 }, text: "The dice roll through the floor, the ceiling, and your expectations." }),
     CH("Watch and learn", "Gain a random card", { card: true, text: "You memorise a trick older than the tower." }),
     CH("Decline politely", "Nothing happens", { text: "They shrug in unison and return to eternity's smallest stakes." })]),
  EV("cistern_voice", "Voice in the Cistern", [2],
    "From the black water, a voice exactly like yours says: 'Throw something in. I will throw something back.'",
    [CH("Throw in 40 Gold", "Gain a relic", { gold: -40, relic: true, text: "Something rises in exchange, dripping and valuable." }),
     CH("Throw in a question", "Gain a random card", { card: true, text: "The answer arrives as a technique you did not know you knew." }),
     CH("Throw in nothing", "Heal 6 HP", { heal: 6, text: "'Wise,' says your voice, and the water stills around your reflection." })]),
  EV("ash_market", "The Ash Market", [1, 2, 3],
    "A peddler with a cart of salvaged wonders has set up between floors. 'Everything must go,' she says. 'The tower insists.'",
    [CH("Buy a mystery bundle", "Pay 60 Gold, gain a relic", { gold: -60, relic: true, text: "Wrapped in curtain cloth: exactly what you needed, suspiciously." }),
     CH("Buy trail rations", "Pay 30 Gold, heal 15 HP", { gold: -30, heal: 15, text: "Smoked, salted, and better than anything the tower served alive." }),
     CH("Haggle for gossip", "Gain 35 Gold", { gold: 35, text: "She pays you to leave before you lower the tone. Fair." })]),
  EV("broken_stair", "The Broken Stair", [1, 2, 3],
    "The stair ends in a gap over a long, warm drop. A rope of bell-cord hangs within reach, frayed in interesting places.",
    [CH("Swing across", "Lose 7 HP, gain 75 Gold", { hurt: 7, gold: 75, text: "You land in a treasurer's nook, mostly intact." }),
     CH("Climb carefully", "Heal 5 HP", { heal: 5, text: "Slow, safe, and the view steadies your heart." }),
     CH("Leap and pray", "Gain a random card", { card: true, text: "Mid-air, inspiration. Landing, technique." })]),
  EV("frozen_keeper", "The Frozen Keeper", [2, 3],
    "A keeper stands frozen mid-ring, rope in hand, expression of pure surprise. Something glints in her other fist.",
    [CH("Thaw her gently", "Gain a potion", { potion: true, text: "She gasps, thanks you, and presses her emergency flask into your hand." }),
     CH("Take the glinting thing", "Gain 85 Gold, lose 6 HP", { gold: 85, hurt: 6, text: "The ice bites back, but the gem is yours." }),
     CH("Ring her bell for her", "Upgrade a random card", { upgrade: true, text: "The note completes her interrupted duty — and sharpens yours." })]),
  EV("moth_nursery", "The Moth Nursery", [1, 3],
    "Hundreds of ember moths pupate in the warm rafters, glowing like a second, smaller sky.",
    [CH("Gather shed wings", "Gain 55 Gold", { gold: 55, text: "Alchemists pay absurdly for these. You ask no questions." }),
     CH("Let them land on you", "Heal 10 HP", { heal: 10, text: "A hundred warm feet. Strangely, deeply restful." }),
     CH("Disturb the rafters", "Fight a normal enemy", { fight: "normal", text: "The sky objects to being poked." })]),
  EV("confessional", "The Confessional", [1, 2, 3],
    "A confessional booth, intact, curtain swaying though there is no wind. From inside, a patient silence.",
    [CH("Confess your worst climb", "Remove a random card", { remove: true, text: "You leave lighter. Something in your deck stops weighing on you." }),
     CH("Confess your fears", "Heal 12 HP", { heal: 12, text: "The silence absolves you. It is very good at its job." }),
     CH("Ask who is in there", "Gain a random card", { card: true, text: "The curtain parts on nobody — and a lesson." })]),
  EV("tide_pools", "Tide Pools of the Gallery", [2],
    "Impossible tide pools dot the flooded gallery, each holding a miniature sea with miniature weather.",
    [CH("Fish a pool", "Gain a potion", { potion: true, text: "You catch a bottle. The sea inside it waves." }),
     CH("Drink from a pool", "Gain 6 Max HP", { maxHp: 6, text: "It tastes of every shore at once. You feel larger inside." }),
     CH("Study the tiny storms", "Gain a random card", { card: true, text: "Weather, at doll scale, still teaches real lessons." })]),
  EV("duelling_bells", "The Duelling Bells", [3],
    "Two small bells hang facing each other, swinging in turns, ringing challenges. A third rope waits for a referee.",
    [CH("Referee the duel", "Upgrade a random card", { upgrade: true, text: "You learn timing from masters of it." }),
     CH("Join as third bell", "Lose 8 HP, gain a relic", { hurt: 8, relic: true, text: "You lose the duel and win their respect, which is heavier and more useful." }),
     CH("Bet on the left bell", "Gain 60 Gold", { gold: 60, text: "The left bell has never lost. The ghosts pay up, grumbling." })]),
  EV("root_cellar", "The Root Cellar", [1, 2],
    "Below a trapdoor, roots have grown through wine racks, drinking vintages older than the tower's bells.",
    [CH("Tap a root", "Heal 14 HP", { heal: 14, text: "Sap and wine and something older. Your head clears beautifully." }),
     CH("Harvest the bottles", "Gain 70 Gold", { gold: 70, text: "Collectors will pay anything for pre-fire vintages." }),
     CH("Follow the deepest root", "Gain a random card", { card: true, text: "It leads to a technique carved in living wood." })]),
  EV("mirror_hall", "Hall of Smoked Mirrors", [2, 3],
    "Every mirror shows you one floor higher, one wound worse, one decision braver. One reflection is smiling wrong.",
    [CH("Shatter the wrong mirror", "Fight an elite enemy", { fight: "elite", text: "Your reflection steps out to discuss it." }),
     CH("Study your braver self", "Upgrade a random card", { upgrade: true, text: "You copy her stance. It fits." }),
     CH("Cover the mirrors", "Heal 10 HP", { heal: 10, text: "Rest comes easier unobserved." })]),
  EV("pilgrim_camp", "Pilgrim's Camp", [1, 2, 3],
    "A bedroll, a cold fire, a journal open to: 'Day 9. The bells are kind today. Tomorrow, the ninth.' The pilgrim is not here.",
    [CH("Read the journal", "Gain a random card", { card: true, text: "Her notes on the climb are worth more than her supplies." }),
     CH("Use the supplies", "Heal 12 HP", { heal: 12, text: "You leave a note of thanks and a coin for luck." }),
     CH("Take the pilgrim's pack", "Gain 65 Gold", { gold: 65, text: "She would want it used. You tell yourself this firmly." })]),
  EV("furnace_choir", "The Furnace Choir", [1],
    "Workers' ghosts stoke an invisible furnace, singing the shift-song. The foreman gestures: one more pair of hands?",
    [CH("Join the shift", "Lose 6 HP, gain 95 Gold", { hurt: 6, gold: 95, text: "Ghost wages, paid in real coin. The union is eternal." }),
     CH("Learn the shift-song", "Gain a random card", { card: true, text: "A rhythm for work, war, and climbing." }),
     CH("Warm yourself and watch", "Heal 8 HP", { heal: 8, text: "The song settles into your bones like heat into iron." })]),
  EV("drowned_chapel", "The Drowned Chapel", [2],
    "Pews float in formation. The altar candle burns underwater, blue and patient, lighting a drowned hymnal.",
    [CH("Read the hymnal", "Gain a random card", { card: true, text: "The verses are about breathing. You learn." }),
     CH("Take the blue candle", "Gain a relic", { relic: true, text: "It burns in your pack, cold and faithful." }),
     CH("Pray for the drowned", "Heal 13 HP", { heal: 13, text: "The water around you warms by one degree of mercy." })]),
  EV("star_observatory", "The Observatory", [3],
    "A telescope points not at the sky but at the belfry. Through it, the ninth bell looks close enough to touch, and aware of being watched.",
    [CH("Look through the telescope", "Gain a random card, lose 5 HP", { card: true, hurt: 5, text: "It looks back. You learn something. It learns something too." }),
     CH("Chart the ash-stars", "Upgrade a random card", { upgrade: true, text: "Navigation by cinders: an exact and useful science." }),
     CH("Sell the brass fittings", "Gain 75 Gold", { gold: 75, text: "The astronomer is long gone. The brass is not." })]),
  EV("hungry_door", "The Hungry Door", [1, 2, 3],
    "A door with a mouth for a keyhole. It whispers: 'Feed me something you value, and I will open onto something better.'",
    [CH("Feed it 50 Gold", "Gain a relic", { gold: -50, relic: true, text: "It chews thoughtfully and opens onto treasure." }),
     CH("Feed it a memory", "Remove a random card, heal 8 HP", { remove: true, heal: 8, text: "You cannot recall what you gave. You feel wonderful." }),
     CH("Feed it a ration", "Gain 40 Gold", { gold: 40, text: "It spits out coins from previous, richer meals. Manners." })]),
  EV("ember_garden", "The Ember Garden", [1, 3],
    "Flowers of living coal bloom in a rooftop bed, tended by a gardener made of smoke who nods at you, collegially.",
    [CH("Help with the weeding", "Heal 11 HP", { heal: 11, text: "The smoke gardener shares techniques and a thermos." }),
     CH("Pick a coal-flower", "Gain a potion", { potion: true, text: "Bottled carefully, it becomes something potent." }),
     CH("Ask about the ninth bell", "Gain a random card", { card: true, text: "The gardener draws an answer in smoke. You memorise it." })]),
  EV("flooded_vault", "The Flooded Vault", [2],
    "A vault door stands open under two feet of black water. Inside, strongboxes glint. Something long moves between them.",
    [CH("Wade in quietly", "Gain 90 Gold", { gold: 90, text: "You and the long thing agree to ignore each other. Profitably." }),
     CH("Dive for the deep box", "Lose 9 HP, gain a relic", { hurt: 9, relic: true, text: "The long thing objects, briefly, with teeth. The relic is worth it." }),
     CH("Leave it be", "Heal 6 HP", { heal: 6, text: "Some doors are open for a reason. You rest instead." })]),
  EV("bell_ringers_grave", "The Bell-Ringer's Grave", [3],
    "A grave in the belfry floor, marked with a rope instead of a stone. The rope still sways, gently, in no wind.",
    [CH("Pull the rope once", "Upgrade a random card", { upgrade: true, text: "Somewhere above, a bell approves of your technique." }),
     CH("Leave an offering", "Pay 35 Gold, gain 7 Max HP", { gold: -35, maxHp: 7, text: "The grave accepts. Your heart beats steadier." }),
     CH("Dig, guiltily", "Gain 80 Gold, lose 8 HP", { gold: 80, hurt: 8, text: "Buried with his savings and his opinions. Both surface." })]),
  EV("wandering_merchant_ghost", "The Wandering Merchant", [1, 2, 3],
    "A merchant whose cart passes through walls offers a single item, price negotiable, existence optional.",
    [CH("Buy the glowing thing", "Pay 70 Gold, gain a relic", { gold: -70, relic: true, text: "It stays solid after he leaves. Mostly." }),
     CH("Buy the bottled thing", "Pay 40 Gold, gain a potion", { gold: -40, potion: true, text: "He winks with an eye that is briefly elsewhere." }),
     CH("Sell him your story", "Gain 45 Gold", { gold: 45, text: "He pays in coin and asks for the ending later." })]),
  EV("ash_rain", "Ash Rain", [1, 3],
    "It rains ash, soft and warm, burying the landing in grey. Shapes move in it, unbothered, almost graceful.",
    [CH("Dance in it", "Heal 9 HP", { heal: 9, text: "The shapes applaud with hands like falling leaves." }),
     CH("Gather the warm ash", "Gain a potion", { potion: true, text: "Alchemically interesting, the shapes assure you." }),
     CH("Challenge a shape", "Fight a normal enemy", { fight: "normal", text: "It bows, and the duel begins." })]),
  EV("silent_bell", "The Silent Bell", [3],
    "One of the eight silent bells hangs here, cracked through. Pressing an ear to it, you hear the tower's whole history, muffled.",
    [CH("Listen long", "Gain a random card", { card: true, text: "History, at this volume, is a teacher." }),
     CH("Strike it softly", "Heal 12 HP", { heal: 12, text: "It cannot ring, but it can hum. The hum mends." }),
     CH("Take a bronze shard", "Gain 70 Gold", { gold: 70, text: "The bell does not object. It has shards to spare." })]),
  EV("last_keeper", "The Last Keeper", [1, 2, 3],
    "An old keeper sits by a cold brazier, polishing a bell that is not there. 'Sit,' she says. 'The tower can wait one story.'",
    [CH("Hear her story", "Gain a random card", { card: true, text: "It ends with a technique and a warning, in that order." }),
     CH("Share your rations", "Heal 15 HP", { heal: 15, text: "She shares hers back, doubled by some keeper's trick." }),
     CH("Ask about the ninth bell", "Upgrade a random card", { upgrade: true, text: "'It is afraid,' she says, 'of being rung by someone kind.' You stand straighter." })]),
];
export const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

// ------------------------------------------------- expansion: events (+12)
EVENTS.push(
  EV("rope_bridge", "The Rope Bridge", [1, 2, 3],
    "A bridge of bell-rope spans a shaft of warm air. Halfway across, a toll-keeper's ghost holds out a translucent hand.",
    [CH("Pay the toll", "Pay 30 Gold, gain a random card", { gold: -30, card: true, text: "He bows and teaches you the crossing-song as you pass." }),
     CH("Sprint past him", "Lose 6 HP, gain 55 Gold", { hurt: 6, gold: 55, text: "The bridge objects. The far side has a strongbox. Worth it." }),
     CH("Ask his story", "Heal 9 HP", { heal: 9, text: "A century of tolls, told kindly. You rest your feet and your heart." })]),
  EV("furnace_oracle", "The Furnace Oracle", [1],
    "Faces form in the furnace flames, mouthing answers to questions nobody has asked yet. One face looks exactly like yours.",
    [CH("Ask about the climb", "Upgrade a random card", { upgrade: true, text: "Your face in the fire shows you a better stance. You copy it." }),
     CH("Ask about treasure", "Gain 80 Gold", { gold: 80, text: "It mouths a location. The location is generous." }),
     CH("Ask about the ninth bell", "Gain a random card, lose 5 HP", { card: true, hurt: 5, text: "The answer burns a little. All true answers here do." })]),
  EV("sunken_choir_stalls", "Sunken Choir Stalls", [2],
    "Choir stalls rise from the flood like wooden islands. Sheet music floats between them, still legible, still harmonising faintly.",
    [CH("Sing the floating verse", "Gain a random card", { card: true, text: "The water harmonises. So does your deck." }),
     CH("Search the stalls", "Gain 60 Gold", { gold: 60, text: "Hymnals with gold-leaf edges, left by a choir in a hurry." }),
     CH("Rest on a stall", "Heal 11 HP", { heal: 11, text: "Rocked gently by black water and old music." })]),
  EV("thorn_throne", "The Thorn Throne", [2, 3],
    "A throne of woven briars sits in a ruined audience chamber. Something about it invites sitting. Something else warns against it.",
    [CH("Sit the throne", "Gain 6 Max HP, lose 6 HP", { maxHp: 6, hurt: 6, text: "The briars crown you and cut you, in that order. You feel larger." }),
     CH("Take a cutting", "Gain a potion", { potion: true, text: "Bottled briar essence, potent and prickly." }),
     CH("Burn it down", "Gain 70 Gold", { gold: 70, text: "In the ashes: a century of dropped tribute." })]),
  EV("bell_menders", "The Bell-Menders", [1, 3],
    "Two ghosts with hammers and tuning forks are repairing a crack in a silent bell. They could use a third pair of hands — or a song.",
    [CH("Help with the repair", "Upgrade a random card", { upgrade: true, text: "You learn to strike true, in bronze and in battle." }),
     CH("Sing while they work", "Heal 12 HP", { heal: 12, text: "The bell hums along. So do your wounds, closing." }),
     CH("Ask for payment", "Gain 65 Gold", { gold: 65, text: "Ghost coin spends the same as any other. Better, even." })]),
  EV("drowned_market", "The Drowned Market", [2],
    "Stalls stand in knee-deep water, tended by merchants who do not seem to mind being translucent. Everything is half price and twice haunted.",
    [CH("Buy the glowing bundle", "Pay 55 Gold, gain a relic", { gold: -55, relic: true, text: "It drips for a day, then settles into usefulness." }),
     CH("Buy preserved rations", "Pay 25 Gold, heal 14 HP", { gold: -25, heal: 14, text: "Pickled, smoked, and older than the flood. Delicious." }),
     CH("Trade stories", "Gain a random card", { card: true, text: "The merchants collect endings. Yours is still unwritten, which delights them." })]),
  EV("ashen_confessional", "The Ashen Confessional", [3],
    "A confessional of blackened oak. Inside, a voice like settling ash says: 'Confess what you are climbing for.'",
    [CH("Confess the truth", "Remove a random card, heal 10 HP", { remove: true, heal: 10, text: "You leave lighter in every way that matters." }),
     CH("Confess a lie", "Gain 75 Gold", { gold: 75, text: "The voice laughs and pays you for the performance." }),
     CH("Ask its confession", "Gain a random card", { card: true, text: "It confesses a technique. Absolution, of a kind." })]),
  EV("ember_well", "The Ember Well", [1, 3],
    "A well shaft glows from below, breathing warm air in slow pulses, like the tower dreaming. A bucket hangs ready.",
    [CH("Lower the bucket", "Gain a potion", { potion: true, text: "It comes up full of something warm, bright and useful." }),
     CH("Climb down a little", "Lose 7 HP, gain a relic", { hurt: 7, relic: true, text: "The dream notices you. It lets you take a souvenir anyway." }),
     CH("Warm yourself at the rim", "Heal 10 HP", { heal: 10, text: "The tower's dream is, for once, a kind one." })]),
  EV("frozen_waterfall", "The Frozen Waterfall", [2, 3],
    "A waterfall hangs frozen mid-roar, and inside the ice, fish, coins and one very surprised keeper are suspended like a painting.",
    [CH("Chip out the coins", "Gain 85 Gold", { gold: 85, text: "Cold work, warm reward." }),
     CH("Free the keeper", "Gain a random card", { card: true, text: "She thaws, gasps, and teaches you her best trick in thanks." }),
     CH("Drink the meltwater", "Heal 13 HP", { heal: 13, text: "It tastes of the moment before the freeze. Restorative." })]),
  EV("garden_of_bells", "The Garden of Bells", [1, 2, 3],
    "Small bells grow on stems here, chiming when the warm air moves. The gardener — a scarecrow in keeper's robes — seems to approve of visitors.",
    [CH("Pick a bell-flower", "Gain a relic", { relic: true, text: "It chimes in your pack, softly, at useful moments." }),
     CH("Tend the garden", "Heal 12 HP", { heal: 12, text: "Weeding to music. The scarecrow's approval is palpable." }),
     CH("Harvest the stems", "Gain 60 Gold", { gold: 60, text: "Bell-bronze stems fetch a fine price below." })]),
  EV("last_lantern", "The Last Lantern", [1, 2, 3],
    "One lantern still burns on this landing, tended by nobody, burning oil that should have run out a century ago. Its light feels deliberate.",
    [CH("Take the lantern", "Gain a random card", { card: true, text: "The light shows you a technique written on the wall in soot." }),
     CH("Sit in its light", "Heal 12 HP", { heal: 12, text: "Someone kept this burning for climbers. You honour them by resting." }),
     CH("Refill it with your oil", "Pay 20 Gold, gain 5 Max HP", { gold: -20, maxHp: 5, text: "The flame stands taller. So do you." })]),
  EV("ninth_echo", "An Echo of the Ninth", [3],
    "From above, faintly, a single bell-note rolls down the shaft — not struck, not rung, just remembered by the stone. It asks a question in pure tone.",
    [CH("Answer with your voice", "Upgrade a random card", { upgrade: true, text: "The stone approves of your pitch and sharpens your technique." }),
     CH("Answer with silence", "Heal 14 HP", { heal: 14, text: "The note settles into your bones like rest." }),
     CH("Answer with a shout", "Fight an elite enemy", { fight: "elite", text: "Something above shouts back, and comes down to discuss it." })]),
);

// --------------------------------------------------------------------- lore
// The tower's history, readable in the codex (press C). Short chapters the
// keepers carved into landings for whoever climbed next.
export const LORE = [
  { title: "The Nine Bells", body: "The tower was raised to hold nine bells, one for each duty of the keepers: dawn, labour, prayer, warning, mourning, harvest, storm, silence, and the ninth — whose duty was never written down. The first eight rang for three hundred years. The ninth was cast last, from bronze melted with the founder's own wedding ring, and it was only ever rung once." },
  { title: "The Night of the Fire", body: "Nobody agrees where the fire started: the kitchens, the foundry, the chapel candles, a keeper's heart. What is agreed is that the ninth bell rang itself that night, without hands, and every keeper who heard it either ran down or climbed up. The ones who climbed are still climbing, in one form or another." },
  { title: "The Smouldering Floors", body: "The lower tower never finished burning. Kitchens still warm their pots, the foundry still breathes, and soot imps nest in the chimneys like sparrows. Keepers call these floors the kind ones, which tells you everything about the floors above." },
  { title: "The Drowned Galleries", body: "When the fire reached the archives, the cisterns burst upward — or were opened by someone who loved books more than safety. The water won its argument with the fire and stayed to gloat. Now the galleries flood and freeze by turns, and the drowned scribes still catalogue the damage." },
  { title: "The Belfry of Ash", body: "Above the galleries the tower thins into the belfry, where ash falls upward on still days and the eight silent bells hang like held breath. Seraphs of cinder guard the landings. The ninth bell hangs at the top, cracked, patient, and — the carvings insist — afraid." },
  { title: "On Keepers", body: "A keeper is not chosen; a keeper is whoever picks up the rope. The Ashen Bellkeeper rang the warning. The Cistern Oracle read the flood. The Thorn Cantor sang the garden through the fire. Each climbs for a different reason, and the tower, fair in its cruelty, tests each of them the same way." },
  { title: "On Cards", body: "Keepers fight with techniques, not weapons: a toll, a tide, a psalm, remembered in the hands. A deck is a life edited down to what works. The tower rewards the keeper who cuts ruthlessly and upgrades what remains — a lean deck rings true, a fat one only rattles." },
  { title: "On Relics", body: "Everything in the tower was somebody's treasure: a clapper, a locket, a key, a crown. Relics remember their owners' luck and lend it to whoever carries them next. The merchants price them by weight. The keepers price them by the floors they save." },
  { title: "On Intents", body: "Nothing in the tower hides its intentions. The hound crouches before it bites; the bell gathers its peal; even the ninth bell shows its toll before it falls. This is the tower's one mercy, and the whole of a keeper's craft: read what is coming, and be elsewhere in your heart." },
  { title: "The Ash Market", body: "Wherever keepers climb, the Ash Market appears between floors, peddling salvaged wonders at prices set by desperation. The peddler claims the tower insists everything must go. Nobody has seen her climb, descend, or arrive. Her card-removal service is, however, entirely real." },
  { title: "Rest Sites", body: "Braziers mark the landings where the tower allows rest. A keeper may sleep and mend, or sit at the smith's stone and hammer one technique sharper. Every keeper who ever climbed has stood at that choice, and every one of them has chosen wrong at least once." },
  { title: "Ascension", body: "Some keepers climb the tower as it is. Others ask it to be worse: hotter, heavier, less merciful, rung at white heat. The tower obliges with something like respect. Ascension is not a difficulty setting; it is a conversation the keeper starts and the tower finishes." },
  { title: "The Daily Tower", body: "Each dawn the tower rearranges itself — rooms, foes, treasures — and every keeper who climbs that day climbs the same arrangement. They compare notes at the bottom, over whatever the Ash Market is selling, and argue about the one room that got them all." },
  { title: "What the Ninth Bell Wants", body: "The last carving before the belfry reads: IT IS AFRAID OF BEING RUNG BY SOMEONE KIND. Whether that is a warning or an invitation, no keeper has yet returned to say. The climb continues. The bell decides. Ring true." },
];

EVENTS.push(
  EV("soot_library", "The Soot Library", [1],
    "Books bound in chimney leather, shelved in a room that is mostly chimney. The librarian is a cat made of smoke, and it is watching you read.",
    [CH("Read the keeper's manual", "Upgrade a random card", { upgrade: true, text: "Chapter one: strike true. Chapter two: see chapter one." }),
     CH("Borrow a book", "Gain a random card", { card: true, text: "The cat stamps your hand with a paw of soot. Due date: never." }),
     CH("Nap by the hearth", "Heal 11 HP", { heal: 11, text: "The smoke cat curls up nearby. Warmth, shared." })]),
  EV("drowned_bell_tower", "The Drowned Bell", [2],
    "A bell hangs in a flooded shaft, half-submerged, tolling softly whenever the water moves. Its note is deep, green and patient.",
    [CH("Ring it properly", "Gain a relic", { relic: true, text: "The note rolls through the galleries and something answers with treasure." }),
     CH("Dive to its clapper", "Lose 7 HP, gain 85 Gold", { hurt: 7, gold: 85, text: "Old offerings cluster below, guarded by cold and eels." }),
     CH("Listen to the water", "Gain a random card", { card: true, text: "The tolling teaches a rhythm your hands remember." })]),
  EV("thorn_orchard", "The Thorn Orchard", [2, 3],
    "Apple trees grow through the chapel roof, fruiting out of season, thorns polished like cutlery. The apples glow faintly.",
    [CH("Eat a glowing apple", "Gain 6 Max HP", { maxHp: 6, text: "It tastes of orchards and thunderstorms. You feel rooted." }),
     CH("Gather a basket", "Gain 70 Gold", { gold: 70, text: "The Ash Market pays absurdly for glowing fruit." }),
     CH("Prune the thorns", "Heal 10 HP", { heal: 10, text: "The trees sigh, drop their guard, and share their shade." })]),
  EV("keepers_wager", "The Keeper's Wager", [1, 2, 3],
    "A ghost keeper deals cards on a landing and grins. 'One hand. Your luck against mine. The tower deals, so blame the tower.'",
    [CH("Bet 60 Gold", "50% gain 150 Gold, else lose 60", { gamble: { stake: 60, prize: 150 }, text: "The cards fall like ash. The ghost's grin widens either way." }),
     CH("Play for a lesson", "Gain a random card", { card: true, text: "You lose the hand and win the technique. He respects that." }),
     CH("Fold and chat", "Heal 8 HP", { heal: 8, text: "He tells you about the old tower. It sounds almost kind." })]),
  EV("furnace_chapel", "The Furnace Chapel", [1],
    "A chapel built inside the great furnace's throat, pews of slag, altar of banked coals. The heat here is a kind of music.",
    [CH("Pray at the coals", "Heal 14 HP", { heal: 14, text: "The warmth finds every ache and argues it away." }),
     CH("Take a coal relic", "Lose 6 HP, gain a relic", { hurt: 6, relic: true, text: "It burns your palm in the shape of a blessing." }),
     CH("Ring the slag bell", "Upgrade a random card", { upgrade: true, text: "The note is rough, true, and exactly what your technique needed." })]),
  EV("star_pool", "The Star Pool", [2, 3],
    "A pool of black water reflects a sky that is not above the tower — stars in constellations no keeper named, moving slowly.",
    [CH("Drink the starlight", "Gain a random card", { card: true, text: "Constellations rearrange your thoughts into a technique." }),
     CH("Name a constellation", "Gain 65 Gold", { gold: 65, text: "Somewhere below, an astronomer pays for the naming rights." }),
     CH("Float and rest", "Heal 13 HP", { heal: 13, text: "You drift among unnamed stars. The tower waits." })]),
  EV("ashen_choir_rehearsal", "Choir Rehearsal", [3],
    "Ghost choristers rehearse in the belfry stair, stopping and starting at a conductor's silent beat. They need a ninth voice.",
    [CH("Sing the ninth part", "Upgrade a random card", { upgrade: true, text: "Your voice fits the harmony like it was written for you. It was." }),
     CH("Listen from the stair", "Heal 12 HP", { heal: 12, text: "The rehearsal is more beautiful than most performances." }),
     CH("Ask about the finale", "Gain a random card, lose 5 HP", { card: true, hurt: 5, text: "The conductor shows you the last page. It costs to look." })]),
  EV("keepers_cache", "The Keeper's Cache", [1, 2, 3],
    "Behind a loose stone, a keeper's emergency cache: oil, rope, coin, and a note reading FOR WHOEVER CLIMBS NEXT. CLIMB WELL.",
    [CH("Take the supplies", "Heal 10 HP, gain 40 Gold", { heal: 10, gold: 40, text: "You leave a note of thanks in the same hand as the last keeper." }),
     CH("Take only the coin", "Gain 75 Gold", { gold: 75, text: "The next keeper can have the oil. You tell yourself this firmly." }),
     CH("Add your own supplies", "Pay 30 Gold, gain 6 Max HP", { gold: -30, maxHp: 6, text: "Generosity, banked with the tower, pays interest in courage." })]),
);

LORE.push(
  { title: "On Potions", body: "The tower's alchemists bottled everything: fire, frost, courage, time. A potion is a card you do not have to draw, which makes it the most honest item in the tower — and the one keepers hoard longest, saving it for a worse floor that always, eventually, arrives." },
  { title: "On Elites", body: "Some inhabitants of the tower have grown into their grudges: the Furnace Brute, the Archivist Prime, the Seraph of the Eighth Bell. Elites guard the best relics and the shortest routes. The map marks them honestly. Walking into one is a decision, never an accident." },
  { title: "On Shops and Removal", body: "Every keeper learns the same arithmetic: a deck of thirty good cards loses to a deck of fifteen great ones. The Ash Market's removal service — the peddler un-remembering a card for a fee — is the most powerful item in the tower, and it is not even an item." },
  { title: "On Seeds", body: "A seed is a tower's name. Speak the same name and the tower arranges itself the same way: same rooms, same foes, same treasures, same traps for the unwary. Keepers trade seeds like maps, and argue about whose tower was cruellest." },
  { title: "The Keeper's Craft", body: "Read the intent. Spend the energy. Keep the deck lean. Rest before the boss, smith when you dare, and never — the carvings are unanimous on this — never trust a door with a mouth for a keyhole to be generous twice." },
  { title: "After the Ninth", body: "What happens when the ninth bell rings true? The carvings end there, mid-sentence, as if the carver put down the chisel and went to listen. Perhaps that is the answer. Perhaps the tower becomes only a tower, and the keepers finally get to be only people." },
);

EVENTS.push(
  EV("bell_founders_tomb", "The Founder's Tomb", [3],
    "The bell-founder rests here, tools laid out like a place setting. Her epitaph: I CAST THE NINTH. FORGIVE THE SOUND.",
    [CH("Leave an offering", "Pay 40 Gold, gain a relic", { gold: -40, relic: true, text: "The tomb accepts, and the tools gleam a little brighter." }),
     CH("Read her notes", "Gain a random card", { card: true, text: "Casting notes, tuning notes, and one technique she never taught." }),
     CH("Rest by the tomb", "Heal 12 HP", { heal: 12, text: "The founder's rest is contagious, in the kind way." })]),
  EV("flooded_stairwell", "The Flooded Stairwell", [2],
    "The stair descends into black water and ascends out of it, dripping. Something glints on the submerged steps.",
    [CH("Wade and search", "Gain 70 Gold", { gold: 70, text: "Coins, a ring, and a very surprised eel. Two of three are yours." }),
     CH("Swim the deep part", "Lose 8 HP, gain a relic", { hurt: 8, relic: true, text: "The deep part keeps a treasure and takes a toll of breath." }),
     CH("Take the dry ledge", "Heal 8 HP", { heal: 8, text: "Slow, dry, and the view of the flood is almost pretty." })]),
  EV("ember_orchard_ghost", "The Orchard Ghost", [1],
    "A gardener's ghost tends trees of living coal, pruning sparks with translucent shears. He offers you a fruit that glows like a coal and smells like an apple.",
    [CH("Eat the ember apple", "Heal 12 HP, gain 5 Max HP", { heal: 12, maxHp: 5, text: "Warm, sweet, and faintly smoky. You feel orchard-strong." }),
     CH("Help with pruning", "Gain 60 Gold", { gold: 60, text: "He pays in old coin and older advice." }),
     CH("Ask about the trees", "Gain a random card", { card: true, text: "He explains grafting, burning, and one technique for each." })]),
  EV("silent_choir_stall", "The Silent Stall", [3],
    "One choir stall in the belfry is carved with your name. Not your title — your name. The cushion is warm, as if recently vacated.",
    [CH("Sit in your stall", "Upgrade a random card", { upgrade: true, text: "The harmony finds your voice and sharpens your hands." }),
     CH("Carve over the name", "Gain 65 Gold", { gold: 65, text: "The wood resists, then yields a hidden compartment of coin." }),
     CH("Leave it empty", "Heal 10 HP", { heal: 10, text: "Some invitations are best declined politely, and rested upon." })]),
  EV("keepers_well", "The Keeper's Well", [1, 2, 3],
    "A well for rope, oil and wishes. Generations of keepers have thrown coins in, for luck, for the climb, for each other.",
    [CH("Throw a coin", "Pay 25 Gold, gain a random card", { gold: -25, card: true, text: "The well returns a technique, wrapped in a wish." }),
     CH("Fish for coins", "Gain 80 Gold, lose 6 HP", { gold: 80, hurt: 6, text: "The well objects with a bucket to the shin. Worth it." }),
     CH("Make a wish", "Heal 11 HP", { heal: 11, text: "You wish for the next keeper. The well approves." })]),
  EV("ashfall_cathedral", "Ashfall Cathedral", [3],
    "A cathedral of ash stands perfect and grey, every pew and candle sculpted by falling cinders. It would collapse at a touch. It has stood for a century.",
    [CH("Pray in the ash", "Heal 15 HP", { heal: 15, text: "The silence here is load-bearing, and it holds you too." }),
     CH("Take an ash candle", "Gain a potion", { potion: true, text: "It burns cold and useful, and never melts." }),
     CH("Ring the ash bell", "Fight an elite enemy", { fight: "elite", text: "The cathedral answers with its guardian." })]),
);

// Keeper's tips, rotated on the title screen and whispered at rest sites.
export const TIPS = [
  "Read the intent bubble before you spend a single Energy.",
  "A lean deck rings true. Remove your weakest cards at the Ash Market.",
  "Block is a card you play for tomorrow's health. Weak and Chill are Block that lasts.",
  "Elites guard relics. Walk in with a full hand and a plan, or walk around.",
  "Rest before the boss — or smith, if you are feeling brave and healthy.",
  "Burn and Poison keep working while you block. Let the tower do some of the fighting.",
  "Vulnerable first, then the big strike. Order matters.",
  "Potions are cards you do not have to draw. Do not die holding three of them.",
  "Powers win long fights. Against elites and bosses, play them early.",
  "The map is a choice, not a corridor. Shops and rests are worth detours.",
  "Upgraded cards are worth two ordinary ones. Smith the cards you play every fight.",
  "Chill blunts every hit of a multi-hit attack. Stack it on the fast ones.",
  "Thorns punish multi-hit enemies twice: once in pride, once in health.",
  "Gold unspent at the boss is just heavy. Spend it on the way up.",
  "If a door has a mouth for a keyhole, feed it once. Only once.",
  "Draw is energy's best friend: more cards, more choices, fewer dead turns.",
  "The ninth bell is afraid of being rung by someone kind. Climb accordingly.",
  "Ascension is a conversation. Start it when the tower feels too quiet.",
];
