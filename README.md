# Emberfall: Ashes of the Ninth Bell

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/daviddika/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/daviddika/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A bell-keeper climbs a burning tower in card battles. Nine bells hang in the
belfry; eight are silent. Ring the ninth true — or join the ash.

**Emberfall** is a complete roguelike deckbuilder in the browser: three acts,
a branching map of rooms that ends every run at a boss, and a deck you build
one hard choice at a time. Everything is drawn in code on a 1280×720 canvas
and every sound — bells, hits, coins, the ambient tower drone — is
synthesized live with WebAudio. No assets, no network requests, no build step.

## The climb

- **3 playable keepers** — the Ashen Bellkeeper (Burn and Strength), the
  Cistern Oracle (Chill and card draw), and the Thorn Cantor (Poison and
  Thorns) — each with a passive, a starting deck, and their own card pool.
- **158 original cards** across the three classes and the neutral pool, every
  one with an upgraded form, flavour text, and code-drawn motif art.
- **52 relics and 28 potions** that bend energy, draw, statuses, shops and
  survival in your favour.
- **46 enemies** across three acts — 36 regular foes, 7 elites and 3
  multi-phase bosses (the Furnace Warden, the Cistern Mother, and the Ninth
  Bell itself) — all telegraphing their intents so every turn is a puzzle.
- **54 events** with real choices and consequences, plus shops (cards,
  relics, potions, card removal), rest sites (heal or upgrade), and treasure
  rooms on a branching 15-floor map per act.
- **Statuses with teeth**: Burn, Chill, Weak, Vulnerable, Frail, Poison,
  Strength, Dexterity, Thorns, Regen, Ward, and power-card engines like Pyre,
  Tide and Insight.
- **Ascension 0–5** difficulty ladder, a **daily seed** shared tower, custom
  seeds via `?seed=`, deterministic runs, score breakdowns, achievements, a
  persistent best score, and **save & continue** between rooms.
- A readable **codex** of tower lore (press **C**), hover tooltips for
  enemies and relics, a filterable deck view, procedural per-act music, and
  gamepad support.

## How to play

You have **3 Energy** each turn and draw **5 cards**. Click a card to play it;
attacks ask you to click a target. Enemy **intents** above their heads show
exactly what they will do next — spend Block, Weak and Chill accordingly.
Played cards go to your discard pile, which reshuffles into your draw pile;
powers stay in effect all combat. Win cards, relics, potions and gold, keep
your deck lean, rest or smith before each boss, and survive all three acts.

### Controls

- **Mouse** — hover and click cards, enemies, map nodes, buttons, potions.
- **1–9** — play/select a card (arrows + Enter to pick its target).
- **E** — end turn. **Arrows + Enter** — choose map rooms and options.
- **D** — view your deck. **C** — codex. **H** — help. **P / Esc** — pause. **M** — mute.

## Running it

Open `game/index.html` in a browser, or serve the folder:

```sh
node serve.ts          # http://localhost:8080/
node serve.ts --port 9000
```

Add `?seed=your-seed` for a deterministic tower, or stage the showcase
scenes with `?shot=combat`, `?shot=map`, `?shot=reward`, `?shot=boss`.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/` modules:
  seeded RNG, content data, engine, renderer, audio, input, staging).
- `main.ts` — packages `game/` and `screenshots/` into the output directory
  and writes the dossier.
- `serve.ts` — tiny standard-library static server for local play.
